"""Testes das rotas, revisões e do agendador local. Sem APIs reais."""

import asyncio
import json
import tempfile
import unittest
import sys
from pathlib import Path
from unittest.mock import patch, AsyncMock

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import jarvis as j
import httpx


class Motor(unittest.IsolatedAsyncioTestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        p = Path(tmp.name)
        estado = patch.multiple(
            j,
            DATA=p,
            DB=p / "memory.sqlite",
            folder=p / "arquivos",
            cipher=None,
            pausas={},
            session=j.deque(maxlen=16),
        )
        estado.start()
        self.addCleanup(estado.stop)
        j.iniciar_neon()
        self.cfg = j.Settings(provider="OpenAI", model="um", reservas=["DeepSeek/dois", "Ollama/qwen3:4b"])
        self.msg = [dict(role="user", content="Faça um artigo")]

    def http(self, code):
        r = httpx.Response(
            code, request=httpx.Request("POST", "https://exemplo.invalid"), headers={"Retry-After": "60"}
        )
        return httpx.HTTPStatusError("erro", request=r.request, response=r)

    async def chamar(self):
        return [x async for x in j.generate(self.cfg, self.msg)]

    async def test_troca_e_pausa(self):
        with patch.object(
            j, "gerar_um", side_effect=[self.http(429), self.http(503), {"text": "ok"}, {"text": "ok2"}]
        ) as f:
            a = await self.chamar()
            self.assertEqual(a[0]["rota"], "Ollama")
            self.assertEqual(len(a[0]["trocas"]), 2)
            b = await self.chamar()
            self.assertEqual(b[-1]["text"], "ok2")
            self.assertEqual(f.await_count, 4)

    async def test_sem_modelo(self):
        with patch.object(j, "gerar_um", side_effect=LookupError):
            with self.assertRaisesRegex(ValueError, "sem chave"):
                await self.chamar()

    async def test_nao_reenvia_privado(self):
        self.msg[0]["content"] = "Confidencial: meu saldo"
        with patch.object(j, "gerar_um", side_effect=self.http(429)) as f:
            with self.assertRaisesRegex(ValueError, "restrita"):
                await self.chamar()
            self.assertEqual(f.await_count, 1)

    async def test_limites_e_recusas(self):
        with patch.object(j, "gerar_um", side_effect=self.http(403)) as f:
            with self.assertRaises(httpx.HTTPStatusError):
                await self.chamar()
            self.assertEqual(f.await_count, 1)

    async def test_rota_historico(self):
        self.cfg.history = True
        j.save(self.cfg)
        with patch.object(j, "gerar_um", side_effect=[self.http(402), {"text": "oi"}]):
            out = [s async for s in j.run(j.Input(text="Olá"))]
            self.assertEqual(out[-1]["text"], "oi")
        self.assertEqual(j.rows("historico")[0]["provider"], "DeepSeek")

    def nota(self, n):
        return {
            "text": json.dumps(
                dict(correcao=n, cobertura=n, clareza=n, apresentacao=n, ajuste="Cite um exemplo.")
            )
        }

    async def test_refino(self):
        self.cfg.persistente = True
        r = []
        with patch.object(
            j, "gerar_um", side_effect=[{"text": "um"}, self.nota(6), {"text": "dois"}, self.nota(10)]
        ) as f:
            final = await j.aperfeicoar("Resumo", self.cfg, r.append)
            self.assertEqual(final["texto"], "dois")
            self.assertEqual(final["nota"], 40)
            self.assertEqual(f.await_count, 4)
            self.assertTrue(all(not x.args[0].calls for x in f.await_args_list))

    async def test_preserva_melhor(self):
        self.cfg.persistente = True
        with patch.object(
            j,
            "gerar_um",
            side_effect=[
                {"text": "um"},
                self.nota(8),
                {"text": "dois"},
                self.nota(7),
                {"text": "três"},
                self.nota(6),
            ],
        ):
            final = await j.aperfeicoar("Resumo", self.cfg, lambda x: None)
            self.assertEqual(final["texto"], "um")
            self.assertEqual(final["nota"], 32)

    async def test_cancelamento(self):
        self.cfg.persistente = True
        r = []
        with patch.object(j, "gerar_um", side_effect=[{"text": "salvo"}, asyncio.CancelledError()]):
            with self.assertRaises(asyncio.CancelledError):
                await j.aperfeicoar("Resumo", self.cfg, r.append)
        self.assertEqual(r[-1]["texto"], "salvo")

    async def test_invalida(self):
        self.cfg.persistente = True
        r = []
        with patch.object(j, "gerar_um", side_effect=[{"text": "salvo"}, {"text": "sem nota"}]):
            with self.assertRaisesRegex(ValueError, "Revisão"):
                await j.aperfeicoar("Texto", self.cfg, r.append)
        self.assertEqual(r[-1]["texto"], "salvo")

    def test_prioridade(self):
        a = j.nova_missao("um")
        b = j.nova_missao("dois", True)
        self.assertEqual([x["id"] for x in j.ordenar_missoes(j.rows("missao"))], [b, a])
        with self.assertRaises(ValueError):
            j.nova_missao("minha senha")
        self.assertIsNone(j.missao_local("/abrir calculadora", self.cfg))
        self.assertEqual(j.missao_local("2^3", self.cfg), "8")
        j.task("Texto pessoal")
        self.assertNotIn("Texto pessoal", j.missao_local("meu dia", self.cfg))

    async def test_retomada(self):
        self.cfg.persistente = True
        with patch.object(j, "gerar_um", return_value=self.nota(9)) as f:
            x = await j.aperfeicoar(
                "Texto", self.cfg, lambda x: None, dict(texto="anterior", modelo="OpenAI / um")
            )
            self.assertEqual(f.await_count, 1)
            self.assertEqual(x["texto"], "anterior")

    async def test_apis(self):
        pedidos = []

        def tratar(req):
            corpo = json.loads(req.content)
            pedidos.append((req, corpo))
            if "/messages" in req.url.path:
                return httpx.Response(
                    200, json={"stop_reason": "end_turn", "content": [{"type": "text", "text": "ok"}]}
                )
            return httpx.Response(
                200, json={"choices": [{"finish_reason": "stop", "message": {"content": "ok"}}]}
            )

        factory = httpx.AsyncClient
        with (
            patch.object(j, "secret", return_value="simulado"),
            patch.object(
                j.httpx,
                "AsyncClient",
                side_effect=lambda **kw: factory(transport=httpx.MockTransport(tratar), **kw),
            ),
        ):
            for p in ["Claude", "Gemini", "OpenAI", "DeepSeek", "Ollama", "LM Studio", "Groq", "Mistral"]:
                r = await j.gerar_um(
                    j.Settings(provider=p, model="m"),
                    [{"role": "system", "content": "olá"}] + self.msg,
                    False,
                )
                self.assertEqual(r["text"], "ok")
        self.assertEqual(pedidos[0][0].headers["x-api-key"], "simulado")
        self.assertIn("system", pedidos[0][1])
        self.assertIn("max_completion_tokens", pedidos[2][1])
        self.assertNotIn("authorization", pedidos[4][0].headers)

    async def test_troca_nunca_duplica_acao(self):
        self.cfg.calls = True
        j.save(self.cfg)
        with patch.object(
            j, "gerar_um", side_effect=[self.http(429), {"tool": "tarefa", "arg": "exemplo"}]
        ):
            req = [s async for s in j.run(j.Input(text="organize isto"))][-1]
            self.assertIn("confirm", req)
            self.assertFalse(j.rows("tarefas"))
            for i in range(2):
                [s async for s in j.run(j.Input(token=req["confirm"]["token"], allow=True))]
            self.assertEqual(len(j.rows("tarefas")), 1)

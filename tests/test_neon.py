import asyncio
import tempfile
import unittest
import sys
from pathlib import Path
from unittest.mock import patch
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import jarvis as j

class TestNeon(unittest.TestCase):
    def setUp(self):
        tmp=tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        p=Path(tmp.name)
        estado=patch.multiple(j, DATA=p,DB=p/'memory.sqlite',folder=p/'arquivos',
                              cipher=None,pending={},session=j.deque(maxlen=16))
        estado.start()
        self.addCleanup(estado.stop)
        j.iniciar_neon()

    def pedir(self, **kwargs):
        async def chamada():
            return [x async for x in j.run(j.Input(**kwargs))][-1]
        return asyncio.run(chamada())

    def test_registros(self):
        self.assertEqual(len(j.registry),17)
        self.assertEqual(self.pedir(text="calcule 6*7")['text'],'42')
        self.assertIn("error",self.pedir(text="1/0"))
        d=self.pedir(text="/tarefa testar janela")['confirm']
        self.assertFalse(j.rows('tarefas'))
        self.pedir(token=d['token'],allow=True)
        self.assertIn("error",self.pedir(token=d['token'],allow=True))
        self.assertNotIn(b'testar janela',j.DB.read_bytes())
        j.iniciar_neon()
        self.assertEqual(j.rows("tarefas")[0]['text'],'testar janela')

    def test_arquivos(self):
        j.create("teste.txt | texto simples")
        self.assertEqual(j.read("teste.txt"),"texto simples")
        with self.assertRaises(FileExistsError): j.create("teste.txt | outro")
        with self.assertRaises(ValueError): j.read("../teste.txt")

    def test_rotas(self):
        for c in ("email","agenda"):
            self.assertEqual(j.App._pedido_local("/"+c),c)
            self.assertIsNone(j.App._pedido_local("/"+c+" arquivo.ics"))
        self.assertEqual(j.App._pedido_local("bom dia"),"briefing")

    def test_modelos(self):
        async def resposta(cfg, mensagens, structured=False):
            yield {"text":"Resposta "+cfg.provider}
        with patch.object(j,"generate",resposta):
            for provedor in ("Ollama","OpenAI","Claude","Gemini","Compatível"):
                j.save(j.Settings(provider=provedor,model="modelo",history=True))
                self.assertEqual(self.pedir(text="oi")["text"],"Resposta "+provedor)
        self.assertEqual(len(j.rows("historico")),5)

    def test_config_anterior(self):
        j.add("config",theme="Laranja",provider="Ollama",model="abc")
        self.assertEqual(j.settings().provider,"Ollama")
        self.assertEqual(j.settings().model,"abc")
        j.add("memoria",text="uma nota")
        self.assertNotIn("uma nota",j.context(j.Settings())[0]['content'])
        self.assertIn("uma nota",j.context(j.Settings(recall=True))[0]['content'])

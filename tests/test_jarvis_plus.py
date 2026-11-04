import json
import os
import tempfile
import unittest

from jarvis_plus import MemoriaLocal, _normalizar


class TestMemoriaLocal(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.path = os.path.join(self.temp.name, "memoria.json")
        self.memoria = MemoriaLocal(self.path)

    def test_persiste_e_recarrega(self):
        self.assertTrue(self.memoria.add(" Prefiro respostas curtas "))
        recarregada = MemoriaLocal(self.path)
        self.assertEqual(recarregada.all(), ["Prefiro respostas curtas"])

    def test_deduplica_e_normaliza_espacos(self):
        self.assertTrue(self.memoria.add("Gosto   de café"))
        self.assertFalse(self.memoria.add("gosto de CAFÉ"))
        self.assertEqual(len(self.memoria.all()), 1)

    def test_remove_item_e_limpa(self):
        self.memoria.add("um")
        self.memoria.add("dois")
        self.assertTrue(self.memoria.remove(1))
        self.assertEqual(self.memoria.all(), ["dois"])
        self.memoria.clear()
        self.assertEqual(self.memoria.all(), [])

    def test_arquivo_json_invalido_nao_quebra(self):
        with open(self.path, "w", encoding="utf-8") as file:
            file.write("{inválido")
        self.assertEqual(MemoriaLocal(self.path).all(), [])

    def test_normalizacao_da_palavra_de_ativacao(self):
        self.assertEqual(_normalizar("Járvis, olá!"), "jarvis, ola!")


if __name__ == "__main__":
    unittest.main()

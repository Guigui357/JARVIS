import unittest, sys
from unittest.mock import Mock
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import jarvis as j

class TestEscuta(unittest.TestCase):
    def setUp(self):
        self.m=Mock()
        self.m.perfis.return_value={}
    def test_silencio(self):
        v=j.FraseAmbiente()
        self.assertFalse(any(v.alimentar(bytes(320)) for _ in range(200)))
    def test_nome(self):
        self.m.transcrever.return_value="Jarvis, previsão do tempo."
        self.assertEqual(j.pedido_ambiente(self.m,b"",True),("previsão do tempo",None))
        self.m.transcrever.return_value="Bom dia!"
        self.assertIsNone(j.pedido_ambiente(self.m,b"",True))
        self.assertEqual(j.pedido_ambiente(self.m,b""),("bom dia",None))
    def test_ignora_conversa(self):
        self.m.transcrever.return_value="Abre o navegador"
        self.assertIsNone(j.pedido_ambiente(self.m,b""))
    def test_perfil(self):
        self.m.perfis.return_value={"Gui":[]}
        self.m.comparar.return_value=(None,.26)
        self.assertIsNone(j.pedido_ambiente(self.m,b""))
        self.m.transcrever.assert_not_called()
        self.m.comparar.return_value=("Gui",.76)
        self.m.transcrever.return_value="Jarvis, bom dia!"
        self.assertEqual(j.pedido_ambiente(self.m,b""),("bom dia","Gui"))

import unittest, tempfile, sys, queue
from pathlib import Path
from unittest.mock import patch
import numpy as np
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import jarvis as j

class TestRosto(unittest.TestCase):
    def setUp(self):
        tmp=tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.r=j.RostoLocal(tmp.name)
        self.r.preparar=lambda:self.r.base.mkdir(exist_ok=True)
        self.identidade=np.eye(128,dtype='float32')[0]
        self.r.amostras=lambda n:[self.identidade]*n
        self.r.operar('cadastrar')
    def test_niveis(self):
        self.assertEqual(j.nivel_fala("Hoje chove."),0)
        self.assertEqual(j.nivel_fala("Hoje às 15h","minha consulta"),1)
        self.assertEqual(j.nivel_fala("confidencial"),1)
        self.assertEqual(j.nivel_fala("senha de acesso"),2)
        self.assertEqual(j.nivel_fala("código de verificação"),2)
    def test_excluir(self):
        self.r.operar('excluir')
        with self.assertRaises(ValueError):self.r.conferir()
    def test_outro(self):
        self.r.amostras=lambda n:[np.eye(128)[1]]*n
        with self.assertRaises(ValueError):self.r.conferir()
        with self.assertRaises(ValueError):self.r.operar('cadastrar')
    def test_leitura(self):
        v=object.__new__(j.Voz)
        v.fila=queue.Queue()
        v.rosto=self.r
        v.ativa=True
        v.fechado=False
        def responder(evento,*args):
            if evento=="leitura":
                pedido=args[0]
                pedido["sim"]=self.sim
                pedido["fim"].set()
        v.emit=responder
        self.sim=False
        self.assertFalse(v._liberar(1))
        self.sim=True
        self.assertTrue(v._liberar(1))
        with patch.object(self.r,"operar",side_effect=RuntimeError()):
            self.assertFalse(v._liberar(1))
        v.falar("senha de acesso")
        self.assertTrue(v.fila.empty())

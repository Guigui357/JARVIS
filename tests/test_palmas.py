import unittest,sys,threading
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import jarvis as j
import numpy as np

def audio(picos, largura=4, amplitude=5000, tom=False):
    rng=np.random.default_rng(17)
    for i in range(240):
        x=rng.normal(0,65,160)
        if any(t<=i<t+largura for t in picos):
            x+=amplitude*(np.sin(np.arange(160)*.12) if tom else rng.normal(0,1,160))
        yield np.clip(x,-32767,32767).astype('<i2').tobytes()

class TestPalmas(unittest.TestCase):
    def conta(self,picos,sensivel=False,**kw):
        d=j.DuasPalmas(sensivel)
        return sum(d.analisar(b) for b in audio(picos,**kw))

    def test_duas(self):
        for intervalo in (20,40,65,85):
            self.assertEqual(self.conta([70,70+intervalo]),1)

    def test_rejeicao(self):
        for picos in ([],[70],[70,81],[70,170]):
            self.assertEqual(self.conta(picos),0)
        self.assertEqual(self.conta([70,120],largura=23),0)
        self.assertEqual(self.conta([70,120],tom=True),0)

    def test_sensibilidade(self):
        self.assertEqual(self.conta([60,122],amplitude=700),0)
        self.assertEqual(self.conta([60,122],True,amplitude=700),1)

    def test_disparo(self):
        from types import SimpleNamespace
        a=SimpleNamespace(_sinal_palmas=threading.Event(),_livre_palmas=lambda:True,
                          neon=None,_por_palmas=False)
        sinais=[]
        a._pausar_palmas=lambda:a._sinal_palmas.set()
        a._despachar=lambda texto:sinais.append((texto,a._por_palmas))
        for _ in range(2):
            j.App._ev_palmas(a,a._sinal_palmas,"disparo")
        self.assertEqual(sinais,[("/briefing",True)])
        self.assertFalse(a._por_palmas)

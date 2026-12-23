import tempfile, unittest, time
from pathlib import Path
from unittest.mock import MagicMock, patch
import jarvis as j

class TestPrivado(unittest.TestCase):
    def setUp(self):
        d=tempfile.TemporaryDirectory()
        self.addCleanup(d.cleanup)
        self.p=Path(d.name)/'perfil'
        self.p.write_bytes(b'perfil A')
        self.a=a=MagicMock()
        a.voz.rosto.perfil=self.p
        a.neon=None
        a._contexto_privado=''
        a._usou_ferramenta=False
        a.console.index.return_value='1.0'
        self.v=a.privado=j.PainelPrivado(a)

    def test_chat(self):
        j.App._ev_log(self.a,'USUARIO','Confidencial reunião')
        j.App._ev_log(self.a,'JARVIS','Terça às quinze')
        for obj in [self.a.console,self.a.reator,self.a._gravar_log]:
            self.assertNotIn('reunião',str(obj.mock_calls))
            self.assertNotIn('Terça',str(obj.mock_calls))
        self.assertEqual(self.v.itens[-1][-1],'Terça às quinze')

    def test_limite(self):
        for i in range(7):
            self.v.guardar(str(i),1)
        self.assertEqual(len(self.v.itens),5)
        with patch.object(j.time,'monotonic',return_value=time.monotonic()+121):
            self.v.expirar()
        self.assertFalse(self.v.itens)

    def test_omitir(self):
        j.App._ev_log(self.a,'JARVIS','senha de teste')
        self.p.unlink()
        self.v.guardar('particular',1)
        self.assertFalse(self.v.itens)

    def test_bloqueios(self):
        v=self.v
        v.guardar('mensagem',1)
        p=v.perfil()
        fim=time.monotonic()+10
        with patch.object(j.ctk,'CTkToplevel',create=True) as janela:
            v.exibir(0,p,fim,'Falha de câmera')
            v.exibir(0,p,fim,'')
            v.exibir(0,p,0,None)
            self.p.write_bytes(b'perfil B')
            v.exibir(0,p,fim,None)
            v.limpar()
            v.exibir(0,p,fim,None)
            janela.assert_not_called()

    def test_amostra_incompleta(self):
        import numpy as np
        r=j.RostoLocal(str(self.p.parent))
        r.preparar=lambda:r.base.mkdir(exist_ok=True)
        r.amostras=lambda n:[np.eye(128,dtype='float32')[0]]*n
        r.operar('cadastrar')
        r.amostras=lambda n:[]
        with self.assertRaises(ValueError):
            r.operar('testar')

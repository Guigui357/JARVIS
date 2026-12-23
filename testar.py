"""Executa a suíte de desktop em pasta temporária com widgets simulados."""
import os
from pathlib import Path
import sys
import tempfile
import unittest

if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as home:
        os.environ.update(HOME=home, USERPROFILE=home, JARVIS_DATA=str(Path(home)/"dados"))
        sys.path.insert(0, str(Path(__file__).resolve().parent/"tests"))
        sys.modules['tkinter']=sys.modules['customtkinter']=None
        unittest.main(module=None, argv=[sys.argv[0], "test_jarvis", "test_escuta", "test_neon",
                      "test_palmas", "test_rosto", "test_privado", "test_missoes"])

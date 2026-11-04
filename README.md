# J.A.R.V.I.S.

Assistente pessoal local em um único arquivo (`jarvis.py`): interface Arc Reactor / Cyberpunk em
CustomTkinter, telemetria em tempo real, Gemini com *function calling* autônomo, controle do PC e
automação residencial via Home Assistant. Os lançadores iniciam `jarvis_plus.py`, que adiciona memória local,
palavra de ativação opcional e confirmações reforçadas; `python jarvis.py` continua disponível sem essas extensões.

## Recursos

- **Interface HUD**: reator Arc animado com grade, varredura de radar e partículas (ocioso, processando, transmitindo);
  medidores circulares de CPU/RAM/disco, barras segmentadas por núcleo, gráficos com brilho (CPU e rede),
  temperatura, bateria, top processos, indicadores de conexão (Gemini/Home Assistant) no cabeçalho e console
  em estilo de conversa com ícones e cores por origem.
- **Cérebro**: Gemini (`google-generativeai`) com persona britânica ("Senhor"/"Chefe") e 27 ferramentas
  encadeadas de forma autônoma pelo modelo.
- **Memória local explícita** (`jarvis_plus.py`): `/lembrar texto`, `/memoria`, `/esquecer N` e `/esquecer tudo`.
  Nada é memorizado automaticamente. Itens ficam em `~/.jarvis/memoria.json` com permissões restritas; a memória
  relevante é anexada às consultas enviadas ao Gemini. Apagar a memória remove o arquivo lógico (salva lista vazia).
- **Voz**: botão **◉ FALAR** para gravar uma frase e enviá-la como pedido; requer `SpeechRecognition` e `pyaudio`.
  Palavra de ativação opcional por `JARVIS_WAKE_WORD=1` (padrão desativado) e `JARVIS_WAKE_KEYWORD=jarvis`.
  **Privacidade:** `recognize_google` envia cada áudio reconhecido — inclusive o áudio ambiente processado enquanto
  a palavra de ativação está ligada — ao serviço de reconhecimento do Google. Desative a opção se isso não for aceitável.
- **PC**: encerrar processos, listar consumo de RAM, minimizar janelas, cliques por coordenada ou imagem,
  brilho, volume, bateria, logs críticos do SO, travar a máquina, buscar arquivos, abrir URLs/aplicativos,
  capturar tela, atalhos e digitação.
- **Controle de tela**: `control_screen` opera a interface usando visão, mouse e teclado, com histórico,
  limite de passos, parada de emergência e confirmação por ação na versão `jarvis_plus.py`.
- **Casa inteligente**: ligar/desligar, brilho de luzes, temperatura de climatizadores, leitura de
  sensores, listagem de entidades e chamada genérica de serviços do Home Assistant.
- **Segurança reforçada** (`jarvis_plus.py`): confirmações de ações sensíveis não podem ser desligadas por configuração;
  cliques e minimização também pedem autorização, e o controle de tela pede confirmação a cada etapa. A autorização
  não torna a automação infalível: acompanhe a execução e use `/parar` ou o botão **PARAR TELA** para abortar.
- **Configuração no app**: botão **⚙ CONFIG** (ou `/config`) para editar credenciais e modelos; configurações são
  gravadas em `jarvis.env`/`~/.jarvis/config.env` com permissão 600.
- **Extras**: voz de resposta opcional (`pyttsx3`), histórico de comandos (↑/↓), botões de ação rápida e log em
  `~/.jarvis/jarvis.log`.

## Instalação

Use `./iniciar.sh` (Linux/macOS) ou `iniciar.bat` (Windows). Eles criam o ambiente virtual, instalam dependências,
criam `jarvis.env` a partir do exemplo e iniciam `jarvis_plus.py`. Passo a passo manual:

```bash
git clone <url-do-seu-repositorio>
cd jarvis
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp jarvis.env.example jarvis.env  # preencha GEMINI_API_KEY e as credenciais do Home Assistant
python jarvis_plus.py
```

No Linux, instale também o Tk do sistema (`sudo apt install python3-tk`). Para brilho/volume/travar a tela
são usados utilitários do SO quando presentes (`brightnessctl`, `pactl`, `loginctl`, `xdotool`).

## Configuração

Ordem de prioridade: variáveis de ambiente, `jarvis.env` ao lado do script, `jarvis.env` no diretório atual,
`~/.jarvis/config.env`.

| Variável | Descrição |
| --- | --- |
| `GEMINI_API_KEY` | Chave da API do Google AI Studio |
| `GEMINI_MODEL` | Modelo Gemini do chat |
| `HOME_ASSISTANT_URL` | URL da instância, ex.: `http://homeassistant.local:8123` |
| `HOME_ASSISTANT_TOKEN` | Token de acesso de longa duração |
| `JARVIS_VOZ` | `1` liga a síntese de voz (requer `pyttsx3`) |
| `JARVIS_WAKE_WORD` | `1` liga a escuta contínua opcional da palavra de ativação; padrão `0` |
| `JARVIS_WAKE_KEYWORD` | Palavra de ativação (padrão `jarvis`) |
| `JARVIS_CONFIRMAR` | A extensão `jarvis_plus.py` mantém confirmação ativa independentemente deste valor |
| `GEMINI_MODEL_TELA` | Modelo de visão do controle de tela (vazio = o mesmo do chat) |

## Uso

Comandos: `/limpar`, `/reset`, `/parar`, `/config`, `/ajuda`, além dos comandos de memória `/lembrar texto`,
`/memoria`, `/esquecer N` e `/esquecer tudo`. Digite pedidos normalmente. A memória só guarda itens que forem
adicionados explicitamente; ela é enviada ao Gemini junto com pedidos comuns, portanto não salve segredos.

Para ativar a palavra de ativação, configure `JARVIS_WAKE_WORD=1` no ambiente antes de iniciar. Após detectar
"Jarvis", o assistente abre a escuta de uma frase e encaminha a transcrição como pedido. A escuta contínua exige
microfone e internet, consome recursos e envia o áudio ao Google para reconhecimento; o estado padrão é desligado.

## Controle de tela

Dê objetivos curtos e autocontidos, acompanhe o console e use `/parar` ou **PARAR TELA** para abortar.
O modelo de visão pode errar coordenadas, e conteúdo de páginas hostis ainda pode tentar induzir ações; evite
sites não confiáveis e não use o agente para senhas, pagamentos ou dados sensíveis.

## Testes

```bash
python -m unittest discover -s tests -v
```

Os testes do projeto rodam sem interface gráfica, rede externa ou chave Gemini; chamadas reais de voz, aparência
da interface e compatibilidade com cada ambiente ainda precisam ser validadas manualmente.

## Limitações conhecidas

- Brilho por WMI funciona em notebooks; monitores externos costumam não suportar.
- No Windows o volume é aproximado; em Wayland a automação de mouse/teclado pode não funcionar.
- O controle de tela não enxerga janelas elevadas/UAC nem telas de bloqueio; cliques incorretos são possíveis.
- A palavra de ativação usa reconhecimento remoto do Google, não processamento local.

## Licença

MIT (veja `LICENSE`; ajuste o titular dos direitos autorais ao publicar).

# JARVIS 4.0

**[Comece aqui](COMECAR.md)** para configurar o celular, os provedores de IA, a fila autônoma e a revisão persistente. Abra F1 no desktop para gerenciar missões. Para o app móvel, execute `bash celular.sh` na pasta principal.

## Tela e voz no desktop

Se já usa o JARVIS Facial, feche o programa, guarde uma cópia de jarvis.py e substitua apenas esse arquivo. Execute `bash autorun.sh iniciar` na pasta do projeto.

1. Cadastre o rosto em Config → Privacidade. Se já cadastrou, use Testar.
2. Digite `/testarprivado`. Com VOZ ligada, recuse a leitura para testar só a tela.
3. Pressione F10 na janela principal e confirme o uso da câmera. A janela mostra as últimas cinco respostas protegidas disponíveis por até 20 segundos. Esc ou mudar o foco fecha a janela. Cada item fica disponível para abrir por dois minutos e exige o perfil original.
4. F12 na janela principal ou privada fecha e limpa o painel, interrompe o briefing, pausa a escuta e desliga a voz. No modo Faber com aplay, também interrompe a reprodução. O motor antigo pode terminar a frase. Use F9 para retomar a escuta configurada e VOZ para reativar a fala. Esses atalhos funcionam com a janela em foco.

## Cadastro e limites

Na versão Faber já instalada, feche a janela, faça backup do seu jarvis.py e troque o arquivo pelo novo. Na pasta do JARVIS, execute `.venv/bin/python -m pip install "opencv-python-headless>=4.10"`. Se já usa opencv-python recente, mantenha apenas uma variante do OpenCV. Abra com `bash autorun.sh iniciar`. Para instalação nova, use `bash iniciar.sh`.

Em Config → Privacidade, use Cadastrar e olhe sozinho para a webcam. Aguarde o download dos modelos YuNet e SFace do OpenCV Zoo (39 MB). Testar verifica a câmera e a correspondência. Ative VOZ e digite /testarface para testar uma leitura. O botão Excluir exige a comparação do rosto atual com o perfil. A câmera padrão é a de índice 0. Para trocar, exporte JARVIS_CAMERA com o índice desejado antes de iniciar.

A aplicação guarda um vetor médio de seis amostras, sem fotos, em ~/.jarvis/rosto/perfil.bin. A chave local.key fica na mesma pasta. Quem tem acesso à conta do computador pode acessar ou alterar esses arquivos. Os modelos e as comparações rodam localmente. A janela de autorização expira em 45 segundos. Cada leitura exige nova confirmação e três comparações. Sem cadastro, em caso de falha ou se outro rosto for detectado, a leitura fica bloqueada.

São usadas regras locais de texto e contexto, incluindo dados financeiros, saúde, contatos, documentos, tarefas, agenda e e-mails. Escreva “confidencial” no pedido para marcar a resposta. Possíveis senhas, chaves e códigos de acesso detectados ficam em silêncio. As regras podem errar. As perguntas e respostas classificadas como privadas ficam ocultas no console e são omitidas dos novos registros de conversa e do log principal. Possíveis credenciais detectadas também ficam fora do painel F10. Isso não apaga registros anteriores nem protege o campo de digitação, diálogos de autorização, dados salvos por ferramentas, memórias, tarefas ou conteúdo enviado ao provedor de IA. Não informe credenciais no chat.

Não há prova de vida. Uma imagem pode enganar a câmera, e pessoas fora do enquadramento podem ouvir. A verificação ocorre antes de iniciar a fala e não monitora o ambiente durante a reprodução. Use fones para informações pessoais.

# Voz brasileira Faber

Para atualizar o JARVIS Escuta, feche a janela, guarde o jarvis.py anterior e substitua somente o script. Na pasta do programa execute `.venv/bin/python -m pip install piper-tts==1.9.2` e depois `bash autorun.sh iniciar`. Para uma instalação nova, use `bash iniciar.sh`. Linux requer aplay (alsa-utils).

Ative VOZ e digite /testarvoz. O primeiro uso baixa aproximadamente 63 MB para ~/.jarvis/faber. Depois a síntese funciona localmente. F4 → Voz controla volume e velocidade. O campo de ID do sistema só é usado no modo anterior. Para voltar à voz anterior, defina JARVIS_TTS=sistema em jarvis.env e reinicie. O restante do manual descreve também esse modo antigo.

Modelo pt_BR-faber-medium do repositório https://huggingface.co/rhasspy/piper-voices/tree/main/pt/pt_BR/faber/medium

# Escuta contínua no JARVIS

Feche o aplicativo e substitua jarvis.py na pasta da versão AutoRun 3.1. Para nova instalação, extraia o ZIP e veja AUTORUN.md. Configure uma vez em Config → Opções → Escutar sempre. Marque Falar as respostas se quiser áudio. Salve. A configuração é recuperada no próximo login. O primeiro uso baixa os modelos, aguarde MIC • VOZ no cabeçalho.

Diga “Jarvis, previsão do tempo” em uma frase, sem uma pausa longa. “Bom dia” também chama o briefing se F4 → Voz → Exigir Jarvis estiver desligado. F9 na janela pausa e retoma a escuta ambiente temporariamente. Para desligar permanentemente, desmarque Escutar sempre e Duas palmas. A escuta automática tem prioridade sobre o ciclo manual do Neon.

Com a opção ativa, mesmo minimizado, o aplicativo usa o microfone padrão e processa trechos de voz em memória com Whisper local. Não grava o áudio em arquivo. Com perfis cadastrados, exige uma voz reconhecida. Trechos sem chamada são descartados. Pedidos gerais exigem confirmação antes de seguir para a IA. O texto aceito pode entrar no log. Não use identificação vocal como senha.

A escuta pausa enquanto o JARVIS fala, processa comandos ou configura a voz. Ruído e conversas ao fundo podem provocar erros e aumentar o uso da CPU. A palavra Jarvis e o pedido precisam estar na mesma frase. Se a ativação falhar, use o botão Falar. O modo de duas palmas continua independente.

# Duas palmas para o briefing

No JARVIS 3.1 AutoRun já instalado, basta fechar a janela e substituir jarvis.py. Guarde uma cópia do anterior. Para instalar em outra pasta, execute bash autorun.sh ativar na nova pasta para atualizar o caminho.

1. Abra Config e role até Opções. Ative Duas palmas e Falar as respostas. Salve e aguarde MIC • 2 PALMAS no cabeçalho.
2. Bata duas palmas secas com meio segundo entre elas. O intervalo aceito é de 0,20 a 0,85 segundo. Se o som for baixo, teste a maior sensibilidade.
3. F9 pausa ou retoma o detector nesta sessão. Desmarque Duas palmas e salve para desativar de forma permanente.

Enquanto ativado e em espera, o detector mantém a entrada padrão do microfone aberta, inclusive com a janela minimizada. Analisa som localmente, sem salvar ou transmitir áudio. Pausa durante configurações, fala e processamento. Há uma espera mínima de 12 segundos entre disparos. A voz é controlada pelo botão VOZ. Se for necessário no antiX, instale espeak-ng e libespeak1.

Batidas e outros sons curtos podem acionar o detector. O gesto não identifica pessoas. Por isso o briefing por palmas pula agenda e e-mail. O clima e as notícias dependem da internet e das configurações do briefing. O botão Falar e o comando bom dia seguem disponíveis.

# JARVIS 3.1 • Integração Neon

A janela principal continua sendo a do JARVIS Voz 3.0. Os controles antigos, o cadastro de vozes, o briefing, o Gemini com controle do PC e a integração com Home Assistant permanecem disponíveis. As funções do Neon abrem sob demanda pelo campo de texto ou pelos atalhos.

Extraia o pacote em uma pasta nova. Use `bash iniciar.sh` no Linux ou abra `iniciar.bat` no Windows. Para atualizar uma instalação, guarde cópias do script antigo e de suas configurações. Atualize também o requirements.txt. Preserve o jarvis.env e, se já usou o Neon, faça backup da pasta data inteira antes de abrir.

| Tecla | Comando | Função |
|---|---|---|
| F1 | /missoes | Modo autônomo, fila, prioridades e revisão persistente |
| F4 | /neon | Provedor, chaves, preferências de voz e permissões das ferramentas Neon |
| F5 | /ferramentas | Inserir comandos com duplo clique |
| F6 | /tarefas | Criar, concluir, editar e exportar tarefas |
| F7 | /memoria | Consultar e editar memórias |
| F8 | /historico | Histórico do Neon e respostas do chat principal |
| Esc | /parar | Interromper geração do Neon ou cancelar a escuta de comandos |

Experimente `calcule (12 + 8) * 3`, `/lembrete 10 Fazer uma pausa`, `/projeto Escola | Pesquisar | Revisar`, `/lembrar Prefiro respostas curtas` e `/atividade`. Lembretes são verificados a cada 15 segundos com o aplicativo aberto. Esc não desfaz operações já executadas.

Use `/criar nota.txt | texto`, `/ler nota.txt`, `/analisar documento.pdf` ou `/dev codigo.py` na pasta data/arquivos do Neon. Use `/email mensagem.eml` ou `/agenda eventos.ics` para arquivos locais. Sem argumento, /email e /agenda continuam usando as fontes do briefing. /buscar requer chave Brave. Para autorizar aplicativos em /abrir, defina JARVIS_APPS no ambiente como objeto JSON de apelidos e caminhos absolutos.

## Provedores e privacidade

- A opção JARVIS 3.0 usa o Gemini e as ferramentas originais com a chave de Config. Para usar o chat do Neon, selecione um provedor em F4 e informe o modelo exato. Esse modo permite /plano, /json e /imagem com modelos compatíveis. Os provedores do Neon usam seu próprio conjunto de ferramentas. Use JARVIS 3.0 para automação original do PC e da casa. Uma configuração Neon existente é reutilizada.
- O Ollama requer o serviço local e o modelo instalado. Para APIs compatíveis, defina COMPAT_URL no ambiente. A recuperação de memórias para o chat do Neon é opcional. Se ativada, envia até dez memórias ao provedor selecionado. A opção de histórico controla o banco do Neon. O log original do JARVIS continua separado. As contas e registros são compartilhados entre perfis de voz.
- O Neon usa ~/.jarvis/data ou JARVIS_DATA, incluindo memory.sqlite, secret.key e arquivos. A chave fica ao lado do banco. Preserve os dois juntos e mantenha a pasta privada. As exportações e os documentos da subpasta arquivos são texto ou arquivos comuns. Cadastre chaves em F4 ou com `python jarvis.py chaves`.
- Em F4 → Voz, pode exigir o prefixo Jarvis e habilitar conversa contínua. Comece em Falar. A próxima captura ocorre após uma resposta bem-sucedida, com o aplicativo em foco. Esc cancela. A identificação usa o modelo local da versão 3.0. A síntese usa pyttsx3. Os temas e o desenho da janela Neon foram omitidos para manter o visual original.

# JARVIS Desktop • Voz e briefing

Extraia o ZIP e execute `bash iniciar.sh` no Linux ou abra `iniciar.bat` no Windows. Use Python 3.11 ou 3.12 de 64 bits. No Debian e antiX, se necessário, instale `sudo apt install python3-tk python3-venv espeak-ng alsa-utils`. O reconhecimento usa a entrada de áudio padrão. Para atualizar outra instalação, faça uma cópia dela, substitua o script e o requirements.txt e rode o iniciador. Preserve seu jarvis.env.

## Cadastro de voz

1. Em **Config → Quem está falando**, digite o nome. Peça autorização a cada pessoa antes de gravar.
2. Clique em **Gravar frase**. Aguarde **FALE AGORA**, faça uma pausa curta e leia a frase. Espere em silêncio até a próxima instrução. Repita para as três frases. Cada clique grava uma amostra.
3. O perfil é salvo na terceira amostra. Clique em **Testar voz** e fale uma frase diferente por quatro segundos. O resultado é uma similaridade, sem interpretação como porcentagem de certeza.
4. Para cadastrar outra pessoa, troque o nome. Para regravar, informe o nome existente. Para excluir, digite o nome e use **Excluir perfil**. Fechar a janela descarta as amostras incompletas.
5. Na janela principal, clique em **Falar**, aguarde **Ouvindo** e diga “Bom dia, Jarvis” ou “Quem está falando agora?”. Prefira frases completas com uma pessoa por vez. A tela indica o último perfil reconhecido.

A primeira utilização baixa CAM++ para identificação (30 MB) e Whisper Tiny para transcrição em português (116 MB). Aguarde a preparação antes de falar. São usados modelos pré-treinados da distribuição sherpa-onnx. Não há ajuste dos pesos. O cadastro calcula a média normalizada dos vetores das três amostras. O resultado fica em `~/.jarvis/voz/perfis.json`, sem criptografia, com permissões restritas no Linux. As gravações são processadas em memória. Os modelos ficam na mesma pasta.

Sem perfis, a entrada aceita qualquer voz. Com perfis, descarta a frase se a similaridade for inferior a 0,52 ou a diferença entre os melhores resultados for inferior a 0,10. Esses valores são experimentais. Ruídos, falas curtas, gravações reproduzidas, vozes parecidas ou sobrepostas podem induzir erros. Não use o recurso como senha. Os perfis compartilham a sessão e o histórico do computador. O microfone só é acionado pelo botão. O texto de pedidos gerais é confirmado na tela antes de seguir para a IA. Confira-o, pois o transcritor pode errar. O áudio fica local, mas o texto dos pedidos gerais pode ir ao Gemini e ser gravado no log.

## Briefing

Em **Config → Briefing**, preencha as fontes e clique em **Salvar e aplicar**. Sem chave Gemini, feche a janela de configuração para usar o briefing e a voz local. O botão **Voz** liga a leitura em voz alta quando o sistema possui sintetizador compatível.

- **Bom dia** ou `/briefing` apresenta o resumo e depois as consultas conforme chegam. A janela exibe até quatro cartões anteriores. F3 mostra o texto completo. `/limpar` limpa a tela e interrompe a exibição futura dos cartões. Não apaga o log nem cancela pedidos de rede já iniciados.
- **Clima** ou `/clima` consulta o Open-Meteo pelo nome de uma cidade brasileira. Para cidades homônimas verifique o resultado. **Notícias** ou `/noticias` envia o tema para Google News e traz até três manchetes recentes com as fontes do feed. É possível desativar notícias no briefing.
- **Minha agenda** ou `/agenda` consulta o arquivo .ics escolhido, inclusive eventos recorrentes, após confirmação. Reexporte a agenda quando houver alterações. Não há sincronização automática.
- **Meus e-mails** ou `/email` usa IMAP por TLS na porta 993. Informe conta e servidor do seu provedor, confira o destino antes de inserir a senha de aplicativo no diálogo da consulta. A senha é usada em memória e não é gravada pela aplicação. Provedores que exigem OAuth não são compatíveis. A consulta lê a contagem de não lidos e os três assuntos mais recentes sem marcar como lidos. Cancele para pular.
- Os detalhes de agenda e e-mail ficam ocultos nos cartões. Use F10. A leitura exige autorização facial. O briefing não envia esses itens ao Gemini nem os registra no log. Limpe a tela antes de usar captura de tela ou compartilhar o monitor.
- `/resumo` traz só a telemetria local. F2 alterna painéis, F3 alterna conversa e F11 alterna tela cheia. Abaixo de 1230 unidades de largura o modo compacto é automático.

## Recursos

- **Interface HUD**: reator Arc animado com grade, anéis e ondas (ocioso, ouvindo, processando, transmitindo);
  medidores circulares de CPU/RAM/disco, barras segmentadas por núcleo, gráficos com brilho (CPU e rede),
  temperatura, bateria, top processos, indicadores de conexão (Gemini/Home Assistant) no cabeçalho e console
  em estilo de conversa com ícones e cores por origem.
- **Cérebro**: Gemini (`google-generativeai`) com persona britânica ("Senhor"/"Chefe") e 27 ferramentas
  encadeadas de forma autônoma pelo modelo.
- **PC**: encerrar processos, listar consumo de RAM, minimizar janelas, cliques por coordenada ou imagem,
  brilho, volume, bateria, logs críticos do SO, travar a máquina, buscar arquivos, abrir URLs/aplicativos,
  capturar tela, atalhos e digitação.
- **Controle de tela**: a ferramenta `control_screen` opera a interface como uma pessoa: captura a tela, o Gemini (visão)
  decide uma ação por vez (clicar, duplo clique, botão direito, mover, digitar, atalhos, rolar, esperar) e o `pyautogui`
  executa, repetindo até concluir, falhar ou atingir o limite de passos. Um círculo vermelho marca o último clique na
  imagem enviada ao modelo, a janela do JARVIS se minimiza durante a tarefa e o histórico de ações é realimentado.
- **Casa inteligente**: ligar/desligar, brilho de luzes, temperatura de climatizadores, leitura de
  sensores, listagem de entidades e chamada genérica de qualquer serviço do Home Assistant.
- **Segurança**: ações sensíveis (encerrar processos, travar, teclado, abrir aplicativos, controlar a tela, fechaduras,
  alarmes, portões) pedem autorização por diálogo; serviços administrativos do Home Assistant são bloqueados.
- **Configuração no app**: botão **⚙ CONFIG** (ou `/config`) para editar chave do Gemini, modelos, Home Assistant e opções
  sem mexer em arquivos; grava em `jarvis.env`/`~/.jarvis/config.env` (permissão 600) e aplica na hora. No primeiro uso,
  sem chave configurada, a janela abre sozinha.
- **Painéis de acompanhamento**: atividade das ferramentas em tempo real (executando, ok, falhou, negada) e rodapé com
  modelo em uso, opções ligadas e latência da última resposta.
- **Casa já conhecida**: ao conectar ao Home Assistant, a lista de entidades controláveis (luzes, tomadas, climatizadores,
  cortinas, cenas etc.) é entregue ao modelo, que passa a usar os `entity_id` corretos sem precisar listá-los a cada pedido.
- **Extras**: voz opcional (`pyttsx3`), histórico de comandos (↑/↓), botões de ação rápida, log persistente em
  `~/.jarvis/jarvis.log` e migração automática de modelo se o configurado for descontinuado.

## Instalação

Atalho: `./iniciar.sh` (Linux/macOS) ou `iniciar.bat` (Windows, duplo clique) criam o ambiente virtual, instalam as
dependências, copiam `jarvis.env.example` para `jarvis.env` e iniciam o programa. Passo a passo manual:

```bash
cd JARVIS
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
[ -f jarvis.env ] || cp jarvis.env.example jarvis.env  # preencha GEMINI_API_KEY e as credenciais do Home Assistant
python jarvis.py
```

No Linux, instale também o Tk do sistema (`sudo apt install python3-tk`). Para brilho/volume/travar a tela
são usados utilitários do SO quando presentes (`brightnessctl`, `pactl`, `loginctl`, `xdotool`).

## Configuração

Ordem de prioridade: variáveis de ambiente, `jarvis.env` ao lado do script, `jarvis.env` no diretório atual,
`~/.jarvis/config.env`.

| Variável | Descrição |
| --- | --- |
| `GEMINI_API_KEY` | Chave da API do Google AI Studio |
| `GEMINI_MODEL` | Modelo (padrão `gemini-1.5-pro`; se não existir mais, o JARVIS escolhe outro automaticamente) |
| `HOME_ASSISTANT_URL` | URL da instância, ex.: `http://homeassistant.local:8123` |
| `HOME_ASSISTANT_TOKEN` | Token de acesso de longa duração |
| `JARVIS_VOZ` | `1` liga a voz (requer `pyttsx3`) |
| `JARVIS_CONFIRMAR` | `0` desativa os diálogos de autorização (não recomendado) |
| `GEMINI_MODEL_TELA` | Modelo de visão só para o controle de tela (vazio = o mesmo do chat) |
| `JARVIS_TELA_CONFIRMAR_PASSOS` | `1` pede autorização a cada ação do controle de tela (padrão `0`: uma autorização por tarefa) |
| `JARVIS_TELA_MINIMIZAR` | `0` mantém a janela do JARVIS visível durante o controle de tela (padrão `1`) |

## Uso

Digite pedidos em linguagem natural: "feche o Chrome", "deixe a luz da sala a 30%", "como está a temperatura
da casa?", "quais arquivos PDF recentes eu tenho em Documentos?". Comandos locais: `/limpar`, `/reset`, `/parar`, `/config`, `/ajuda`.

O campo de mensagem fica na base da coluna central ("Ordene, Senhor..."); Enter ou **TRANSMITIR** envia. A janela se ajusta
à resolução da tela (cabe em 1366x768; a conta de tamanho é testada, o visual não) e **F11** alterna tela cheia.

### Controle de tela

Exemplos: "abra o Bloco de Notas e digite a lista de compras", "no navegador, abra o site do meu banco e me diga o saldo"
(este último será recusado: o agente não digita senhas). Cada tarefa pede uma autorização por diálogo.

Para **abortar** a qualquer momento: mova o mouse para o canto superior esquerdo da tela, digite `/parar` ou clique em
**PARAR TELA**. O agente também desiste sozinho após 3 repetições idênticas e no limite de passos (padrão 15, máximo 40).

Boas práticas: dê objetivos curtos e autocontidos, deixe a tela destravada e sem notificações sobrepostas, e acompanhe
a execução pelo console. O texto exibido na tela é tratado como dado, não como instrução, mas isso é uma mitigação e
não uma garantia contra injeção de prompt em páginas hostis; evite usar o controle de tela em sites não confiáveis.

## Testes

```bash
python -m unittest discover -s tests -v
```

Os testes rodam sem interface gráfica, sem rede e sem chave Gemini (usam um servidor Home Assistant falso e widgets
falsos). Eles garantem que o código de desenho e a construção da janela executam sem erros, mas **não** validam a
aparência nem chamadas reais ao Gemini; esses pontos precisam ser conferidos manualmente.

## Limitações conhecidas

- Brilho por WMI funciona em notebooks; monitores externos costumam não suportar.
- No Windows o volume é ajustado por teclas de mídia (passos de 2%), então o valor é aproximado.
- `type_text` aceita apenas ASCII (limitação do `pyautogui`).
- Em Wayland, automação de cliques e teclado pode não funcionar.
- O controle de tela captura apenas o monitor principal, não enxerga janelas elevadas/UAC nem telas de bloqueio, e a
  precisão dos cliques depende do modelo de visão (cliques errados são possíveis; por isso há marcador, histórico e parada).
- Texto com acentos no controle de tela usa a área de transferência (`pip install pyperclip`; no Linux requer `xclip` ou `xsel`).

## Licença

MIT (veja `LICENSE`; ajuste o titular dos direitos autorais ao publicar).

# JARVIS 4.0

## Comece pelo celular

1. Extraia o ZIP no Linux. Instale o [Expo Go](https://expo.dev/go) no celular e use uma rede Wi-Fi privada em comum com o PC.
2. Confirme que tem Node.js 24, versão 24.3 ou superior da série 24, com npm. A série 22 a partir de 22.13 também funciona. Use `node -v` e `npm -v`.
3. Abra o terminal na pasta que contém `celular.sh` e execute `bash celular.sh`. O script instala as dependências do app na primeira execução e abre o servidor de desenvolvimento. Não precisa do ambiente Python.
4. Leia o QR com a câmera do iPhone ou com o Expo Go no Android. Deixe o terminal aberto durante o teste. Para encerrar, pressione Ctrl+C.
5. Para testar sem API, abra **Nova missão**, digite `24 * 3`, toque em **Adicionar** e ative **Modo autônomo**. Abra **Ver entrega**. O resultado esperado é 72.

Se o QR não conectar, confira se a rede isola dispositivos. Use o endereço que aparece no terminal. A porta inicial do Expo é 8081. Evite redes públicas. Não encaminhe a porta do roteador. O projeto usa o SDK 58. Uma versão incompatível do Expo Go exige atualização ou compilação nativa.

O app usa o ditado do teclado do celular para entrada por voz. **Ouvir** usa a síntese do aparelho e lê até 3 mil caracteres por vez. As opções de voz Faber, microfone ALSA, duas palmas e escuta contínua do PC continuam no desktop. Os dois aplicativos mantêm dados e chaves separados.

## Modelos e troca automática

- **Celular** → **Modelos**. Toque no provedor, informe a chave e escolha o identificador. **Consultar modelos disponíveis** consulta a API com a sua chave. Salve o modelo e adicione outras opções em ordem. Use a seta para promover uma reserva. Toque no nome para editar. Modelos que aparecem no catálogo do provedor podem ter outras funções além de chat. Confira se aceitam texto.
- **PC** → **F4 → IA e memória**. Use **Cadastrar ou remover chave**, escolhendo a variável certa. Em **Reservas**, selecione um serviço, indique um modelo ou clique em **Listar** e depois **Usar como principal**. Para as alternativas, use **+ Reserva**. Clique em **Salvar ajustes**. **Sugerir com minhas chaves** preenche opções editáveis apenas para APIs com chave. Confirme os IDs antes de salvar.
- A ordem permite um principal e cinco reservas. Pode repetir o provedor com outros modelos. Cada modelo usa a chave correspondente. Se o nome de exemplo estiver indisponível, consulte a lista da sua conta. **OpenAI** usa a API, cobrada separadamente do ChatGPT. Revise os custos e seus limites de uso antes de ativar o autônomo.
- A troca cobre cota, saldo insuficiente sinalizado por HTTP 402, modelo ausente, autenticação 401, tempo esgotado, erros de conexão e do servidor. A opção indisponível entra em pausa temporária. Restrições do provedor, recusas e respostas truncadas não são reenviadas automaticamente. A troca não transfere créditos.
- Em falhas, os provedores na ordem escolhida podem receber a pergunta, o contexto recente e versões geradas. Para evitar envio à nuvem, use apenas modelos locais na ordem inteira. Textos detectados como privados limitam a troca ao serviço original. O filtro pode errar. Não informe segredos no chat. No desktop, imagens não passam a outra opção e memórias ativadas limitam a troca ao mesmo serviço.
- O modo **JARVIS 3.0** preserva o controle original via Gemini. Ele e o modo **Comandos** ficam fora da troca entre provedores. Escolha um modelo principal em **Reservas** para usar IA nas missões. O controle de tela e da casa não migra para outro modelo durante uma ação.

| Serviço | Nome da chave no desktop |
| --- | --- |
| OpenAI | OPENAI_API_KEY |
| Gemini | GEMINI_API_KEY |
| Claude | ANTHROPIC_API_KEY |
| DeepSeek | DEEPSEEK_API_KEY |
| Groq | GROQ_API_KEY |
| Mistral | MISTRAL_API_KEY |
| Ollama e LM Studio | Sem chave na conexão local padrão |
| Compatível com OpenAI | COMPAT_URL e, se exigida, COMPAT_KEY |

No PC, o aplicativo consulta Ollama em `http://127.0.0.1:11434/v1` ou LM Studio em `http://127.0.0.1:1234/v1`. Inicie o servidor e carregue um modelo antes de listar. O celular aceita um endereço HTTPS de uma API compatível que você administra. É necessário um servidor acessível ao aparelho, com certificado válido, acesso restrito à sua rede e autenticação quando aplicável. Não abra o Ollama publicamente. O endereço 127.0.0.1 no celular aponta para o próprio celular. O app não inclui pesos de IA.

## Autônomo

Ative o botão na tela inicial do app ou use **F1 → Modo autônomo** no PC. O JARVIS começa pela fila já existente e aceita novas missões enquanto o modo estiver ligado. As urgentes passam à frente, seguidas das mais antigas.

No celular ele verifica a bateria, calcula horários de foco e, se autorizado na versão nativa em **Modelos → Horários de foco**, evita os intervalos ocupados das próximas 24 horas. Ele não cria eventos nem envia títulos de compromissos à IA. A biblioteca de calendário pode pedir acesso de leitura e gravação. O app usa somente a consulta. No Expo Go os horários são sugestões sem conferir conflitos. **Meu dia** produz o resumo local.

No PC ele verifica disco, RAM, prazos vencidos e sugere blocos de foco de 25 minutos para as tarefas de F6, identificadas pelo número. O diagnóstico local é atualizado a cada minuto durante o monitoramento. Para autorizar uma tarefa existente a ser trabalhada pela IA, selecione-a em **F6 → Missões**. Também dá para escrever o objetivo em F1 e clicar em **+ Na fila**.

A fila executa operações locais simples e produz entregas como textos, código para revisão, planos e roteiros. Exemplo de missão para IA: “Escreva um roteiro de 45 segundos sobre energia solar, em três cenas, com fala e duração de cada cena”. No PC, **Salvar .md** exporta o resultado selecionado. No celular, **Compartilhar** abre a seleção de destino. O modo não executa o código gerado, não envia mensagens, não realiza compras, não apaga arquivos e não assume controle geral do aparelho. Uma entrega pronta não comprova que uma ação externa aconteceu.

## Persistente

Ative antes de iniciar um pedido. O JARVIS redige, avalia correção, cobertura, clareza e apresentação e aplica melhorias. Cada dimensão recebe de 0 a 10. A meta é pelo menos 36 de 40, sem dimensão abaixo de 8. A melhor nota é uma estimativa da IA. Confira fatos e teste código.

O padrão é até três versões. Ajuste de uma a cinco em **Modelos** no celular ou **F4 → Reservas** no PC. Uma versão pode usar uma chamada para redigir e uma para avaliar, além de tentativas de troca. O ciclo para ao atingir a meta, repetir o texto, não ter melhorias úteis, acumular duas revisões sem ganho ou atingir o limite. A revisão de chat no desktop se aplica a texto simples com as ferramentas e a recuperação de memórias desligadas. Para entregas com retomada, use **Missões**.

## Pausa, custos e privacidade

- Até cinco missões ou 15 minutos em cada ativação, com no máximo 32 tentativas de modelo na sessão autônoma. Uma missão individual tem até seis minutos. Uma falha pausa a fila. O celular pausa ao ir para segundo plano. Para retomar, selecione a missão em pausa e use **Retomar**. Se o autônomo ainda estiver ativo, pause-o antes. A execução volta a partir do material salvo e pode repetir a avaliação. Uma chamada que já chegou ao provedor pode ser cobrada mesmo após cancelar.
- No PC use **Pausar**, Esc em Missões ou F12 na janela principal. Fechar o painel com o X mantém a fila ativa. O botão da janela principal muda para **PAUSAR**. F12 também silencia a fala e a escuta. No celular use **Pausar**.
- Missões e rascunhos ficam no armazenamento local mesmo com o histórico de conversa desligado. Exclua o que não deseja manter. No PC ficam no banco Neon. No celular o arquivo é cifrado pelo Expo Crypto, com chave no SecureStore. A conversa móvel fica em memória. A interface não faz sincronização automática.
- No desktop, respostas privadas de missões passam por **Privado** e pelo painel de reconhecimento facial. No celular, a leitura de respostas sinalizadas exige biometria do aparelho por até 20 segundos. Face ID no iPhone e acesso à agenda exigem uma compilação nativa. O Expo Go no iPhone mantém a resposta privada bloqueada. Não utilize o modo de teste para dados sensíveis.

## Instalação no XFCE

Para atualizar o desktop 3.2, feche o JARVIS, guarde uma cópia do script anterior e substitua `jarvis.py`. O desktop continua em um arquivo Python. Mantenha sua pasta de dados e o ambiente virtual. Rode `bash autorun.sh iniciar` na instalação existente. Para começar do zero, rode `bash iniciar.sh` na pasta principal. Para iniciar no login gráfico, veja AUTORUN.md.

## Aplicativo nativo

O projeto móvel é independente do Python. Na pasta `celular`, siga o README para gerar uma compilação assinada e instalar sem o servidor Expo. Não há binário IPA ou APK assinado neste pacote.

## Testes

No ambiente Python do desktop, execute `python testar.py` para testar com widgets simulados e sem usar credenciais reais. Na pasta celular, rode `npm ci` e `npm test`. As chamadas externas são simuladas nos testes. A classificação de conteúdo é aproximada e as notas de revisão não verificam correção no mundo real.

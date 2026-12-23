# JARVIS 4.2 • Expo Go

Extraia o ZIP inteiro no diretório pessoal do iSH. No diretório que contém este arquivo, execute `sh ish.sh`. O script instala as dependências com npm na primeira vez e inicia o Metro com um único worker. Use o Node 22.13 ou superior da série 22. O projeto requer Expo Go compatível com SDK 58.

Quando o Metro estiver pronto, abra `exp://127.0.0.1:8081` pelo Safari no mesmo iPhone e confirme a abertura no Expo Go. Mantenha o processo ativo. O iOS pode suspender o iSH e impedir o carregamento. Nesse caso execute `bash iniciar.sh` na pasta do projeto no Linux e leia o QR na mesma rede Wi-Fi. Para encerrar o servidor, use Ctrl+C.

## Teste sem API

1. Toque em Nova missão e escreva 15% de 240.
2. Escolha o prazo e toque em Adicionar.
3. Ligue Modo autônomo e abra Ver entrega. O resultado esperado é 36.

## Uso com IA

Em Modelos, adicione um provedor e a chave dele. Escolha o ID de um modelo de texto disponível na sua conta. Inclua reservas na ordem desejada. As tentativas podem usar créditos e enviar o contexto a outro provedor configurado. Ollama e LM Studio precisam de um servidor HTTPS próprio acessível pelo telefone. Não há modelo de linguagem embutido.

Ative Persistente antes de iniciar uma missão de IA. Em Missões → Ver entrega → Comparar versões, consulte as notas e as sugestões de revisão. O histórico guarda até oito versões diferentes avaliadas por missão. Pause a fila para restaurar outra versão. As notas são estimativas. Ações locais e conversas comuns não têm painel de versões.

Os prazos são relativos à inclusão na fila e servem para ordenar, sem agendar alarmes. Urgentes precedem as demais. O autônomo trabalha em primeiro plano por até 15 minutos, cinco missões ou 32 tentativas. A execução pausa em segundo plano. A pesquisa desconsidera acentos e não indexa trechos marcados como privados. O filtro pode errar.

O Face ID no iPhone e a agenda exigem compilação nativa. Conteúdo classificado como privado fica bloqueado no Expo Go do iPhone. Teste com dados fictícios. Dados do app não são sincronizados com o PC. Mantenha o projeto anterior até validar o novo.

## Desenvolvimento

Após instalar as dependências, use `npm test` e `npx expo export --platform all`. O perfil preview em eas.json destina-se à distribuição interna assinada pelo desenvolvedor.

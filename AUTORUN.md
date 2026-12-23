# Inicialização automática no Linux

Extraia JARVIS em uma pasta permanente. Na pasta, rode `bash autorun.sh ativar` com seu usuário. O instalador prepara o ambiente virtual e registra o aplicativo no autostart XDG. Na próxima entrada no GNOME, o JARVIS abre sem terminal e sem reinstalar dependências. Se mover a pasta, repita a ativação.

- Para abrir agora, use `bash autorun.sh iniciar`.
- Para consultar o registro, use `bash autorun.sh status`.
- Para remover o registro, use `bash autorun.sh desativar`. A janela atual continuará aberta.
- Para diagnosticar a última execução, consulte `~/.local/state/jarvis/autorun.log` ou o equivalente em XDG_STATE_HOME.

Se usa startx, o resultado depende da sessão que ele inicia. Em um gerenciador sem suporte ao autostart XDG, use a inicialização própria do gerenciador para executar `bash "/caminho/completo/JARVIS/autorun.sh" iniciar &`. Nesse caso retire essa linha manualmente para desativar. Evite iniciar pelos dois mecanismos ao mesmo tempo.

O microfone continua dependendo de ativação manual. O aplicativo usa a sessão gráfica do usuário e não exige um serviço de sistema.

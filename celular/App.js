import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  StyleSheet,
  Platform,
  KeyboardAvoidingView,
  AppState,
  Alert,
  Share,
  useWindowDimensions,
  Keyboard,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import * as Speech from 'expo-speech';
import * as Local from 'expo-local-authentication';
import * as Clipboard from 'expo-clipboard';
import Constants from 'expo-constants';
import { ambiente, autorizarAgenda } from './ambiente';
import { abrir, salvar } from './cofre';
import { Brand, C, I, Orb, mono } from './visual';
import {
  initial,
  guardarVersao,
  restaurar,
  buscar,
  fila,
  local,
  planejar,
  produzir,
  grau,
  validar,
  endpoint,
  listar,
  pausas,
  catalogo,
} from './motor.mjs';
const web = Platform.OS === 'web';
const hora = (t) => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
function Botao({
  texto,
  onPress,
  icon,
  color = C.ink,
  simple = false,
  primary = false,
  style,
  selected = false,
  disabled = false,
  hint,
}) {
  const ink = primary ? C.bg : color;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={hint || texto || icon}
      accessibilityState={{ disabled, selected }}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        s.btn,
        simple && s.simples,
        selected && s.selecionado,
        primary && s.primario,
        style,
        { opacity: disabled ? 0.42 : pressed ? 0.68 : 1 },
      ]}
    >
      {icon && <I name={icon} size={18} color={ink} />}
      {texto && <Text style={[s.btnT, { color: ink }]}>{texto}</Text>}
    </Pressable>
  );
}
function Modo({ titulo, detalhe, icon, onPress, ativo, color }) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: ativo }}
      onPress={onPress}
      style={{ flex: 1 }}
    >
      <LinearGradient
        colors={ativo ? [color + '28', color + '11'] : ['#122139', '#0c1728']}
        style={[s.modo, { borderColor: ativo ? color : C.stroke }]}
      >
        <View style={s.entre}>
          <I name={icon} size={23} color={color} />
          <View
            style={[
              s.switch,
              {
                backgroundColor: ativo ? color : '#304057',
                alignItems: ativo ? 'flex-end' : 'flex-start',
              },
            ]}
          >
            <View style={[s.thumb, { backgroundColor: ativo ? C.bg : '#b0c1d6' }]} />
          </View>
        </View>
        <Text style={s.modoT}>{titulo}</Text>
        <Text style={s.small}>{detalhe}</Text>
      </LinearGradient>
    </Pressable>
  );
}
function Campo(props) {
  return (
    <TextInput
      keyboardAppearance="dark"
      placeholderTextColor="#8697b0"
      selectionColor={C.cyan}
      autoCapitalize="none"
      autoCorrect={false}
      {...props}
      style={[s.campo, props.style]}
    />
  );
}
function excluir(t, fn) {
  if (web) {
    if (window.confirm(t)) fn();
  } else
    Alert.alert(t, 'Esta ação não pode ser desfeita.', [
      { text: 'Cancelar' },
      { text: 'Excluir', style: 'destructive', onPress: fn },
    ]);
}
function Modelos({ cfg, gravar, busy }) {
  const [edit, setEdit] = useState(null),
    [nomes, setNomes] = useState([]),
    [aviso, setAviso] = useState(''),
    [consultando, setConsultando] = useState(false);
  const ctl = useRef();
  useEffect(() => () => ctl.current?.abort(), []);
  function atualizar(rotas) {
    pausas.clear();
    gravar({ rotas });
    setEdit(null);
    setAviso('');
  }
  function novo(nome) {
    setNomes([]);
    setAviso('');
    setEdit({ nome, modelo: catalogo[nome][1], url: '', chave: '', indice: -1 });
  }
  async function descobrir() {
    if (web) return setAviso('Consultas disponíveis apenas no aplicativo.');
    setConsultando(true);
    setAviso('Consultando…');
    ctl.current = new AbortController();
    try {
      const arr = await listar(edit, ctl.current.signal);
      setNomes(arr);
      setAviso(arr.length + ' modelos encontrados.');
    } catch (e) {
      setAviso(e.message);
    } finally {
      setConsultando(false);
    }
  }
  function incluir() {
    if (web) return setAviso('A prévia funciona apenas com comandos locais.');
    try {
      const { indice, ...r } = edit;
      r.modelo = r.modelo.trim();
      r.chave = r.chave.trim();
      r.url = r.url.trim();
      validar(r);
      if (
        cfg.rotas.some(
          (x, i) =>
            i !== indice && x.nome === r.nome && x.modelo === r.modelo && endpoint(x) === endpoint(r),
        )
      )
        throw Error('Essa combinação já está na fila.');
      const v = cfg.rotas.slice();
      v[indice < 0 ? v.length : indice] = r;
      atualizar(v);
    } catch (e) {
      setAviso(e.message);
    }
  }
  return (
    <>
      <Text style={s.title}>Modelos</Text>
      <Text style={s.body}>
        O primeiro responde. Se faltar cota ou conexão, o próximo recebe o pedido e o contexto. Cada API
        pode cobrar pelas tentativas.
      </Text>
      {cfg.rotas.map((r, i) => (
        <View key={i} style={[s.card, s.row]}>
          <Text style={s.num}>{i + 1}</Text>
          <Pressable
            disabled={busy || consultando}
            style={{ flex: 1 }}
            onPress={() => {
              setNomes([]);
              setEdit({ ...r, indice: i });
              setAviso('');
            }}
          >
            <Text style={s.sub}>{r.nome}</Text>
            <Text numberOfLines={2} style={s.small}>
              {r.modelo}
            </Text>
          </Pressable>
          {i > 0 && (
            <Botao
              icon="up"
              hint="Subir na ordem"
              simple
              disabled={busy || consultando}
              onPress={() => {
                const a = cfg.rotas.slice();
                [a[i - 1], a[i]] = [a[i], a[i - 1]];
                atualizar(a);
              }}
            />
          )}
          <Botao
            icon="trash"
            hint="Remover modelo"
            color={C.red}
            simple
            disabled={busy || consultando}
            onPress={() =>
              excluir('Remover ' + r.nome + '?', () => atualizar(cfg.rotas.filter((_, n) => i !== n)))
            }
          />
        </View>
      ))}
      {busy ? (
        <Text style={s.alerta}>Pause a execução antes de editar.</Text>
      ) : (
        <>
          {cfg.rotas.length < 6 && (
            <>
              <Text style={s.kicker}>ADICIONAR À ORDEM</Text>
              <View style={s.wrap}>
                {Object.keys(catalogo).map((n) => (
                  <Botao
                    key={n}
                    texto={n}
                    selected={edit?.nome === n}
                    disabled={consultando}
                    onPress={() => novo(n)}
                  />
                ))}
              </View>
            </>
          )}
          {edit && (
            <View style={s.card}>
              <Text style={s.sub}>
                {edit.indice >= 0 ? 'Editar' : 'Adicionar'} {edit.nome}
              </Text>
              {!catalogo[edit.nome][0] && (
                <>
                  <Text style={s.small}>
                    Servidor HTTPS confiável que você controla. Use o endereço da API completo.
                  </Text>
                  <Campo
                    placeholder="https://servidor.exemplo/v1"
                    value={edit.url}
                    onChangeText={(url) => setEdit({ ...edit, url, chave: '' })}
                  />
                </>
              )}
              {web ? (
                <Text style={s.alerta}>
                  Prévia local sem acesso às APIs. Use o app para salvar suas chaves.
                </Text>
              ) : (
                <Campo
                  secureTextEntry
                  textContentType="none"
                  placeholder={
                    catalogo[edit.nome][0] ? 'Chave da API' : 'Chave do servidor (se exigida)'
                  }
                  value={edit.chave}
                  onChangeText={(chave) => setEdit({ ...edit, chave })}
                />
              )}
              <Campo
                placeholder="Identificador do modelo"
                value={edit.modelo}
                onChangeText={(modelo) => setEdit({ ...edit, modelo })}
              />
              <Botao texto="Consultar modelos disponíveis" onPress={descobrir} disabled={consultando} />
              {!!aviso && <Text style={s.alerta}>{aviso}</Text>}
              {!!nomes.length && (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={s.row}
                >
                  {nomes.map((n) => (
                    <Botao key={n} texto={n} onPress={() => setEdit({ ...edit, modelo: n })} />
                  ))}
                </ScrollView>
              )}
              <View style={s.row}>
                <Botao texto="Cancelar" simple disabled={consultando} onPress={() => setEdit(null)} />
                <Botao
                  texto="Salvar modelo"
                  primary
                  disabled={consultando}
                  onPress={incluir}
                  style={{ flex: 1 }}
                />
              </View>
            </View>
          )}
          <Text style={s.kicker}>REVISÃO PERSISTENTE</Text>
          <View style={s.row}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Botao
                texto={String(n)}
                key={n}
                selected={n === cfg.versoes}
                onPress={() => gravar({ versoes: n })}
                style={{ flex: 1 }}
              />
            ))}
          </View>
          <Text style={s.small}>
            Até {cfg.versoes} versões e {cfg.versoes} avaliações por pedido. O resultado com a maior nota
            fica salvo nas missões. A nota é uma estimativa do modelo.
          </Text>
          {!web && (
            <View style={s.card}>
              <Text style={s.sub}>Horários de foco</Text>
              <Text style={s.small}>
                O autônomo pode consultar os intervalos ocupados nas próximas 24 horas. Os eventos não
                são alterados nem enviados à IA.
              </Text>
              <Botao
                texto={cfg.agenda ? 'Desativar consulta à agenda' : 'Usar agenda do aparelho'}
                icon={cfg.agenda ? 'check' : 'plus'}
                onPress={async () => {
                  if (Constants.executionEnvironment === 'storeClient')
                    return Alert.alert(
                      'Agenda',
                      'A consulta à agenda exige uma compilação nativa. No Expo Go, os horários são sugestões sem verificar conflitos.',
                    );
                  if (cfg.agenda) return gravar({ agenda: false, plano: null });
                  if (await autorizarAgenda()) gravar({ agenda: true, plano: null });
                  else
                    Alert.alert(
                      'Agenda indisponível',
                      'Confira a permissão de calendário do aplicativo.',
                    );
                }}
              />
            </View>
          )}
          <Text style={s.kicker}>COMO DEVO TE CHAMAR?</Text>
          <Campo
            value={cfg.nome}
            placeholder="Seu nome"
            maxLength={20}
            onChangeText={(nome) => gravar({ nome })}
          />
          <Text style={s.small}>
            {web
              ? 'Prévia web em memória. Não use chaves reais.'
              : 'As chaves ficam no cofre local. Ao remover um modelo, a chave daquela entrada também é removida.'}{' '}
            As conversas do celular não são sincronizadas com o computador.
          </Text>
        </>
      )}
    </>
  );
}
function Caixa({ txt, set, enviar, ocupado, parar }) {
  return (
    <View style={s.caixa}>
      <Campo
        style={s.input}
        multiline
        maxLength={12000}
        placeholder="Pergunte ao JARVIS…"
        value={txt}
        onChangeText={set}
        onSubmitEditing={enviar}
        submitBehavior="submit"
        returnKeyType="send"
      />
      <Botao
        icon={ocupado ? 'pause' : 'send'}
        hint={ocupado ? 'Parar' : 'Enviar'}
        primary
        style={[s.enviar, ocupado && { backgroundColor: C.red }]}
        onPress={ocupado ? parar : enviar}
      />
    </View>
  );
}
function Painel() {
  const [cfg, setCfg] = useState(initial),
    ref = useRef(initial),
    [ready, setReady] = useState(false),
    [erro, setErro] = useState('');
  const [tab, T] = useState(0),
    [auto, A] = useState(false),
    [busy, B] = useState(false),
    [status, S] = useState(''),
    [eventos, E] = useState([]);
  const [txt, X] = useState(''),
    [chat, H] = useState([]),
    [novo, N] = useState(''),
    [prazo, setPrazo] = useState(0),
    [busca, setBusca] = useState(''),
    [comparar, setComparar] = useState(null),
    [urg, U] = useState(false),
    [ver, V] = useState(null);
  const [priv, P] = useState(null),
    [oculto, O] = useState(false),
    [voz, F] = useState(false);
  const leituraLocal = useRef(0),
    amb = useRef({}),
    ctrl = useRef(null),
    autoRef = useRef(false),
    lim = useRef(0),
    saldo = useRef(),
    scroll = useRef(),
    timer = useRef(),
    auth = useRef(false);
  const { width, height } = useWindowDimensions();
  const log = (m) => {
    E((old) => [hora(Date.now()) + '  ' + m, ...old].slice(0, 15));
    S(m);
  };
  const gravar = (p) => {
    const d = { ...ref.current, ...p };
    ref.current = d;
    setCfg(d);
    salvar(d).catch(() => {
      setErro('Falha ao salvar no cofre. Execução pausada.');
      parar();
    });
  };
  function pausarVoz() {
    Speech.stop().catch(() => {});
    F(false);
  }
  function parar() {
    leituraLocal.current++;
    ctrl.current?.abort();
    autoRef.current = false;
    A(false);
    pausarVoz();
    P(null);
    clearTimeout(timer.current);
    S('Execução pausada');
  }
  function navegar(n) {
    P(null);
    pausarVoz();
    T(n);
    Keyboard.dismiss();
    scroll.current?.scrollTo({ y: 0, animated: false });
  }
  useEffect(() => {
    (async () => {
      try {
        const d = await abrir();
        if (d) {
          ref.current = {
            ...initial,
            ...d,
            itens: d.itens.map((m) =>
              m.status === 'ativa' ? { ...m, status: 'pausa', etapa: 'Execução interrompida' } : m,
            ),
          };
          setCfg(ref.current);
        }
        setReady(true);
      } catch {
        setErro('Não consegui abrir o cofre. Desbloqueie o aparelho e reabra o app.');
      }
    })();
    const sub = AppState.addEventListener('change', (estado) => {
      O(estado !== 'active');
      if (estado !== 'active') {
        P(null);
        pausarVoz();
        if (estado === 'background') {
          parar();
          X('');
          N('');
          setBusca('');
          setComparar(null);
          T(0);
        }
      }
    });
    return () => {
      sub.remove();
      clearTimeout(timer.current);
      ctrl.current?.abort();
    };
  }, []);
  function editar(mid, c) {
    gravar({ itens: ref.current.itens.map((x) => (x.id === mid ? { ...x, ...c } : x)) });
  }
  function incluir(pedido) {
    pedido = pedido.trim();
    if (!pedido) return;
    if (grau(pedido) === 2) return S('Remova as credenciais do pedido.');
    if (ref.current.itens.length >= 50) return S('Limite de 50 missões. Exclua uma antiga.');
    const m = {
      id: Date.now(),
      pedido,
      urgente: urg,
      prazo: prazo ? Date.now() + prazo * 60000 : null,
      historico: [],
      status: 'fila',
      texto: '',
      nota: -1,
      etapa: 'Aguardando',
    };
    gravar({ itens: [m, ...ref.current.itens], plano: null });
    N('');
    U(false);
    setPrazo(0);
    setBusca('');
    Keyboard.dismiss();
    log('Missão na fila');
  }
  async function mapear() {
    const chave = ++leituraLocal.current;
    const atual = await ambiente(ref.current.agenda);
    if (chave !== leituraLocal.current) return;
    amb.current = atual;
    const plano = planejar(ref.current.itens, Date.now(), atual);
    gravar({ plano });
    return plano;
  }
  function horario(t) {
    return (new Date(t).toDateString() !== new Date().toDateString() ? 'Amanhã ' : '') + hora(t);
  }
  function resumo(plano) {
    const bat =
      plano.bateria == null
        ? ''
        : (plano.bateria < 20 ? 'Bateria baixa, ' : 'Bateria ') + plano.bateria + '% • ';
    return (
      bat +
      (plano.livre
        ? (plano.agendaOK ? 'Janela livre às ' : 'Foco sugerido às ') + horario(plano.livre)
        : 'Sem intervalo de 25 min nas próximas 24h')
    );
  }
  async function turnOn() {
    if (autoRef.current || ctrl.current) return parar();
    autoRef.current = true;
    S('Verificando as pendências…');
    const plano = await mapear();
    if (!plano || !autoRef.current) return;
    lim.current = 5;
    saldo.current = { n: 32, ate: Date.now() + 15 * 60000 };
    autoRef.current = true;
    A(true);
    log(resumo(plano));
  }
  function rodar(m) {
    if (!m) return;
    executar(m.pedido, m);
  }
  useEffect(() => {
    if (!auto || busy || !ready || oculto) return;
    const t = setTimeout(() => {
      if (!autoRef.current || ctrl.current) return;
      if (!lim.current || Date.now() >= saldo.current.ate || saldo.current.n <= 0) {
        parar();
        log('Ciclo encerrado.');
        return;
      }
      const v = fila(ref.current.itens);
      if (!v.length) return;
      if (!ref.current.plano?.blocos.some((x) => x.id === v[0].id))
        gravar({ plano: planejar(ref.current.itens, Date.now(), amb.current) });
      if (!ref.current.rotas.length && !local(v[0].pedido, ref.current.itens)) {
        log('Fila organizada. Adicione um modelo para gerar o material.');
        A(false);
        autoRef.current = false;
        return;
      }
      lim.current--;
      rodar(v[0]);
    }, 700);
    return () => clearTimeout(t);
  }, [cfg.itens, auto, ready, busy, oculto]);
  useEffect(() => {
    if (!auto) return;
    const t = setInterval(() => {
      if (Date.now() > saldo.current.ate) {
        parar();
        log('Sessão encerrada após 15 minutos.');
      }
    }, 5000);
    return () => clearInterval(t);
  }, [auto]);
  function enviar() {
    const p = txt.trim();
    if (ctrl.current || !p) return;
    if (autoRef.current) parar();
    if (p.toLowerCase().startsWith('/tarefa ')) {
      incluir(p.slice(8));
      X('');
      navegar(2);
      return;
    }
    executar(p);
  }
  async function executar(p, m = null) {
    if (ctrl.current) return;
    const d = ref.current,
      ctl = new AbortController();
    ctrl.current = ctl;
    B(true);
    pausarVoz();
    P(null);
    clearTimeout(timer.current);
    const max = setTimeout(() => ctl.abort(), 360000);
    let parcial = null;
    if (m) editar(m.id, { status: 'ativa', etapa: 'Iniciando' });
    else {
      X('');
      navegar(1);
      H((old) => [
        ...old.slice(-18),
        { pergunta: true, texto: grau(p) === 2 ? 'Possível credencial omitida.' : p },
      ]);
    }
    try {
      if (grau(p) === 2) throw Error('Remova as credenciais para continuar.');
      let offline = local(p, d.itens);
      if (offline && /dia|briefing|tarefas/i.test(p)) {
        const plano = await mapear();
        if (plano) offline += '\n' + resumo(plano);
      }
      const hist = [];
      if (!m && !grau(p)) {
        for (let i = chat.length - 2; i >= 0; i -= 2) {
          const a = chat[i],
            b = chat[i + 1];
          if (
            !a?.pergunta ||
            !b ||
            b.falha ||
            b.privada ||
            grau(a.texto) ||
            grau(b.texto) ||
            b.modelo === 'Local'
          )
            continue;
          if (hist.reduce((t, x) => t + x.content.length, 0) + a.texto.length + b.texto.length > 10000)
            break;
          hist.unshift({ role: 'user', content: a.texto }, { role: 'assistant', content: b.texto });
        }
      }
      const r = offline
        ? { texto: offline, modelo: 'Local', etapa: 'Concluída no aparelho', nota: -1 }
        : await produzir(p, d, {
            signal: ctl.signal,
            log,
            orcamento: autoRef.current ? saldo.current : { n: 18, ate: Date.now() + 360000 },
            historico: hist,
            anterior: m?.texto
              ? { texto: m.texto, nota: m.nota, modelo: m.modelo, origem: m.origem }
              : null,
            revisao: (v) => {
              if (!m || ctl.signal.aborted) return;
              const registro = ref.current.itens.find((t) => t.id === m.id);
              if (registro) editar(m.id, { historico: guardarVersao(registro.historico, v) });
            },
            progresso: (v) => {
              parcial = v;
              S(v.etapa);
              if (m) editar(m.id, v);
            },
          });
      if (ctl.signal.aborted) throw Error('Pausado.');
      if (m) editar(m.id, { ...r, status: 'pronta' });
      else H((old) => [...old, { ...r, privada: !!grau(p) }]);
      log(r.etapa + ' • ' + r.modelo);
    } catch (e) {
      const msg = ctl.signal.aborted ? 'Execução pausada.' : e.message;
      if (m) editar(m.id, { status: 'pausa', etapa: msg });
      else
        H((old) => [
          ...old,
          {
            texto: parcial?.texto || msg,
            modelo: parcial?.modelo,
            privada: !!grau(p),
            falha: true,
            etapa: msg,
          },
        ]);
      if (autoRef.current) {
        autoRef.current = false;
        A(false);
      }
      log(msg);
    } finally {
      clearTimeout(max);
      ctrl.current = null;
      B(false);
    }
  }
  async function revelar(k) {
    if (auth.current) return;
    auth.current = true;
    try {
      if (web || (Platform.OS === 'ios' && Constants.executionEnvironment === 'storeClient'))
        throw Error('Use a versão instalada com biometria. O Expo Go no iPhone não habilita Face ID.');
      const ok = await Local.authenticateAsync({
        promptMessage: 'Mostrar conteúdo privado por 20 segundos',
        disableDeviceFallback: true,
        biometricsSecurityLevel: 'strong',
        cancelLabel: 'Cancelar',
      });
      if (!ok.success) throw Error('Biometria não confirmada.');
      clearTimeout(timer.current);
      P(k);
      timer.current = setTimeout(() => {
        P(null);
        pausarVoz();
      }, 20000);
    } catch (e) {
      Alert.alert('Privacidade', e.message);
      S(e.message);
    } finally {
      auth.current = false;
    }
  }
  function leitura(v) {
    if (voz) {
      pausarVoz();
      return;
    }
    F(true);
    const fim = () => F(false);
    Speech.speak(v.slice(0, Math.min(3000, Speech.maxSpeechInputLength || 3000)), {
      language: 'pt-BR',
      rate: 0.97,
      onDone: fim,
      onStopped: fim,
      onError: fim,
    });
  }
  function resposta(x, k) {
    const privada = x.privada || !!grau(x.texto);
    if (privada && priv !== k)
      return <Botao icon="lock" texto="Resposta privada" onPress={() => revelar(k)} color={C.cyan} />;
    return (
      <>
        <Text selectable={!privada} style={s.answer}>
          {x.texto}
        </Text>
        {!!x.modelo && (
          <Text style={s.small}>
            {x.modelo}
            {x.nota >= 0 ? '  •  IA ' + x.nota + '/40' : ''}
          </Text>
        )}
        <View style={s.row}>
          <Botao
            simple
            icon={voz ? 'pause' : 'speak'}
            texto={voz ? 'Parar' : 'Ouvir'}
            color={C.cyan}
            onPress={() => leitura(x.texto)}
          />
          {!privada && (
            <>
              <Botao
                simple
                icon="copy"
                hint="Copiar"
                onPress={() =>
                  Clipboard.setStringAsync(x.texto)
                    .then(() => S('Copiado'))
                    .catch(() => S('Cópia indisponível'))
                }
              />
              {!!x.modelo && !web && (
                <Botao
                  simple
                  icon="arrow"
                  texto="Compartilhar"
                  onPress={() =>
                    Share.share({ message: x.texto }).catch(() => S('Não foi possível compartilhar.'))
                  }
                />
              )}
            </>
          )}
          {privada && (
            <Botao
              simple
              texto="Ocultar"
              onPress={() => {
                P(null);
                pausarVoz();
              }}
            />
          )}
        </View>
      </>
    );
  }
  const h = new Date().getHours(),
    greeting = h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
  const pendentes = fila(cfg.itens).length;
  const input = <Caixa txt={txt} set={X} enviar={enviar} ocupado={busy} parar={parar} />;
  if (!ready)
    return (
      <View style={s.splash}>
        <Brand />
        <Text style={s.alerta}>{erro || 'Abrindo o cofre…'}</Text>
      </View>
    );
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={s.full}>
      <LinearGradient colors={['#0a192e', C.bg, '#060c16']} style={StyleSheet.absoluteFill} />
      <SafeAreaView style={s.safe}>
        <View style={s.header}>
          <Brand />
          {busy || auto ? (
            <Botao texto="Pausar" icon="pause" color={C.red} onPress={parar} />
          ) : (
            <Botao
              texto={cfg.rotas[0]?.nome || 'Local'}
              icon="settings"
              hint="Configurar modelos"
              color={C.cyan}
              onPress={() => navegar(3)}
              style={s.pill}
            />
          )}
        </View>
        {!!erro && <Text style={s.alerta}>{erro}</Text>}
        <ScrollView
          ref={scroll}
          contentContainerStyle={s.main}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => {
            if (tab === 1) scroll.current?.scrollToEnd({ animated: false });
          }}
        >
          {tab === 0 && (
            <>
              <View style={s.centro}>
                <Text style={s.title}>
                  {greeting}
                  {cfg.nome.trim() ? ', ' + cfg.nome.trim() : ''}.
                </Text>
                <Text style={s.body}>
                  {busy
                    ? 'Trabalhando na sua solicitação.'
                    : pendentes
                      ? pendentes + ' na fila de missões.'
                      : 'O que vamos fazer hoje?'}
                </Text>
              </View>
              <View style={{ justifyContent: 'center', flexGrow: 1, marginVertical: -8 }}>
                <Orb
                  active={busy || auto}
                  size={Math.min(width * 0.78, Math.max(165, height - 570), 318)}
                />
                <View style={[s.row, { justifyContent: 'center' }]}>
                  <View style={s.dot} />
                  <Text style={s.badge}>
                    {busy ? 'PROCESSANDO' : auto ? 'AUTÔNOMO ATIVO' : 'PRONTO'}
                  </Text>
                </View>
              </View>
              {!!status && (
                <Pressable onPress={() => navegar(2)}>
                  <Text style={[s.small, { textAlign: 'center', color: C.cyan }]} numberOfLines={3}>
                    {status}
                  </Text>
                </Pressable>
              )}
              <View style={s.row}>
                <Modo
                  titulo="Autônomo"
                  detalhe="Organiza e executa"
                  icon="auto"
                  color={C.cyan}
                  ativo={auto}
                  onPress={turnOn}
                />
                <Modo
                  titulo="Persistente"
                  detalhe={'Até ' + cfg.versoes + ' versões'}
                  icon="persistent"
                  color={C.violet}
                  ativo={cfg.persistente}
                  onPress={() => {
                    gravar({ persistente: !cfg.persistente });
                    S(
                      cfg.persistente
                        ? 'Revisões desligadas.'
                        : 'Válido para o próximo pedido. Revisões podem usar créditos.',
                    );
                  }}
                />
              </View>
              <View style={s.row}>
                <Botao
                  simple
                  icon="sun"
                  texto="Meu dia"
                  color={C.cyan}
                  style={s.full}
                  disabled={busy}
                  onPress={() => executar('Meu dia')}
                />
                <Botao
                  simple
                  icon="plus"
                  texto="Nova missão"
                  color={C.cyan}
                  onPress={() => navegar(2)}
                  style={s.full}
                />
              </View>
              {input}
            </>
          )}
          {tab === 1 && (
            <>
              <View style={s.entre}>
                <Text style={s.title}>Conversa</Text>
                <Botao
                  icon="trash"
                  hint="Limpar conversa"
                  simple
                  disabled={busy}
                  onPress={() =>
                    excluir('Limpar a conversa?', () => {
                      H([]);
                      P(null);
                      pausarVoz();
                      S('');
                    })
                  }
                />
              </View>
              {!chat.length && (
                <View style={s.card}>
                  <Text style={s.sub}>Teste sem configurar uma API</Text>
                  <Text style={s.body}>
                    Pergunte as horas, faça uma conta simples ou peça um resumo do dia.
                  </Text>
                  <Botao texto="Meu dia" icon="sun" onPress={() => executar('Meu dia')} />
                </View>
              )}
              {chat.map((x, i) => (
                <View key={i} style={[s.card, x.pergunta && s.user]}>
                  {x.pergunta ? (
                    <Text style={s.answer}>{grau(x.texto) ? 'Pedido privado' : x.texto}</Text>
                  ) : (
                    <>
                      {!!x.falha && !!x.modelo && <Text style={s.alerta}>{x.etapa}</Text>}
                      {resposta(x, 'c' + i)}
                    </>
                  )}
                </View>
              ))}
              {!!status && <Text style={s.small}>{status}</Text>}
            </>
          )}
          {tab === 2 && (
            <>
              <Text style={s.title}>Missões</Text>
              <Text style={s.body}>
                O autônomo prioriza e produz até cinco entregas com o app aberto. Só entram os pedidos
                desta fila. O uso de APIs pode gerar custos.
              </Text>
              <View style={s.card}>
                <Campo
                  value={novo}
                  multiline
                  onChangeText={N}
                  maxLength={12000}
                  placeholder="Ex. Crie um plano de estudos de física"
                  style={{ minHeight: 74 }}
                />
                <View style={s.entre}>
                  <Text style={s.small}>Prioridade e prazo</Text>
                </View>
                <View style={s.wrap}>
                  {[
                    [0, 'Sem prazo'],
                    [60, '1 hora'],
                    [240, '4 horas'],
                    [1440, '24 horas'],
                  ].map(([min, t]) => (
                    <Botao key={min} texto={t} selected={min === prazo} onPress={() => setPrazo(min)} />
                  ))}
                </View>
                <View style={s.entre}>
                  <Botao
                    icon={urg ? 'check' : 'up'}
                    texto="Urgente"
                    selected={urg}
                    onPress={() => U(!urg)}
                  />
                  <Botao
                    primary
                    texto="Adicionar"
                    icon="plus"
                    disabled={!novo.trim()}
                    onPress={() => incluir(novo)}
                  />
                </View>
              </View>
              <Botao
                texto={auto || busy ? 'Pausar execução' : 'Modo autônomo'}
                icon={auto || busy ? 'pause' : 'auto'}
                color={C.cyan}
                onPress={turnOn}
              />
              {!!status && <Text style={s.alerta}>{status}</Text>}
              {!!cfg.plano && (
                <View style={s.card}>
                  <Text style={s.kicker}>FOCO SUGERIDO • 25 MIN</Text>
                  <Text style={s.body}>{resumo(cfg.plano)}</Text>
                  <Text style={s.small}>
                    {cfg.plano.agendaOK
                      ? 'Intervalos ajustados à agenda.'
                      : cfg.agenda
                        ? 'Agenda indisponível. Horários sem verificar conflitos.'
                        : 'Agenda desligada. Horários sem verificar conflitos.'}
                  </Text>
                  {cfg.plano.blocos.map((b, i) => {
                    const m = cfg.itens.find((x) => x.id === b.id);
                    return m ? (
                      <Text key={b.id} style={s.body} numberOfLines={1}>
                        {horario(b.inicio)} {grau(m.pedido) ? 'Privada' : m.pedido}
                      </Text>
                    ) : null;
                  })}
                </View>
              )}
              <Campo value={busca} onChangeText={setBusca} placeholder="Pesquisar missões e entregas" />
              {!buscar(cfg.itens, busca).length && (
                <Text style={s.small}>
                  {busca ? 'Nenhuma missão encontrada.' : 'A fila está vazia.'}
                </Text>
              )}
              {buscar(cfg.itens, busca).map((m) => (
                <View key={m.id} style={s.card}>
                  <Pressable
                    style={{ gap: 7 }}
                    onPress={() => {
                      P(null);
                      V(ver === m.id ? null : m.id);
                      pausarVoz();
                    }}
                  >
                    <Text style={s.kicker}>
                      {m.urgente ? '↑ URGENTE   /   ' : ''}
                      {m.status.toUpperCase()}
                    </Text>
                    <Text style={s.sub} numberOfLines={ver === m.id ? undefined : 2}>
                      {grau(m.pedido) ? 'Missão privada' : m.pedido}
                    </Text>
                    {!!m.prazo && (
                      <Text style={m.status !== 'pronta' && m.prazo < Date.now() ? s.alerta : s.small}>
                        {m.status !== 'pronta' && m.prazo < Date.now() ? 'Atrasada • ' : 'Prazo • '}
                        {new Date(m.prazo).toLocaleString('pt-BR')}
                      </Text>
                    )}
                    <Text style={s.small}>{m.etapa}</Text>
                  </Pressable>
                  {ver === m.id && !!m.texto && resposta({ ...m, privada: !!grau(m.pedido) }, m.id)}
                  {ver === m.id && !!m.historico?.length && (
                    <>
                      <Botao
                        texto={
                          comparar === m.id
                            ? 'Fechar versões'
                            : 'Comparar versões (' + m.historico.length + ')'
                        }
                        color={C.violet}
                        onPress={() => {
                          P(null);
                          pausarVoz();
                          setComparar(comparar === m.id ? null : m.id);
                        }}
                      />
                      {comparar === m.id &&
                        m.historico.map((v, i) => {
                          const chave = 'v' + m.id + '-' + i;
                          const privado = !!grau(m.pedido + ' ' + v.texto + ' ' + v.ajuste);
                          return (
                            <View key={chave} style={s.card}>
                              <Text style={s.kicker}>
                                VERSÃO {i + 1} • {v.nota}/40
                              </Text>
                              {privado && priv !== chave ? (
                                <Botao
                                  icon="lock"
                                  texto="Versão privada"
                                  onPress={() => revelar(chave)}
                                />
                              ) : (
                                <>
                                  <Text style={s.body}>{v.modelo}</Text>
                                  <Text style={s.answer}>{v.texto}</Text>
                                  {!!v.ajuste && (
                                    <Text style={s.small}>Sugestão da revisão • {v.ajuste}</Text>
                                  )}
                                  <Botao
                                    disabled={busy || auto || v.texto === m.texto}
                                    texto={
                                      v.texto === m.texto ? 'Versão atual' : 'Restaurar esta versão'
                                    }
                                    onPress={() => {
                                      pausarVoz();
                                      P(null);
                                      editar(m.id, restaurar(m, i));
                                      setComparar(null);
                                    }}
                                  />
                                </>
                              )}
                            </View>
                          );
                        })}
                    </>
                  )}
                  <View style={s.row}>
                    {!!m.texto && (
                      <Botao
                        texto={ver === m.id ? 'Fechar' : 'Ver entrega'}
                        simple
                        color={C.cyan}
                        onPress={() => {
                          V(ver === m.id ? null : m.id);
                          P(null);
                          pausarVoz();
                        }}
                      />
                    )}
                    {(m.status !== 'pronta' || cfg.persistente) && (
                      <Botao
                        simple
                        icon="play"
                        texto={
                          m.status === 'pronta'
                            ? 'Revisar'
                            : m.status === 'pausa'
                              ? 'Retomar'
                              : 'Iniciar'
                        }
                        disabled={busy || auto}
                        onPress={() => rodar(m)}
                      />
                    )}
                    <View style={s.full} />
                    <Botao
                      icon="trash"
                      hint="Excluir missão"
                      simple
                      color={C.red}
                      disabled={busy || auto}
                      onPress={() =>
                        excluir('Excluir missão?', () => {
                          gravar({ itens: cfg.itens.filter((x) => x.id !== m.id), plano: null });
                          P(null);
                          pausarVoz();
                        })
                      }
                    />
                  </View>
                </View>
              ))}
              {!!eventos.length && (
                <View style={s.card}>
                  <Text style={s.kicker}>ATIVIDADE DESTA SESSÃO</Text>
                  {eventos.map((m, i) => (
                    <Text style={s.small} key={i}>
                      {m}
                    </Text>
                  ))}
                </View>
              )}
            </>
          )}
          {tab === 3 && <Modelos cfg={cfg} gravar={gravar} busy={busy || auto} />}
        </ScrollView>
        {tab === 1 && <View style={{ paddingHorizontal: 18, paddingBottom: 10 }}>{input}</View>}
        <View style={s.nav}>
          {['Início', 'Conversa', 'Missões', 'Modelos'].map((t, i) => (
            <Pressable
              key={t}
              accessibilityRole="tab"
              accessibilityState={{ selected: tab === i }}
              onPress={() => navegar(i)}
              style={[s.centro, s.full, { paddingVertical: 12 }]}
            >
              <I name={['home', 'chat', 'list', 'settings'][i]} color={tab === i ? C.cyan : C.muted} />
              <Text style={[s.small, { color: tab === i ? C.cyan : C.muted, fontWeight: '600' }]}>
                {t}
              </Text>
            </Pressable>
          ))}
        </View>
      </SafeAreaView>
      {oculto && (
        <View style={[StyleSheet.absoluteFill, s.splash]}>
          <Brand />
        </View>
      )}
    </KeyboardAvoidingView>
  );
}
export default function App() {
  return (
    <SafeAreaProvider style={{ backgroundColor: C.bg }}>
      <StatusBar style="light" />
      <Painel />
    </SafeAreaProvider>
  );
}
const s = StyleSheet.create({
  full: { flex: 1 },
  safe: { flex: 1, width: '100%', maxWidth: 600, alignSelf: 'center' },
  splash: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 18,
    backgroundColor: C.bg,
    padding: 22,
  },
  main: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 16, flexGrow: 1, gap: 13 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  wrap: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  entre: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 5 },
  centro: { alignItems: 'center', gap: 5 },
  title: { fontWeight: '700', fontSize: 28, letterSpacing: -0.9, color: C.ink },
  sub: { fontWeight: '600', fontSize: 16, color: C.ink, lineHeight: 22 },
  body: { fontSize: 14, color: C.muted, lineHeight: 21 },
  answer: { fontSize: 16, color: C.ink, lineHeight: 24 },
  small: { fontSize: 12, color: C.muted, lineHeight: 17 },
  kicker: { fontFamily: mono, color: C.cyan, fontSize: 11, letterSpacing: 1.3, marginTop: 4 },
  alerta: { fontSize: 13, color: '#f5c985', lineHeight: 18 },
  num: { fontFamily: mono, color: C.cyan, fontSize: 19 },
  badge: { fontFamily: mono, fontSize: 11, fontWeight: '600', color: C.mint, letterSpacing: 2.3 },
  dot: { height: 6, width: 6, borderRadius: 4, backgroundColor: C.mint },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: C.stroke,
    backgroundColor: C.surface,
    padding: 14,
    gap: 10,
  },
  user: { backgroundColor: '#10304b', alignSelf: 'flex-end', maxWidth: '90%' },
  modo: { minHeight: 119, borderWidth: 1, borderRadius: 19, padding: 15, gap: 4 },
  modoT: { fontSize: 16, fontWeight: '700', color: C.ink, marginTop: 8 },
  switch: { width: 36, height: 22, borderRadius: 15, padding: 3 },
  thumb: { width: 16, height: 16, borderRadius: 9 },
  btn: {
    minHeight: 42,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: C.stroke,
    borderRadius: 14,
    backgroundColor: C.surface,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 7,
  },
  pill: {
    minHeight: 36,
    borderRadius: 30,
    paddingVertical: 7,
    backgroundColor: '#0c2438',
    borderColor: '#174155',
  },
  simples: { borderWidth: 0, backgroundColor: 'transparent', paddingHorizontal: 6 },
  selecionado: { backgroundColor: '#10384d', borderColor: C.cyan },
  primario: { backgroundColor: C.cyan, borderWidth: 0 },
  btnT: { fontSize: 14, fontWeight: '600' },
  caixa: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 7,
    gap: 4,
    backgroundColor: '#0e1d31',
    borderWidth: 1,
    borderColor: '#25455f',
    borderRadius: 22,
  },
  campo: {
    backgroundColor: '#060f20',
    paddingVertical: 12,
    paddingHorizontal: 13,
    borderRadius: 12,
    borderColor: C.stroke,
    borderWidth: 1,
    color: C.ink,
    fontSize: 16,
  },
  input: {
    flex: 1,
    borderWidth: 0,
    backgroundColor: 'transparent',
    minHeight: 44,
    maxHeight: 125,
    paddingHorizontal: 10,
  },
  enviar: { width: 44, height: 44, borderRadius: 16 },
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: C.stroke,
    backgroundColor: '#091220',
  },
});

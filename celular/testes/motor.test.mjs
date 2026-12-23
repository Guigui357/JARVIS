import test from 'node:test';
import assert from 'node:assert/strict';
import {
  consultar,
  corpo,
  ler,
  validar,
  endpoint,
  produzir,
  pausas,
  local,
  grau,
  planejar,
  avaliar,
  fila,
  listar,
} from '../motor.mjs';
const modelo = (nome) => ({ nome, chave: nome + '-teste', modelo: 'exemplo' });
const rotas = ['OpenAI', 'DeepSeek', 'Claude'].map(modelo);
const cfg = { persistente: true, versoes: 3, rotas };
const msgs = [{ role: 'user', content: 'Faça um resumo.' }];
const resp = (x) =>
  typeof x === 'number'
    ? new Response('{}', { status: x })
    : Response.json({ choices: [{ message: { content: x }, finish_reason: 'stop' }] });
const nota = (n) =>
  JSON.stringify({ correcao: n, cobertura: n, clareza: n, apresentacao: n, ajuste: 'Dê um exemplo.' });
const fluxo = (arr) => async () => resp(arr.shift());
test.beforeEach(() => pausas.clear());
test('troca em 429, separa chaves e respeita a pausa', async () => {
  const logs = [];
  const fetcher = async (url, opt) => {
    logs.push([url, opt.headers.Authorization]);
    return resp(logs.length === 1 ? 429 : 'ok');
  };
  assert.equal((await consultar(rotas, msgs, { fetcher })).modelo, 'DeepSeek / exemplo');
  await consultar(rotas, msgs, { fetcher });
  assert.equal(logs.length, 3);
  assert.deepEqual(logs[1], ['https://api.deepseek.com/v1/chat/completions', 'Bearer DeepSeek-teste']);
  assert.equal(logs[2][1], 'Bearer DeepSeek-teste');
});
test('sem encaminhamento de pedido confidencial', async () => {
  const fluxoDados = [503, 'não usar'];
  await assert.rejects(
    consultar(rotas, [{ role: 'user', content: 'Confidencial' }], { fetcher: fluxo(fluxoDados) }),
    /restrita/,
  );
  assert.equal(fluxoDados.length, 1);
});
test('bloqueio do provedor não aciona outro serviço', async () => {
  const arr = [403, 'nunca'];
  await assert.rejects(consultar(rotas, msgs, { fetcher: fluxo(arr) }), /403/);
  assert.equal(arr.length, 1);
});
test('recusa, truncamento e credenciais', () => {
  assert.throws(() => ler(rotas[0], { choices: [{ finish_reason: 'content_filter' }] }), /recusado/);
  assert.throws(() => ler(rotas[0], { choices: [{ finish_reason: 'length' }] }), /longa/);
  assert.equal(grau('meu código de acesso'), 2);
  assert.equal(grau('meu saldo'), 1);
});
test('Claude usa o formato próprio, OpenAI limita saída', () => {
  const m = [{ role: 'system', content: 'Sistema' }, ...msgs];
  assert.deepEqual(corpo(rotas[2], m).messages, msgs);
  assert.equal(corpo(rotas[2], m).system, 'Sistema');
  assert.equal(corpo(rotas[0], msgs).max_completion_tokens, 2400);
  assert.equal(ler(rotas[2], { stop_reason: 'end_turn', content: [{ type: 'text', text: 'A' }] }), 'A');
});
test('o endereço de uma API conhecida não é substituível', () => {
  assert.equal(endpoint({ ...rotas[0], url: 'https://exemplo.invalid' }), 'https://api.openai.com/v1');
  assert.throws(() => validar({ ...modelo('Ollama'), url: 'http://rede.invalid' }));
  assert.throws(() => validar({ ...modelo('Ollama'), url: 'https://user:secret@example.invalid' }));
});
test('lista IDs da conta sem inventar modelos', async () => {
  const ids = await listar(rotas[0], null, async () =>
    Response.json({ data: [{ id: 'b' }, { id: 'a' }, { id: 'a' }] }),
  );
  assert.deepEqual(ids, ['a', 'b']);
});
test('meta de qualidade encerra cedo', async () => {
  const arr = ['a', nota(6), 'b', nota(10), 'fim'];
  const r = await produzir('artigo', cfg, { fetcher: fluxo(arr) });
  assert.equal(r.nota, 40);
  assert.equal(r.texto, 'b');
  assert.equal(arr.length, 1);
});
test('revisão pior mantém a melhor entrega', async () => {
  const r = await produzir('artigo', cfg, {
    fetcher: fluxo(['a', nota(7), 'b', nota(8), 'c', nota(6)]),
  });
  assert.equal(r.texto, 'b');
  assert.equal(r.nota, 32);
});
test('retomar e detectar estabilidade', async () => {
  const r = await produzir('artigo', cfg, {
    anterior: { texto: 'anterior', nota: 20 },
    fetcher: fluxo([nota(7), 'anterior']),
  });
  assert.equal(r.etapa, 'Versão estabilizada');
  assert.throws(() => avaliar(nota(11)));
});
test('cancelamento não tenta outra rota', async () => {
  const ctl = new AbortController();
  let n = 0;
  await assert.rejects(
    consultar(rotas, msgs, {
      signal: ctl.signal,
      fetcher: async () => {
        n++;
        ctl.abort();
        return resp(429);
      },
    }),
    /Pausado/,
  );
  assert.equal(n, 1);
});
test('limite de tentativas e rascunho preservado', async () => {
  let x;
  await assert.rejects(
    produzir('T', cfg, {
      fetcher: fluxo(['texto']),
      orcamento: { n: 1, ate: Date.now() + 1000 },
      progresso: (v) => (x = v),
    }),
    /Limite/,
  );
  assert.equal(x.texto, 'texto');
});
test('offline, urgência e lacunas do calendário', () => {
  const v = [
    { id: 1, status: 'fila' },
    { id: 2, status: 'fila', urgente: true },
    { id: 3, status: 'pronta' },
  ];
  assert.equal(fila(v)[0].id, 2);
  const p = planejar(v, 0, {
    eventos: [
      [0, 900000],
      [1200000, 2400000],
    ],
  });
  assert.deepEqual(
    p.blocos.map((x) => x.inicio),
    [2400000, 4200000],
  );
  assert.equal(local('6 * 7', v), '42');
  assert.equal(local('1/0', v), 'Operação indefinida.');
  assert.equal(local('abrir terminal', v), null);
});
test('um dia cheio não ganha horários fictícios', () => {
  assert.equal(planejar([], 0, { eventos: [[0, 86400000]] }).livre, null);
});
import {guardarVersao,restaurar,buscar} from '../motor.mjs';
test('prioriza urgência, depois prazo e chegada',()=>{
 const itens=[0,40,10,80].map((prazo,id)=>({id,prazo,status:'fila',urgente:id===3}));
 assert.deepEqual(fila(itens).map(x=>x.id),[3,2,1,0]);
});
test('avalia, restaura e preserva a opção anterior',async()=>{
 let historico=[];
 const v=await produzir('Teste',cfg,{fetcher:fluxo(['rascunho',nota(5),'final',nota(9)]),revisao:v=>historico=guardarVersao(historico,v)});
 assert.equal(v.texto,'final');
 const m=restaurar({...v,historico},0);
 assert.equal(m.texto,'rascunho');assert.equal(restaurar(m,1).texto,'final');
});
test('pesquisa ignora acentos e oculta texto privado',()=>{
 const m={pedido:'física',texto:'cálculo',status:'pronta'};
 assert.equal(buscar([m],'calculo').length,1);
 assert.equal(buscar([{...m,pedido:'confidencial'}],'calculo').length,0);
 assert.equal(local('15% de 240',[]),'36');
});

import * as Secure from 'expo-secure-store';
import { File, Paths } from 'expo-file-system';
import { AESEncryptionKey, AESSealedData, aesEncryptAsync, aesDecryptAsync } from 'expo-crypto';
const chave = 'jarvis.4.chave',
  ponteiro = 'jarvis.4.slot';
const op = { keychainAccessible: Secure.WHEN_UNLOCKED_THIS_DEVICE_ONLY };
const arquivo = (n) => new File(Paths.document, 'jarvis4-' + n + '.bin');
let k,
  slot,
  fila = Promise.resolve();
export async function abrir() {
  const raw = await Secure.getItemAsync(chave);
  slot = await Secure.getItemAsync(ponteiro);
  if (!raw && slot && arquivo(slot).exists) throw Error('Chave ausente');
  if (raw) k = await AESEncryptionKey.import(raw, 'hex');
  else {
    k = await AESEncryptionKey.generate();
    await Secure.setItemAsync(chave, await k.encoded('hex'), op);
  }
  if (!slot || !arquivo(slot).exists) return null;
  const enc = AESSealedData.fromCombined(await arquivo(slot).text());
  const texto = await aesDecryptAsync(enc, k);
  return JSON.parse(new TextDecoder().decode(texto));
}
export function salvar(dados) {
  const conteudo = JSON.stringify(dados);
  const gravar = async () => {
    const n = slot === 'a' ? 'b' : 'a';
    const enc = await aesEncryptAsync(new TextEncoder().encode(conteudo), k);
    const f = arquivo(n);
    f.create({ overwrite: true });
    await f.write(await enc.combined('base64'));
    await Secure.setItemAsync(ponteiro, n, op);
    const anterior = slot;
    slot = n;
    if (anterior && arquivo(anterior).exists) arquivo(anterior).delete();
  };
  fila = fila.then(gravar, gravar);
  return fila;
}

import * as Battery from 'expo-battery';
import Constants from 'expo-constants';
const nativo = Constants.executionEnvironment !== 'storeClient';

export async function autorizarAgenda() {
  if (!nativo) return false;
  try {
    return (await require('expo-calendar').requestCalendarPermissions()).granted;
  } catch {
    return false;
  }
}
export async function ambiente(agenda) {
  const res = { eventos: [], bateria: null, agendaOK: false };
  try {
    const nivel = await Battery.getBatteryLevelAsync();
    if (nivel >= 0) res.bateria = Math.round(nivel * 100);
  } catch {}
  if (agenda && nativo) {
    try {
      const Calendar = require('expo-calendar');
      if (!(await Calendar.getCalendarPermissions()).granted) return res;
      const ids = (await Calendar.getCalendars(Calendar.EntityTypes.EVENT)).map((c) => c.id);
      const agora = new Date();
      const lista = ids.length
        ? await Calendar.listEvents(ids, agora, new Date(agora.getTime() + 86400000))
        : [];
      res.eventos = lista
        .filter((x) => x.status !== 'canceled' && x.status !== 'cancelled' && x.availability !== 'free')
        .map((x) => [new Date(x.startDate).getTime(), new Date(x.endDate).getTime()]);
      res.agendaOK = true;
    } catch {}
  }
  return res;
}

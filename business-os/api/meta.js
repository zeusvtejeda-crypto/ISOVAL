// Métricas de Meta Ads, SOLO LECTURA. No crea, activa ni modifica anuncios: no hay ninguna llamada de escritura.
// Variables: META_ACCESS_TOKEN (permiso ads_read), META_AD_ACCOUNTS = {"isoval":"act_123"}, opcional META_API_VERSION.
// GET → {ready, brands}   ·   GET ?brand=isoval&since=YYYY-MM-DD&until=YYYY-MM-DD → {rows}
import { send, adsOwner } from './_lib.js';

const V = /^v\d+\.\d+$/.test(process.env.META_API_VERSION || '') ? process.env.META_API_VERSION : 'v24.0';
const DAY = /^\d{4}-\d{2}-\d{2}$/;

export function accounts() {
  try {
    const o = JSON.parse(process.env.META_AD_ACCOUNTS || '{}');
    return Object.fromEntries(Object.entries(o).filter(([, v]) => /^act_\d+$/.test(v)));
  } catch { return {}; }
}
const act = (list, names) => {
  for (const n of names) { const a = (list || []).find(x => x.action_type === n); if (a) return Number(a.value) || 0; }
  return 0;
};
export function mapRow(r) {
  return {
    anuncio: r.ad_name || '', desde: r.date_start, hasta: r.date_stop,
    gasto: Number(r.spend) || 0, alcance: Number(r.reach) || 0, impr: Number(r.impressions) || 0, clics: Number(r.inline_link_clicks) || 0,
    conv: act(r.actions, ['onsite_conversion.messaging_conversation_started_7d', 'lead']),
    compras: act(r.actions, ['omni_purchase', 'purchase']), ingresos: act(r.action_values, ['omni_purchase', 'purchase']),
  };
}

export default async function handler(req, res) {
  try {
    if (req.method !== 'GET') return send(res, 405, { error: 'Método no permitido' });
    if (!(await adsOwner(req))) return send(res, 403, { error: 'Tu cuenta no tiene acceso a Ads Factory' });
    const token = process.env.META_ACCESS_TOKEN, acc = accounts(), { brand, since, until } = req.query;
    if (!brand) return send(res, 200, { ready: !!token && Object.keys(acc).length > 0, brands: token ? Object.keys(acc) : [] });
    if (!token || !Object.hasOwn(acc, brand)) return send(res, 503, { error: 'Meta no está configurado para esta marca' });
    if (!DAY.test(since) || !DAY.test(until) || since > until) return send(res, 400, { error: 'Fechas no válidas' });
    const rows = [];
    let after = '';
    for (let page = 0; page < 20; page++) {
      const q = new URLSearchParams({
        level: 'ad', limit: '200', time_range: JSON.stringify({ since, until }),
        fields: 'ad_name,spend,reach,impressions,inline_link_clicks,actions,action_values,date_start,date_stop',
      });
      if (after) q.set('after', after);
      const r = await fetch(`https://graph.facebook.com/${V}/${acc[brand]}/insights?${q}`, { headers: { Authorization: `Bearer ${token}` } });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) {
        console.error('meta', r.status, j?.error?.code, j?.error?.type);
        return send(res, 502, { error: j?.error?.code === 190 ? 'El token de Meta venció o no es válido' : 'Meta rechazó la consulta (código ' + (j?.error?.code || r.status) + ')' });
      }
      rows.push(...(j.data || []).map(mapRow));
      after = j.paging?.next ? j.paging?.cursors?.after : '';
      if (!after) return send(res, 200, { rows });
    }
    return send(res, 200, { rows, truncated: true });
  } catch (e) {
    console.error('meta', e?.message);
    return send(res, e.status || 500, { error: 'Error del servidor' });
  }
}

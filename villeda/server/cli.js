#!/usr/bin/env node
'use strict';
// Uso:
//   node server/cli.js owner <correo> <contraseña> [nombre]
//   node server/cli.js usuario <correo> <contraseña> <colaborador|limitado> <villeda,isoval> [finanzas]
//   node server/cli.js acceso <correo> <client_id>      (limitado: expediente permitido)
//   node server/cli.js demo                             (datos FICTICIOS; solo en una base nueva o de pruebas)
const { open } = require('./db');
const A = require('./auth');
const path = require('node:path');
const { addDays, localDay, toC } = require('./util');
const D = require('./domain');

const file = process.env.VILLEDA_DB || path.join(__dirname, '..', 'data', 'villeda.db');

function seedDemo(db) {
  if (db.get('SELECT 1 x FROM clients LIMIT 1')) throw new Error('La base ya tiene clientes; no se siembran datos de demostración.');
  const owner = db.get("SELECT * FROM users WHERE rol='owner'"); if (!owner) throw new Error('Crea primero el dueño (comando owner).');
  const u = A.hydrate(owner); const hoy = localDay();
  const cli = (empresa, nombre, contacto, tel, origen) => Number(db.run('INSERT INTO clients(empresa,nombre,contacto,telefono,origen,created_by) VALUES(?,?,?,?,?,?)', empresa, nombre, contacto, tel, origen, u.id).lastInsertRowid);
  const opp = (empresa, tipo, cid, titulo, etapa, extra = {}) => { const idx = D.ETAPAS[tipo].indexOf(etapa);
    return Number(db.run('INSERT INTO opps(empresa,client_id,tipo,titulo,etapa,etapa_max,origen,servicio,responsable_id,proxima_accion,proxima_fecha) VALUES(?,?,?,?,?,?,?,?,?,?,?)', empresa, cid, tipo, titulo, etapa, idx, extra.origen ?? null, extra.servicio ?? null, u.id, extra.accion ?? null, extra.fecha ?? null).lastInsertRowid); };
  const c1 = cli('villeda', 'Café Aurora (demo)', 'Marisol Peña', '311 000 0001', 'Instagram'); opp('villeda', 'venta', c1, 'Branding y 4 carruseles', 'seguimiento', { origen: 'Instagram', servicio: 'Contenido', accion: 'Enviar propuesta', fecha: addDays(hoy, -1) });
  const c2 = cli('villeda', 'Dental Nayar (demo)', 'Dr. Iván Ruiz', '311 000 0002', null); opp('villeda', 'venta', c2, 'Landing + campaña', 'prospecto', { servicio: 'Web' });
  const c3 = cli('isoval', 'Familia Ochoa (demo)', 'Luis Ochoa', '311 000 0003', 'Referido'); opp('isoval', 'reparacion', c3, 'Filtración en azotea', 'evaluacion', { origen: 'Referido', accion: 'Agendar visita', fecha: hoy });
  const c4 = cli('isoval', 'Casa Lomas (demo)', 'Ana Beltrán', '311 000 0004', 'WhatsApp'); opp('isoval', 'arquitectura', c4, 'Casa habitación 160 m²', 'levantamiento', { origen: 'WhatsApp', accion: 'Levantamiento en sitio', fecha: addDays(hoy, 2) });
  db.run("INSERT INTO tasks(empresa,titulo,categoria,fecha,prioridad,owner_user_id) VALUES('personal','Entrega parcial Tec','tec',?,1,?)", addDays(hoy, 1), u.id);
  db.run("INSERT INTO tasks(empresa,titulo,categoria,fecha,owner_user_id) VALUES('personal','Gimnasio: pierna','gimnasio',?,?)", hoy, u.id);
  return { clientes: 4 };
}

if (require.main === module) {
  const [cmd, ...a] = process.argv.slice(2); const db = open(file);
  try {
    if (cmd === 'owner') { A.createUser(db, { email: a[0], password: a[1], nombre: a[2] || 'Zeus Villegas', rol: 'owner' }); console.log('Dueño creado:', a[0]); }
    else if (cmd === 'usuario') { A.createUser(db, { email: a[0], password: a[1], nombre: a[0].split('@')[0], rol: a[2], empresas: (a[3] || '').split(',').filter(Boolean), permisos: a[4] === 'finanzas' ? ['finanzas'] : [] }); console.log('Usuario creado:', a[0]); }
    else if (cmd === 'acceso') { const u = db.get('SELECT id FROM users WHERE email=?', a[0]); db.run('INSERT OR IGNORE INTO client_access(user_id,client_id) VALUES(?,?)', u.id, +a[1]); console.log('Acceso otorgado'); }
    else if (cmd === 'demo') { console.log(seedDemo(db)); }
    else console.log(require('node:fs').readFileSync(__filename, 'utf8').split('\n').slice(2, 7).join('\n'));
  } catch (e) { console.error('Error:', e.message); process.exit(1); }
}
module.exports = { seedDemo };

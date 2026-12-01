'use strict';
const { DatabaseSync } = require('node:sqlite');
const path = require('node:path');
const fs = require('node:fs');

const SCHEMA = `
CREATE TABLE users(
  id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL, nombre TEXT NOT NULL, pass_hash TEXT NOT NULL,
  rol TEXT NOT NULL CHECK(rol IN('owner','colaborador','limitado')),
  empresas TEXT NOT NULL DEFAULT '[]', permisos TEXT NOT NULL DEFAULT '[]',
  feed_token TEXT, activo INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')));
CREATE TABLE sessions(token TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id), expires_at TEXT NOT NULL);
CREATE TABLE clients(
  id INTEGER PRIMARY KEY, empresa TEXT NOT NULL CHECK(empresa IN('villeda','isoval','personal','otro')),
  nombre TEXT NOT NULL, contacto TEXT, telefono TEXT, email TEXT, direccion TEXT, origen TEXT, notas TEXT,
  created_by INTEGER, created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')));
CREATE INDEX ix_clients_emp ON clients(empresa, nombre);
CREATE TABLE client_access(user_id INTEGER NOT NULL, client_id INTEGER NOT NULL, PRIMARY KEY(user_id, client_id));
CREATE TABLE campaigns(
  id INTEGER PRIMARY KEY, empresa TEXT NOT NULL, client_id INTEGER, nombre TEXT NOT NULL,
  inversion_c INTEGER NOT NULL DEFAULT 0, consultas_reportadas INTEGER, inicio TEXT, fin TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')));
CREATE TABLE opps(
  id INTEGER PRIMARY KEY, empresa TEXT NOT NULL, client_id INTEGER NOT NULL REFERENCES clients(id),
  tipo TEXT NOT NULL CHECK(tipo IN('venta','reparacion','arquitectura')),
  titulo TEXT NOT NULL, etapa TEXT NOT NULL, origen TEXT, necesidad TEXT, servicio TEXT,
  responsable_id INTEGER, proxima_accion TEXT, proxima_fecha TEXT, campana_id INTEGER,
  etapa_max INTEGER NOT NULL DEFAULT 0, valor_estimado_c INTEGER, ubicacion TEXT, lat REAL, lng REAL, motivo_perdida TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')), closed_at TEXT);
CREATE INDEX ix_opps_emp_etapa ON opps(empresa, etapa);
CREATE INDEX ix_opps_client ON opps(client_id);
CREATE INDEX ix_opps_fecha ON opps(proxima_fecha);
CREATE TABLE activities(
  id INTEGER PRIMARY KEY, opp_id INTEGER, client_id INTEGER NOT NULL, empresa TEXT NOT NULL,
  tipo TEXT NOT NULL, texto TEXT NOT NULL, estado TEXT NOT NULL DEFAULT 'guardado', canal TEXT,
  fecha_proxima TEXT, enviado_at TEXT, created_by INTEGER,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')));
CREATE INDEX ix_act_opp ON activities(opp_id, created_at);
CREATE INDEX ix_act_client ON activities(client_id);
CREATE TABLE proposals(
  id INTEGER PRIMARY KEY, empresa TEXT NOT NULL, opp_id INTEGER NOT NULL REFERENCES opps(id), client_id INTEGER NOT NULL,
  grupo INTEGER NOT NULL, version INTEGER NOT NULL DEFAULT 1,
  estado TEXT NOT NULL DEFAULT 'borrador' CHECK(estado IN('borrador','enviada','aceptada','rechazada','reemplazada')),
  titulo TEXT NOT NULL, alcance TEXT, anticipo_pct REAL NOT NULL DEFAULT 50, revisiones INTEGER NOT NULL DEFAULT 2,
  vigencia TEXT, total_c INTEGER NOT NULL DEFAULT 0, enviada_at TEXT, accepted_at TEXT, accepted_by INTEGER, snapshot TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')), UNIQUE(grupo, version));
CREATE INDEX ix_prop_opp ON proposals(opp_id);
CREATE INDEX ix_prop_vig ON proposals(estado, vigencia);
CREATE TABLE proposal_items(
  id INTEGER PRIMARY KEY, proposal_id INTEGER NOT NULL REFERENCES proposals(id) ON DELETE CASCADE,
  categoria TEXT NOT NULL DEFAULT 'servicio', descripcion TEXT NOT NULL, cantidad REAL NOT NULL DEFAULT 1,
  precio_c INTEGER NOT NULL DEFAULT 0, entregable INTEGER NOT NULL DEFAULT 0, etapa TEXT, pos INTEGER NOT NULL DEFAULT 0);
CREATE INDEX ix_items_prop ON proposal_items(proposal_id);
CREATE TABLE projects(
  id INTEGER PRIMARY KEY, empresa TEXT NOT NULL, client_id INTEGER NOT NULL, opp_id INTEGER NOT NULL,
  proposal_id INTEGER NOT NULL UNIQUE REFERENCES proposals(id), nombre TEXT NOT NULL, tipo TEXT NOT NULL,
  estado TEXT NOT NULL DEFAULT 'activo', preview_url TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')));
CREATE INDEX ix_proj_client ON projects(client_id);
CREATE TABLE deliverables(
  id INTEGER PRIMARY KEY, project_id INTEGER NOT NULL REFERENCES projects(id), item_id INTEGER NOT NULL, n INTEGER NOT NULL,
  titulo TEXT NOT NULL, estado TEXT NOT NULL DEFAULT 'pendiente', fecha_entrega TEXT, entregado_at TEXT,
  UNIQUE(project_id, item_id, n));
CREATE INDEX ix_deliv_fecha ON deliverables(fecha_entrega, estado);
CREATE TABLE change_orders(
  id INTEGER PRIMARY KEY, project_id INTEGER NOT NULL REFERENCES projects(id), descripcion TEXT NOT NULL,
  importe_c INTEGER NOT NULL, fecha TEXT NOT NULL, estado TEXT NOT NULL DEFAULT 'pendiente' CHECK(estado IN('pendiente','aprobado','rechazado')),
  resuelto_at TEXT, created_by INTEGER);
CREATE TABLE movements(
  id INTEGER PRIMARY KEY, empresa TEXT NOT NULL CHECK(empresa IN('villeda','isoval','personal')),
  tipo TEXT NOT NULL CHECK(tipo IN('ingreso','gasto')), categoria TEXT NOT NULL, concepto TEXT, monto_c INTEGER NOT NULL CHECK(monto_c>0),
  fecha TEXT NOT NULL, client_id INTEGER, project_id INTEGER, owner_user_id INTEGER, metodo TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')));
CREATE INDEX ix_mov_proj ON movements(project_id);
CREATE INDEX ix_mov_emp ON movements(empresa, fecha);
CREATE TABLE appointments(
  id INTEGER PRIMARY KEY, empresa TEXT NOT NULL, client_id INTEGER, opp_id INTEGER, project_id INTEGER,
  titulo TEXT NOT NULL, tipo TEXT NOT NULL DEFAULT 'visita', inicio TEXT NOT NULL, fin TEXT NOT NULL, tz TEXT NOT NULL DEFAULT 'America/Mazatlan',
  ubicacion TEXT, estado TEXT NOT NULL DEFAULT 'programada', notas TEXT, owner_user_id INTEGER,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')), updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')));
CREATE INDEX ix_cita_inicio ON appointments(inicio);
CREATE INDEX ix_cita_opp ON appointments(opp_id);
CREATE TABLE tasks(
  id INTEGER PRIMARY KEY, empresa TEXT NOT NULL, titulo TEXT NOT NULL,
  categoria TEXT NOT NULL DEFAULT 'cliente' CHECK(categoria IN('cliente','tec','personal','gimnasio')),
  fecha TEXT, hora TEXT, prioridad INTEGER NOT NULL DEFAULT 0, hecha INTEGER NOT NULL DEFAULT 0,
  ref_tipo TEXT, ref_id INTEGER, client_id INTEGER, owner_user_id INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')));
CREATE INDEX ix_tasks_fecha ON tasks(owner_user_id, hecha, fecha);
CREATE TABLE attachments(
  id INTEGER PRIMARY KEY, entity TEXT NOT NULL, entity_id INTEGER NOT NULL, nombre TEXT, mime TEXT NOT NULL, file TEXT NOT NULL, size INTEGER NOT NULL,
  client_id INTEGER, created_by INTEGER, created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')));
CREATE INDEX ix_att_entity ON attachments(entity, entity_id);
CREATE TABLE brands(
  id INTEGER PRIMARY KEY, client_id INTEGER NOT NULL UNIQUE, nombre TEXT NOT NULL, voz TEXT, logo_att INTEGER, aprobado INTEGER NOT NULL DEFAULT 0, notas TEXT);
CREATE TABLE outputs(
  id INTEGER PRIMARY KEY, tipo TEXT NOT NULL, empresa TEXT NOT NULL, client_id INTEGER, opp_id INTEGER, project_id INTEGER,
  titulo TEXT NOT NULL, contenido TEXT NOT NULL, estado TEXT NOT NULL DEFAULT 'borrador', provider TEXT NOT NULL DEFAULT 'local', created_by INTEGER,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')));
CREATE INDEX ix_out_ctx ON outputs(tipo, client_id, project_id);
CREATE TABLE idem(key TEXT NOT NULL, user_id INTEGER NOT NULL, status INTEGER NOT NULL, response TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')), PRIMARY KEY(key,user_id));
`;

const EXTRA_INDEXES = [
  // Se pueden quitar para medir: ver test/bench.js
];

function open(file) {
  if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec('PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000; PRAGMA synchronous=NORMAL;');
  const v = db.prepare('PRAGMA user_version').get().user_version;
  if (v < 1) { db.exec('BEGIN'); try { db.exec(SCHEMA); db.exec('PRAGMA user_version=1'); db.exec('COMMIT'); } catch (e) { db.exec('ROLLBACK'); throw e; } }
  const api = {
    raw: db,
    all: (sql, ...p) => db.prepare(sql).all(...p),
    get: (sql, ...p) => db.prepare(sql).get(...p),
    run: (sql, ...p) => db.prepare(sql).run(...p),
    tx(fn) {
      if (api._inTx) return fn();
      db.exec('BEGIN IMMEDIATE'); api._inTx = true;
      try { const r = fn(); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; } finally { api._inTx = false; }
    },
  };
  return api;
}
module.exports = { open, EXTRA_INDEXES };

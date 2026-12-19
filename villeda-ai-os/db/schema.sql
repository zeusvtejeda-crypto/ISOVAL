-- VILLEDA AI OS · PostgreSQL. Una sola base, aislamiento por empresa (empresa_id) y finanzas personales separadas.
CREATE TABLE IF NOT EXISTS empresa(id text PRIMARY KEY, nombre text NOT NULL, tipo text NOT NULL DEFAULT 'negocio' CHECK (tipo IN ('negocio','personal','escuela')));
INSERT INTO empresa(id,nombre,tipo) VALUES
 ('villeda','VILLEDA Inc.','negocio'),('isoval','ISOVAL Arquitectura y Construcción','negocio'),('reserva_agave','Reserva Agave','negocio'),
 ('cacao_en_caja','Cacao en Caja','negocio'),('brite_choice_dental','Brite Choice Dental','negocio'),('escuela_folklorica','Escuela Folklórica Tepic','negocio'),
 ('laris_bakehouse','Laris Bakehouse','negocio'),('asi_es_jalisco','Así Es Jalisco','negocio'),('clientes','Nuevos clientes','negocio'),
 ('personal','Finanzas personales','personal'),('universidad','Actividades universitarias','escuela') ON CONFLICT DO NOTHING;

CREATE TABLE IF NOT EXISTS cuenta(id serial PRIMARY KEY, empresa_id text REFERENCES empresa, nombre text NOT NULL, banco text, compartida boolean DEFAULT false);
CREATE TABLE IF NOT EXISTS movimiento(
  id bigserial PRIMARY KEY, empresa_id text NOT NULL REFERENCES empresa, cuenta_id int REFERENCES cuenta,
  fecha date NOT NULL DEFAULT current_date, tipo text NOT NULL CHECK (tipo IN ('venta','gasto','aportacion','reembolso','transferencia_propia','anticipo','cobro','pago')),
  importe numeric(12,2) NOT NULL CHECK (importe > 0), concepto text, contraparte text, socio text,
  es_ingreso_real boolean GENERATED ALWAYS AS (tipo IN ('venta','cobro','anticipo')) STORED,   -- transferencia_propia nunca cuenta como ingreso
  comprobante text, huella text,                       -- huella = hash(empresa|fecha|importe|concepto) para detectar duplicados
  creado_por text DEFAULT 'asistente', job_id text, creado timestamptz DEFAULT now());
CREATE UNIQUE INDEX IF NOT EXISTS movimiento_huella ON movimiento(huella) WHERE huella IS NOT NULL;
CREATE TABLE IF NOT EXISTS producto(id serial PRIMARY KEY, empresa_id text REFERENCES empresa, sku text, nombre text NOT NULL, unidad text DEFAULT 'pza', costo numeric(12,2), precio numeric(12,2), existencia numeric(12,2) DEFAULT 0, minimo numeric(12,2) DEFAULT 0);
CREATE TABLE IF NOT EXISTS consignacion(id serial PRIMARY KEY, empresa_id text REFERENCES empresa, cliente text, producto_id int REFERENCES producto, cantidad numeric, fecha date DEFAULT current_date, liquidada boolean DEFAULT false);
CREATE TABLE IF NOT EXISTS cliente(id serial PRIMARY KEY, empresa_id text REFERENCES empresa, nombre text NOT NULL, telefono text, correo text, notas text);
CREATE TABLE IF NOT EXISTS prospecto(id serial PRIMARY KEY, empresa_id text DEFAULT 'villeda', nombre text, ciudad text, fuente_url text NOT NULL, diagnostico text, estado text DEFAULT 'nuevo', creado date DEFAULT current_date);  -- solo datos públicos con fuente
CREATE TABLE IF NOT EXISTS bitacora(id bigserial PRIMARY KEY, ts timestamptz DEFAULT now(), actor text, accion text, detalle jsonb);

-- Cacao en Caja: socios 50/50 (Zeus, Rafa)
CREATE OR REPLACE VIEW cacao_resumen AS
 SELECT sum(importe) FILTER (WHERE tipo IN ('venta','cobro','anticipo')) AS ingresos,
        sum(importe) FILTER (WHERE tipo='gasto') AS gastos,
        sum(importe) FILTER (WHERE tipo IN ('venta','cobro','anticipo')) - coalesce(sum(importe) FILTER (WHERE tipo='gasto'),0) AS utilidad,
        (sum(importe) FILTER (WHERE tipo IN ('venta','cobro','anticipo')) - coalesce(sum(importe) FILTER (WHERE tipo='gasto'),0))/2 AS por_socio
 FROM movimiento WHERE empresa_id='cacao_en_caja';

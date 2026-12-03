/* VILLEDA Business OS — configuración por rubro.
   Para entregar a un cliente: copia un preset, cambia nombre, color, catálogo y términos.
   Nada de esto es información real de un negocio: son datos de demostración. */
window.VOS_PRESETS = {
  barberia: {
    rubro: 'Barbería', nombre: 'Barbería Demo', color: '#B8862F', meta: 60000,
    t: { agenda: 'Citas', unidad: 'cita', cliente: 'cliente', clientes: 'Clientes', staff: 'Barbero' },
    staff: ['Luis', 'Toño', 'Kevin'],
    horario: [10, 20],
    cat: [
      ['Corte clásico', 180, 'servicio', 40], ['Corte + barba', 280, 'servicio', 60], ['Arreglo de barba', 140, 'servicio', 30],
      ['Corte niño', 150, 'servicio', 30], ['Afeitado con toalla caliente', 200, 'servicio', 40], ['Diseño / fade', 220, 'servicio', 45],
      ['Cera para cabello', 180, 'producto'], ['Aceite para barba', 220, 'producto'], ['Shampoo', 190, 'producto']
    ],
    gastos: ['Insumos', 'Renta', 'Comisiones', 'Servicios (luz, agua, internet)', 'Publicidad', 'Mantenimiento', 'Otros']
  },
  pilates: {
    rubro: 'Estudio de Pilates', nombre: 'Pilates Studio Demo', color: '#7C8F6E', meta: 90000,
    t: { agenda: 'Clases', unidad: 'clase', cliente: 'alumna', clientes: 'Alumnas', staff: 'Instructora' },
    staff: ['Coach Ana', 'Coach Pau'],
    horario: [7, 21],
    cat: [
      ['Clase suelta Reformer', 250, 'servicio', 50], ['Paquete 8 clases', 1600, 'servicio', 50], ['Paquete 12 clases', 2200, 'servicio', 50],
      ['Mensualidad ilimitada', 2800, 'servicio', 50], ['Clase privada', 550, 'servicio', 50], ['Clase muestra', 120, 'servicio', 50],
      ['Calcetas antiderrapantes', 180, 'producto'], ['Botella', 250, 'producto']
    ],
    gastos: ['Renta', 'Nómina instructoras', 'Mantenimiento de equipos', 'Servicios (luz, agua, internet)', 'Publicidad', 'Limpieza', 'Otros']
  },
  clinica: {
    rubro: 'Clínica dental', nombre: 'Clínica Dental Demo', color: '#2B7BC9', meta: 150000,
    t: { agenda: 'Citas', unidad: 'cita', cliente: 'paciente', clientes: 'Pacientes', staff: 'Doctor(a)' },
    staff: ['Dra. Ruiz', 'Dr. Salas'],
    horario: [9, 19],
    cat: [
      ['Consulta y valoración', 400, 'servicio', 30], ['Limpieza dental', 800, 'servicio', 45], ['Resina', 900, 'servicio', 60],
      ['Blanqueamiento', 3500, 'servicio', 90], ['Extracción simple', 1200, 'servicio', 45], ['Endodoncia', 4500, 'servicio', 90],
      ['Ajuste de ortodoncia', 600, 'servicio', 30], ['Kit de higiene', 250, 'producto']
    ],
    gastos: ['Material dental', 'Laboratorio', 'Renta', 'Nómina', 'Servicios (luz, agua, internet)', 'Publicidad', 'Otros']
  },
  taller: {
    rubro: 'Taller mecánico', nombre: 'Taller Demo', color: '#D9622B', meta: 180000,
    t: { agenda: 'Órdenes', unidad: 'orden', cliente: 'cliente', clientes: 'Clientes', staff: 'Mecánico' },
    staff: ['Memo', 'Chuy'],
    horario: [8, 18],
    cat: [
      ['Afinación mayor', 2200, 'servicio', 180], ['Cambio de aceite', 850, 'servicio', 45], ['Frenos (balatas)', 1400, 'servicio', 120],
      ['Diagnóstico por escáner', 450, 'servicio', 45], ['Alineación y balanceo', 600, 'servicio', 60], ['Suspensión', 3200, 'servicio', 240],
      ['Aceite sintético 5W-30', 650, 'producto'], ['Filtro de aire', 280, 'producto'], ['Anticongelante', 220, 'producto']
    ],
    gastos: ['Refacciones', 'Renta', 'Nómina', 'Herramienta', 'Servicios (luz, agua, internet)', 'Publicidad', 'Otros']
  },
  restaurante: {
    rubro: 'Restaurante / cafetería', nombre: 'Cocina Demo', color: '#C2410C', meta: 200000,
    t: { agenda: 'Pedidos', unidad: 'pedido', cliente: 'cliente', clientes: 'Clientes', staff: 'Repartidor' },
    staff: ['Mostrador', 'Reparto 1', 'Reparto 2'],
    horario: [9, 22],
    cat: [
      ['Chilaquiles', 145, 'producto'], ['Enchiladas', 155, 'producto'], ['Hamburguesa', 165, 'producto'], ['Ensalada', 135, 'producto'],
      ['Café americano', 45, 'producto'], ['Latte', 65, 'producto'], ['Agua fresca', 40, 'producto'], ['Postre del día', 75, 'producto'],
      ['Envío a domicilio', 35, 'servicio', 30]
    ],
    gastos: ['Insumos de cocina', 'Desechables', 'Renta', 'Nómina', 'Gas', 'Servicios (luz, agua, internet)', 'Publicidad', 'Otros']
  },
  gimnasio: {
    rubro: 'Gimnasio', nombre: 'Gym Demo', color: '#15803D', meta: 120000,
    t: { agenda: 'Sesiones', unidad: 'sesión', cliente: 'socio', clientes: 'Socios', staff: 'Coach' },
    staff: ['Coach Beto', 'Coach Dani'],
    horario: [6, 22],
    cat: [
      ['Mensualidad', 600, 'servicio', 60], ['Visita', 70, 'servicio', 60], ['Trimestre', 1650, 'servicio', 60],
      ['Inscripción', 300, 'servicio', 15], ['Entrenamiento personal', 250, 'servicio', 60], ['Plan nutricional', 500, 'servicio', 45],
      ['Proteína (scoop)', 45, 'producto'], ['Bebida isotónica', 35, 'producto']
    ],
    gastos: ['Renta', 'Nómina', 'Mantenimiento de equipos', 'Servicios (luz, agua, internet)', 'Limpieza', 'Publicidad', 'Otros']
  },
  tienda: {
    rubro: 'Tienda / comercio', nombre: 'Tienda Demo', color: '#7C3AED', meta: 100000,
    t: { agenda: 'Apartados', unidad: 'apartado', cliente: 'cliente', clientes: 'Clientes', staff: 'Vendedor(a)' },
    staff: ['Caja 1', 'Caja 2'],
    horario: [10, 20],
    cat: [
      ['Blusa', 349, 'producto'], ['Pantalón', 499, 'producto'], ['Vestido', 649, 'producto'], ['Playera', 249, 'producto'],
      ['Bolsa', 549, 'producto'], ['Accesorio', 149, 'producto'], ['Tarjeta de regalo', 500, 'producto'], ['Envío local', 60, 'servicio', 30]
    ],
    gastos: ['Mercancía', 'Renta', 'Nómina', 'Empaque', 'Servicios (luz, agua, internet)', 'Publicidad', 'Otros']
  },
  solar: {
    rubro: 'Energía solar', nombre: 'Solar Demo', color: '#E89B0C', meta: 900000, skip: .55,
    t: { agenda: 'Visitas e instalaciones', unidad: 'visita', cliente: 'cliente', clientes: 'Clientes', staff: 'Técnico' },
    staff: ['Cuadrilla 1', 'Cuadrilla 2', 'Asesor'],
    horario: [8, 18],
    cat: [
      ['Visita técnica (se bonifica)', 500, 'servicio', 60], ['Sistema 6 paneles (3.3 kWp)', 62000, 'servicio', 360], ['Sistema 10 paneles (5.5 kWp)', 98000, 'servicio', 480],
      ['Sistema 16 paneles (8.8 kWp)', 152000, 'servicio', 600], ['Mantenimiento y limpieza', 1500, 'servicio', 90], ['Trámite de interconexión CFE', 4500, 'servicio', 60],
      ['Inversor adicional', 18000, 'producto'], ['Panel 550 W', 4200, 'producto'], ['Monitoreo wifi', 2500, 'producto']
    ],
    gastos: ['Equipos (paneles, inversores)', 'Estructura y cableado', 'Nómina', 'Viáticos y gasolina', 'Renta', 'Publicidad', 'Otros']
  },
  legal: {
    rubro: 'Despacho jurídico', nombre: 'Despacho Demo', color: '#1E3A5F', meta: 180000,
    t: { agenda: 'Consultas y audiencias', unidad: 'consulta', cliente: 'cliente', clientes: 'Clientes', staff: 'Abogado(a)' },
    staff: ['Lic. Titular', 'Lic. Asociado'],
    horario: [9, 19],
    cat: [
      ['Consulta inicial', 600, 'servicio', 45], ['Consulta en línea', 500, 'servicio', 40], ['Divorcio (anticipo)', 8000, 'servicio', 60],
      ['Juicio laboral (anticipo)', 10000, 'servicio', 60], ['Contrato de arrendamiento', 2500, 'servicio', 60], ['Sucesión / testamento', 7000, 'servicio', 60],
      ['Audiencia', 3000, 'servicio', 120], ['Copias certificadas', 350, 'producto']
    ],
    gastos: ['Renta', 'Nómina', 'Derechos y trámites', 'Servicios (luz, agua, internet)', 'Publicidad', 'Papelería', 'Otros']
  },
  materiales: {
    rubro: 'Materiales de construcción', nombre: 'Materiales Demo', color: '#B91C1C', meta: 650000,
    t: { agenda: 'Entregas', unidad: 'entrega', cliente: 'cliente', clientes: 'Clientes y obras', staff: 'Chofer' },
    staff: ['Mostrador', 'Camión 1', 'Camión 2'],
    horario: [8, 18],
    cat: [
      ['Cemento 50 kg', 245, 'producto'], ['Varilla 3/8 (pieza)', 165, 'producto'], ['Vigueta 4 m', 520, 'producto'], ['Bovedilla', 28, 'producto'],
      ['Block 15x20x40', 16, 'producto'], ['Mortero 50 kg', 150, 'producto'], ['Malla electrosoldada', 980, 'producto'], ['Flete en Tepic', 450, 'servicio', 90]
    ],
    gastos: ['Mercancía', 'Diésel y fletes', 'Nómina', 'Renta', 'Mantenimiento de camiones', 'Publicidad', 'Otros']
  }
};

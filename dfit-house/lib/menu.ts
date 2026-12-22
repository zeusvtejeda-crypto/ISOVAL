// Datos iniciales tomados del menú anterior (IG @dfit_house, 31-jul). NO son precios aprobados: confirmar con el cliente antes de publicar.
export type Variant = { label: string; price: number };
export type Addon = { label: string; price: number };
export type Item = {
  id: string; cat: string; name: string; desc: string;
  price?: number; variants?: Variant[]; addons?: Addon[]; featured?: boolean; active?: boolean; soldOut?: boolean; from?: boolean; img?: string; alt?: string;
};
export const CAT_IMG: Record<string, { src: string; alt: string } | undefined> = {
  desayunos: { src: "/img/desayuno-huevos.jpg", alt: "Empaque D Fit House con huevos estrellados, arroz y ensalada" },
  platillos: { src: "/img/salmon-mesa.jpg", alt: "Bowl de salmón con arroz y ensalada sobre una mesa de madera" },
  bowls: { src: "/img/bowls-menu.jpg", alt: "Tres bowls D Fit House junto al menú impreso" },
  ensaladas: { src: "/img/res-verduras.jpg", alt: "Platillo de res con verduras y ensalada fresca" },
  bebidas: { src: "/img/frappe-fresa.jpg", alt: "Frappé de fresa con el sello D Fit House" },
};
export const CATEGORIES = [
  { id: "desayunos", name: "Desayunos" },
  { id: "premium", name: "Desayunos premium" },
  { id: "platillos", name: "Platillos House" },
  { id: "bowls", name: "Bowls" },
  { id: "ensaladas", name: "Ensaladas" },
  { id: "bebidas", name: "Frappés" },
] as const;
const prot = (r: number, p: number, s: number, a: number): Variant[] => [
  { label: "Res", price: r }, { label: "Pollo", price: p }, { label: "Salmón", price: s }, { label: "Atún", price: a },
];
export const ITEMS: Item[] = [
  { id: "h-estrellados", cat: "desayunos", name: "Huevos estrellados", price: 80, desc: "Tres huevos fritos con yema tierna, servidos con una ensalada fresca junto con una porción de puré de frijoles." },
  { id: "h-revueltos", cat: "desayunos", name: "Huevos revueltos", price: 85, desc: "Huevos batidos cocinados a fuego lento para lograr una textura suave y esponjosa, servidos con una mezcla de vegetales frescos a la parrilla, una porción de aguacate y porción de frijoles." },
  { id: "h-norteños", cat: "desayunos", name: "Huevos norteños", price: 110, desc: "Dos huevos montados sobre tortilla de maíz y bañados en salsa roja tatemada; se acompañan con frijoles refritos espolvoreados con queso fresco, cilantro y una porción de ensalada." },
  { id: "h-mexicana", cat: "desayunos", name: "Huevos a la mexicana", price: 120, desc: "Revueltos con el clásico picadillo de jitomate, cebolla y chile verde, complementados con abanicos de aguacate maduro y una porción de ensalada." },
  { id: "o-espinacas", cat: "desayunos", name: "Omelette de espinacas", price: 120, desc: "Tortilla de huevo rellena de espinacas al ajillo y queso fundido, servida con una guarnición de verduras a la parrilla, porción de frijoles." },
  { id: "o-ligero", cat: "desayunos", name: "Omelette ligero", price: 135, desc: "4 claras de huevo con champiñones, chile morrón, rodajas de zanahoria, con un mix de vegetales, acompañado con su porción de panela." },
  { id: "o-house", cat: "desayunos", name: "Omelette House", price: 140, desc: "Omelette con pollo 100 gr, queso blanco, tomate, cebolla, pimiento, frijoles y papa." },
  { id: "waffles", cat: "premium", name: "Waffles House", price: 95, featured: true, desc: "Waffles de avena dorados al momento, con un toque de canela y cacao, suaves por dentro y ligeramente crujientes por fuera. Acompañados de un mix de frutas de temporada y un toque natural de dulzura." },
  { id: "chilaquiles", cat: "premium", name: "Chilaquiles rojos o verdes 250 gr", desc: "Tortillas perfectamente doradas. Elige salsa roja o verde. Cubiertos con crema, cebolla y queso. Acompañados de frijoles refritos con queso seco de la sierra y panela fresca.",
    variants: [{ label: "Sencillos", price: 105 }, { label: "Con 2 huevos al gusto", price: 125 }, { label: "Con pollo 100 gr", price: 145 }, { label: "Con arrachera 100 gr", price: 153 }],
    addons: [{ label: "Gratinado", price: 17 }] },
  { id: "chilaquiles-house", cat: "premium", name: "Chilaquiles House", price: 150, desc: "Totopos crujientes bañados en salsa casera, acompañados de jugosa pechuga de pollo y coronados con dos huevos al gusto. Un clásico reconfortante para empezar el día con energía." },
  { id: "yogu-fruit", cat: "premium", name: "Yogu-Fruit", price: 65, desc: "Yogurt griego, fruta de temporada, granola y miel.", addons: [{ label: "Scoop de proteína", price: 35 }] },
  { id: "baguette", cat: "premium", name: "Baguette / Sándwich", price: 95, desc: "Pan integral, aderezos, (proteína al gusto), acompañado de ensalada con vinagreta y aderezo chipotle.", addons: [{ label: "Proteína extra", price: 35 }] },
  { id: "fuel-toast", cat: "premium", name: "Fuel Toast", price: 95, desc: "Rebanada de pan integral tostado, con base de guacamole, salsa mexicana, 1 pza de huevo al gusto." },
  { id: "platillo-house", cat: "platillos", name: "Platillo House", featured: true, variants: prot(130, 125, 155, 145), desc: "Verduras al vapor en su punto, acompañadas de 200 gr de proteína a elegir, 150 g de arroz o pasta y una ensalada fresca. Un plato completo, balanceado y lleno de sabor." },
  { id: "fresh-tuna", img: "/img/atun.jpg", alt: "Fresh Tuna en empaque D Fit House", cat: "platillos", name: "Fresh Tuna", price: 140, desc: "Ceviche de atún fresco, marinado en cítricos, acompañado de pepino, cebolla morada y notas frescas que resaltan cada bocado. Refrescante, ligero y lleno de sabor." },
  { id: "bowl-house", cat: "bowls", name: "Bowl House", featured: true, variants: prot(125, 120, 150, 140), desc: "Bowl completo con base a elegir de arroz o pasta, acompañado de verduras frescas y su respectiva porción de proteína. Una combinación balanceada, práctica y llena de sabor." },
  { id: "ensalada", cat: "ensaladas", name: "Ensalada", variants: prot(110, 110, 135, 130), desc: "Ensalada fresca con mix de hojas verdes, vegetales crujientes y una porción de proteína a elegir. Ligera, balanceada y llena de sabor natural en cada bocado." },
  // Precios "desde" tomados de los carteles del cliente; confirmar tamaños y precio final (un cartel de Fresa decía $55 y otro $60). Vainilla (promo verano) sin precio: pendiente.
  { id: "frappe-pro", img: "/img/frappe-pro.jpg", alt: "Frappé Pro con el sello D Fit House", cat: "bebidas", name: "Frappé Pro", price: 55, from: true, desc: "Frappé con proteína, sabor café y cacao. Proteína · Energía · Rendimiento." },
  { id: "frappe-fresa", img: "/img/frappe-fresa.jpg", alt: "Frappé de fresa con el sello D Fit House", cat: "bebidas", name: "Frappé Fresa", price: 55, from: true, desc: "Frappé de fresa con proteína. Proteína · Energía · Rendimiento." },
  { id: "frappe-oreo", img: "/img/frappe-oreo.jpg", alt: "Frappé Oreo con el sello D Fit House", cat: "bebidas", name: "Frappé Oreo", price: 65, from: true, desc: "Frappé sabor galleta Oreo con proteína. Proteína · Energía · Rendimiento." },
];
export const fromPrice = (i: Item) => i.price ?? Math.min(...(i.variants ?? []).map(v => v.price));
export const mxn = (n: number) => n.toLocaleString("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 });

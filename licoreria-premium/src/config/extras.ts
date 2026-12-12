/**
 * ACOMPAÑANTES OPCIONALES (refrescos, agua mineral, hielo)
 * Edita aquí precios o agrega productos. Se suman al pedido igual que las botellas.
 * `price: null` = "Consultar precio".
 */
import type { Product } from "./products";

const base = {
  availability: "disponible" as const,
  stock: null,
  image: null,
  model3d: null,
  ambience: { key: "#d8c08a", rim: "#ffffff", bg: "#0b0d11" },
  shape: "classic" as const,
  visible: false, // no entran al visor 3D ni al catálogo de botellas
};

export interface Extra extends Product {
  emoji: string;
}

export const extras: Extra[] = [
  { ...base, id: "agua-mineral-2l", emoji: "💧", name: "Agua mineral 2 L", price: 250, presentation: "Caja de 8 piezas", note: "Para tus preparados y rebajados" },
  { ...base, id: "squirt-2l", emoji: "🍊", name: "Squirt 2 L", price: 285, presentation: "Caja de 9 piezas", note: "Ideal para paloma" },
  { ...base, id: "hielo", emoji: "🧊", name: "Hielo", price: null, presentation: "Bolsa", note: "Lo llevamos junto con tu pedido" },
];

/** Paquetes armados: el precio final se confirma por WhatsApp según botella y cantidad. */
export const partyPacks: { id: string; emoji: string; title: string; text: string; message: string }[] = [
  { id: "botella-hielo", emoji: "🥃🧊", title: "Botella + Hielo", text: "Tu tequila favorito con hielo incluido.", message: "Hola, quiero un paquete de botella + hielo. ¿Qué opciones y precios tienen?" },
  { id: "botella-refresco", emoji: "🥃🥤", title: "Botella + Refresco", text: "Tequila con Squirt o agua mineral de 2 L.", message: "Hola, quiero un paquete de botella + refresco. ¿Qué opciones y precios tienen?" },
  { id: "fiesta", emoji: "🥃🧊🥤", title: "Paquete Fiesta", text: "Botella + hielo + refresco, todo en un solo pedido.", message: "Hola, quiero armar un paquete fiesta (botella + hielo + refresco). ¿Qué opciones y precios tienen?" },
];

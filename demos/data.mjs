// Datos públicos de cada negocio (Google Maps, consulta 2026-12-22). Horas en formato 24 h; null = cerrado. Orden: domingo → sábado.
// `terceros`: datos tomados de directorios o prensa. Confirmar con el dueño antes de publicar.
const wk = (dom, lv, sab) => [dom, lv, lv, lv, lv, lv, sab];
export const DATE = "2026-12-22";
export const sites = {
  "fiesta-zone": { name: "Fiesta Zone Events & Rentals", short: "Fiesta Zone", lang: "es", type: "LocalBusiness", tel: "9098658345", street: "1365 Brooks St", city: "Ontario", zip: "91762", geo: [34.0612619, -117.6767319], rating: 4.9, reviews: 259, cid: "7451320079627121668",
    hours: [["08:00","22:00"],["08:00","22:00"],["08:00","22:00"],["08:00","22:00"],null,["08:00","22:00"],["08:00","22:00"]],
    terceros: ["Renta de mesas, sillas, brincolines, resbaladillas de agua y máquinas de botana (MapQuest)"] },
  "morenos-auto-repair": { name: "Moreno's Auto Repair LLC", short: "Moreno's", lang: "es", type: "AutoRepair", tel: "9094186955", street: "527 E Holt Blvd", city: "Ontario", zip: "91761", geo: [34.0637119, -117.6449944], rating: 4.6, reviews: 288, cid: "16808229228377060069",
    hours: wk(null, ["08:00","18:00"], null), terceros: ["Negocio familiar desde 2009 (SureCritic)", "Reparación y mantenimiento de todas las marcas y modelos (MapQuest)"] },
  "tc-tires": { name: "TC Tires", short: "TC Tires", lang: "es", type: "TireShop", tel: "9099882323", street: "125 E California St", city: "Ontario", zip: "91761", geo: [34.0558862, -117.6498568], rating: 4.6, reviews: 318, cid: "3799117067851386069",
    hours: wk(null, ["08:00","18:30"], ["08:00","17:30"]), terceros: [] },
  "pacific-tire": { name: "Pacific Tire, Inc.", short: "Pacific Tire", lang: "es", type: "TireShop", tel: "9093913330", street: "1015 E Holt Blvd", city: "Ontario", zip: "91761", geo: [34.0638952, -117.6343623], rating: 4.6, reviews: 272, cid: "6014469211315560867",
    hours: wk(null, ["08:00","18:00"], ["08:00","17:00"]), terceros: ["Reparación de llantas hasta tamaño big rig (MapQuest)"] },
  "basic-auto-repair": { name: "Basic Auto Repair", short: "Basic", lang: "en", type: "AutoRepair", tel: "9099848011", street: "803 E Holt Blvd", city: "Ontario", zip: "91764", geo: [34.0638897, -117.6389201], rating: 4.8, reviews: 115, cid: "17911687700998823335",
    hours: wk(null, ["08:00","17:00"], ["08:00","13:00"]), terceros: ["En Ontario desde 1995; smog, frenos, afinación, bandas y mantenimiento (directorios). Algunos listan 810 E Holt Blvd"] },
  "brush-and-pupps": { name: "Brush & Pupps Grooming", short: "Brush & Pupps", lang: "en", type: "LocalBusiness", tel: "9094613022", street: "604 S Garey Ave", city: "Pomona", zip: "91766", geo: [34.054001, -117.749788], rating: 4.7, reviews: 224, cid: "18228334927991512456",
    hours: [null,["09:30","17:00"],["09:30","17:00"],null,["09:30","17:00"],["09:30","17:00"],["09:30","17:00"]],
    terceros: ["Desde 2006; baño, secado, cepillado, dientes, corte y limado de uñas (ThreeBestRated)"] },
  "andys-tires-wheels": { name: "Andy's Tires & Wheels", short: "Andy's", lang: "en", type: "TireShop", tel: "9096227773", street: "709 W Holt Ave", city: "Pomona", zip: "91768", geo: [34.0623451, -117.7616406], rating: 4.9, reviews: 308, cid: "17276084545608511709",
    hours: wk(null, ["11:00","18:00"], ["11:00","16:00"]), terceros: ["Negocio familiar con 20 años (MapQuest)"] },
  "bubbas-tacos": { name: "Bubba's Tacos", short: "Bubba's", lang: "en", type: "Restaurant", cuisine: "Mexican", tel: "9092120886", street: "402 S Milliken Ave Ste B", city: "Ontario", zip: "91761", geo: [34.0596257, -117.5587321], rating: 4.8, reviews: 542, cid: "6730482549840076688",
    hours: wk(null, ["09:00","17:00"], ["09:00","17:00"]), terceros: ["Comida halal (Zabihah)", "Taco Surf N Turf y sus ingredientes (ABC7, 2022)", "Burritos de desayuno (reseñas)", "Burrito y combo de 3 tacos (DoorDash)"] },
  "polas-mariscos": { name: "Polas Mariscos", short: "Polas", lang: "es", type: "Restaurant", cuisine: "Mexican seafood", tel: "9092709208", street: "8801 Central Ave Ste A", city: "Montclair", zip: "91763", geo: [34.0935144, -117.6892034], rating: 4.7, reviews: 476, cid: "3225084311616501857",
    hours: [["10:00","20:00"],["11:00","18:00"],["11:00","18:00"],["11:00","18:00"],["11:00","18:00"],["10:00","20:00"],["10:00","20:00"]],
    terceros: ["YA TIENE WEB: directorios listan polasmariscos.com", "Ceviche de camarón, tacos de pescado, Polas basket nachos, Taco Chino, charolas Aguachile y Polas Mix (agregadores de menú)"] },
  "san-antonio-bakery": { name: "San Antonio Bakery", short: "San Antonio", lang: "es", type: "Bakery", tel: "9096210123", street: "10252 Central Ave", city: "Montclair", zip: "91763", geo: [34.06766, -117.690418], rating: 4.5, reviews: 363, cid: "2423186346946751795",
    hours: wk(["06:00","20:00"], ["06:00","20:00"], ["06:00","20:00"]), terceros: ["Pan dulce y pan mexicano; efectivo y tarjeta (Atly)"] },
  "wrldwide-barbershop": { name: "WRLDWIDEBARBERSHOP", short: "WRLDWIDE", lang: "en", type: "HairSalon", tel: "9097668039", street: "596 Indian Hill Blvd", city: "Pomona", zip: "91767", geo: [34.0642922, -117.7186209], rating: 4.9, reviews: 473, cid: "2600936466971500834",
    hours: [["08:00","17:00"],["09:00","19:00"],["09:00","19:00"],["09:00","19:00"],["09:00","19:00"],["08:00","19:00"],["08:00","17:00"]], terceros: [] },
  "la-empresa-barbershop": { name: "La Empresa Barbershop", short: "La Empresa", lang: "es", type: "HairSalon", tel: "9092679540", street: "10368 Central Ave", city: "Montclair", zip: "91763", geo: [34.0656005, -117.6899909], rating: 5.0, reviews: 241, cid: "12991255591087410747",
    hours: [["09:00","15:00"],["10:00","20:00"],["10:30","20:00"],["10:00","20:00"],["10:00","20:00"],["09:00","20:00"],["09:00","18:00"]], terceros: ["Estacionamiento amplio (Atly)"] },
};

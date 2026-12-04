import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
gsap.registerPlugin(CustomEase);
// Curvas tomadas de ISOVAL (fluid) y Reserva Agave (inout, pop)
CustomEase.create("fluid", ".16,1,.3,1");   // arranca rápido y frena suave al final
CustomEase.create("inout", ".65,0,.35,1");  // transiciones grandes (telón, cortinas)
CustomEase.create("pop", ".34,1.56,.64,1"); // microinteracciones con rebote leve
CustomEase.create("silk", ".22,.61,.36,1");  // desaceleración larga y suave (estilo editorial)

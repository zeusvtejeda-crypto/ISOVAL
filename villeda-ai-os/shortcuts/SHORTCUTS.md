# Atajos de Apple (Siri) → VILLEDA AI OS

No puedo generar archivos `.shortcut` firmados desde aquí; esta es la receta exacta (≈2 min por atajo en iPhone).

## Receta base (todos los atajos)
1. **Atajos → + → Nombre** = la frase de Siri (p. ej. "Registrar venta").
2. **Pedir entrada** (Texto, "¿Qué registro?") — admite dictado por voz.
3. *(Opcional)* **Elegir del menú**: empresas → variable `Empresa` (ids: `villeda isoval reserva_agave cacao_en_caja brite_choice_dental escuela_folklorica laris_bakehouse asi_es_jalisco clientes personal universidad`).
4. **Obtener contenido de URL**: `https://TU-IMAC.tailnet.ts.net/api/commands` · Método **POST** · Encabezado `Authorization: Bearer <TOKEN>` · Cuerpo JSON: `text` = `[Prefijo] ` + Entrada, `empresa` = Empresa.
5. **Obtener valor del diccionario** `status` y `questions` → **Si** `status` = `needs_clarification`: **Mostrar alerta** con las preguntas y **Pedir entrada** → POST a `/api/commands/<id>/answer` `{answer}`.
6. **Si** `awaiting_approval`: **Mostrar alerta** "¿Confirmar {intent} ${amount} en {empresa}?" → si Aceptar, POST `/api/commands/<id>/approve`.
7. Guarda el token en la app **Llaveros/Contraseñas**, no en texto del atajo compartido. No compartas el atajo con el token dentro.

## Prefijos por atajo (campo `text`)
| Atajo | Prefijo | Notas |
|---|---|---|
| Registrar venta / gasto / transferencia / aportación | `registrar venta:` `registrar gasto:` `registrar transferencia:` `registrar aportación:` | Siempre pide confirmación. Transferencia entre cuentas propias NO es ingreso |
| Generar contenido / imágenes / videos | `contenido:` `imagen:` `video:` | Solo crea borrador; publicar requiere tu aprobación |
| Consultar inventario / ganancias / pendientes / agenda / cuentas | `inventario:` `ganancias:` `pendientes:` `agenda:` `cuentas:` | Lectura |
| Crear cotización / recibo | `cotización:` `recibo:` | Borrador PDF |
| Buscar clientes / Administrar proyectos | `clientes:` `proyecto:` | |
| Crear recordatorio | usa **Añadir nuevo recordatorio** nativo (sin red) | |
| Cierre de caja | `cierre de caja:` | |
| Pausar automatizaciones | `pausar automatizaciones` | Desactiva el workflow en n8n |

Siri: di el nombre del atajo. Con acceso remoto: Tailscale activo en el iPhone.

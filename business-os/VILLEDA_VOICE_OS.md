# VILLEDA Voice OS

Llamadas con Bland AI dentro de Business OS (`voz.html` + `api/voz.js`).

## Activar (Vercel → Settings → Environment Variables)
| Variable | Valor |
|---|---|
| `VOZ_OWNER_EMAIL` | correo de tu cuenta de Business OS. **Crea la cuenta antes** de poner la variable (el registro no verifica el correo) |
| `BLAND_API_KEY` | clave de app.bland.ai. Nunca en el chat ni en el código |
| `VOZ_ACTIVA` | `1` para llamadas reales; sin ella todo es simulacro |
| `VOZ_PRESUPUESTO_USD` | tope mensual (por defecto 20) |

## Protecciones
Solo el dueño · autorización por llamada · máx. 5 min y 20 llamadas al día · sin repetir número en 10 min ·
lista "no volver a llamar" · sin grabación (sí guarda la transcripción de Bland) · solo +52 y +1.
El tope es aproximado: reserva USD 0.70 por llamada y lo cambia por el costo real al pulsar "Actualizar".

## En la Mac (pendiente)
Para que Claude Code te llame cuando necesite una decisión:

    export BLAND_API_KEY="org_..."
    claude mcp add --transport http bland https://api.bland.ai/v1/mcp --scope user --header "Authorization: Bearer $BLAND_API_KEY"
    claude mcp list

Deja activada la confirmación de herramientas: hacen llamadas reales. Luego prueba primero con tu propio número.

## Falta
Recepción de llamadas, agentes por especialidad, agendar en calendario y editar próximas acciones.
La recepcionista de `voice-receptionist/` (ElevenLabs) es un proyecto aparte y no se tocó.

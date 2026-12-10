#!/usr/bin/env bash
# Uso: villeda/verificar_mx.sh archivo.tsv  (columna 4 = correo)
# Imprime solo filas cuyo dominio tiene registro MX (vía DNS-over-HTTPS).
# Dominios gmail/hotmail/outlook/yahoo/live pasan directo.
f="$1"; declare -A cache
while IFS=$'\t' read -r a b c mail rest; do
  d="${mail##*@}"; d="${d,,}"
  case "$d" in gmail.com|hotmail.com|outlook.com|yahoo.com|yahoo.com.mx|live.com|live.com.mx|icloud.com|prodigy.net.mx) ok=1;;
    *) if [[ -z "${cache[$d]}" ]]; then
         r=$(curl -s -m 10 "https://dns.google/resolve?name=$d&type=MX")
         if echo "$r" | grep -q '"Status":0' && echo "$r" | grep -q '"Answer"'; then cache[$d]=1; else cache[$d]=0; fi
       fi; ok=${cache[$d]};;
  esac
  if [[ $ok == 1 ]]; then printf '%s\t%s\t%s\t%s\n' "$a" "$b" "$c" "$mail"; else echo "SIN_MX: $mail" >&2; fi
done < "$f"

# sheets-automation

Código de Google Apps Script para importar un CSV a Google Sheets, eliminar duplicados, crear un resumen y enviar el resumen por email.

## Pasos
1. Abre Google Sheets -> Extensiones -> Apps Script.
2. Crea un nuevo proyecto y pega `apps_script_import_and_report.gs`.
3. Modifica `PASTE_CSV_URL_HERE` y `TUDIRECCION@DOMINIO.COM` en el script.
4. Ejecuta manualmente la función `importCsvToSheet` y autoriza permisos.
5. Crea un trigger (Triggers -> Time-driven -> daily) para automatizar.

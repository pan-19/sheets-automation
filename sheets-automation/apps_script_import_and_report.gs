// Apps Script: import_and_report.gs
function importCsvToSheet() {
  var sheetName = "Datos";
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(sheetName) || ss.insertSheet(sheetName);
  var url = "PASTE_CSV_URL_HERE";
  var response = UrlFetchApp.fetch(url, {muteHttpExceptions: true});
  if (response.getResponseCode() !== 200) {
    Logger.log("Error al obtener CSV: " + response.getResponseCode());
    return;
  }
  var csv = response.getContentText("UTF-8");
  var data = Utilities.parseCsv(csv);
  sheet.clearContents();
  sheet.getRange(1,1,data.length,data[0].length).setValues(data);
  sheet.getRange(1,1,1,data[0].length).setFontWeight("bold");
  removeDuplicates(sheet, 1);
}

function removeDuplicates(sheet, keyColIndex) {
  var data = sheet.getDataRange().getValues();
  var headers = data.shift();
  var seen = {};
  var out = [headers];
  data.forEach(function(row){
    var key = row[keyColIndex - 1];
    if (!seen[key]) {
      seen[key] = true;
      out.push(row);
    }
  });
  sheet.clearContents();
  sheet.getRange(1,1,out.length,out[0].length).setValues(out);
}

function createSummary() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var dataSheet = ss.getSheetByName("Datos");
  if (!dataSheet) return;
  var summaryName = "Resumen";
  var s = ss.getSheetByName(summaryName) || ss.insertSheet(summaryName);
  s.clearContents();
  var data = dataSheet.getDataRange().getValues();
  if (data.length < 2) return;
  var headers = data[0];
  var rows = data.slice(1);
  var map = {};
  rows.forEach(function(r){
    var product = r[1];
    var qty = Number(r[2]) || 0;
    var price = Number(r[3]) || 0;
    if (!map[product]) map[product] = {units:0, revenue:0};
    map[product].units += qty;
    map[product].revenue += qty * price;
  });
  var out = [["Producto","Unidades","Ingresos"]];
  for (var k in map) out.push([k, map[k].units, map[k].revenue]);
  out.sort(function(a,b){ if (a[0]==="Producto") return -1; return b[2]-a[2];});
  s.getRange(1,1,out.length,out[0].length).setValues(out);
}

function sendSummaryByEmail() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var summarySheet = ss.getSheetByName("Resumen");
  if (!summarySheet) return;
  var data = summarySheet.getDataRange().getValues();
  var html = "<h3>Resumen automático</h3><table border='1' cellpadding='6'><tr><th>Producto</th><th>Unidades</th><th>Ingresos</th></tr>";
  var total = 0;
  for (var i=1;i<data.length;i++){
    html += "<tr><td>"+data[i][0]+"</td><td>"+data[i][1]+"</td><td>$"+Number(data[i][2]).toFixed(2)+"</td></tr>";
    total += Number(data[i][2])||0;
  }
  html += "</table><p>Total ingresos: <b>$"+total.toFixed(2)+"</b></p>";
  var to = "TUDIRECCION@DOMINIO.COM";
  var subject = "Resumen automático - " + ss.getName();
  MailApp.sendEmail({to: to, subject: subject, htmlBody: html});
}

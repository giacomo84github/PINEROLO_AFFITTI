import { zipSync, strToU8 } from "fflate";
import { comparison, annualRows, draft, it } from "./report.js";
import { calendar, days } from "./dates.js";
import { types, K } from "./model.js";
export function download(name, content, type) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 20000);
}
export function ics(events, type) {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Pinerolo Affitti//IT",
    "CALSCALE:GREGORIAN",
  ];
  const stamp =
    new Date().toISOString().replaceAll(/[-:]/g, "").slice(0, 15) + "Z";
  for (const e of events) {
    const id = type + "-" + e.id + "-" + e.date + "@pinerolo-affitti";
    lines.push(
      "BEGIN:VEVENT",
      "UID:" + id,
      "DTSTAMP:" + stamp,
      "DTSTART;VALUE=DATE:" + e.date.replaceAll("-", ""),
      "DTEND;VALUE=DATE:" + days(e.date, 1).replaceAll("-", ""),
      "SUMMARY:" + type + " · " + e.title.replace(/([,;])/g, "\\$1"),
      "END:VEVENT",
    );
  }
  return [...lines, "END:VCALENDAR", ""]
    .map((s) => s.match(/.{1,36}/gu)?.join("\r\n ") || "")
    .join("\r\n");
}
function sheets(p, r) {
  const q = r.current.q;
  const out = {
    Pratica: [
      ["Pinerolo Affitti", p.name],
      ["Immobile", p.address],
      ["Contratto", p.type],
      ["Anno", +p.year],
      ["Quota (%)", +p.share],
      ["Area", p.zone || "Da scegliere"],
      ["Convenzionale (m²)", r.a.conv],
      ["Superficie finale (m²)", r.a.mq],
      ["Punti", r.s.P],
      ["Subfascia", r.s.band],
      ["Dati al", it(K.versione)],
      [
        "Avvertenza",
        "Stima non vincolante. Il concordato richiede attestazione.",
      ],
      [
        "Proiezioni",
        "Aliquote dopo il 2026 da verificare. " +
          (p.cash ? "Cassa" : "Competenza"),
      ],
      [
        "Alternative Q",
        Object.entries({
          single: "Q-02",
          home: "Q-06 base",
          join: "Q-06 raccordo",
          floor: "Q-06 minimo",
          lift: "Q-07",
          kitchen: "Q-08 cucina",
          noEH: "Q-08 arredo",
          either: "Q-09",
          partial: "Q-10",
          parking: "Q-12 parcheggio",
          veranda: "Q-12 verande",
          cap: "Q-12 limite",
          noResidence: "Q-15",
          extra: "Q-16 ulteriori",
          noAnnex: "Q-16 prima",
          limitExtension: "Q-17",
          noMinus: "Q-18",
          noStack: "Q-24",
        })
          .filter(([k]) => p.opts[k])
          .map(([, v]) => v)
          .join(", ") || "Predefinite",
      ],
      ["Controlli", [...r.errors, ...q.errors, ...q.warnings].join(", ")],
      [
        "Fonti",
        "All. 1, cap. IX, R-VAL-06, R-CED-06/07, R-IMU-01/05, R-RED-01/03",
      ],
    ],
    Confronto: [
      ["Indicatore", ...types],
      ...comparison(p, r).map((row) => row.slice(0, -1)),
    ],
    Scadenze: [
      ["Data", "Adempimento", "Termine iniziale"],
      ...calendar(p, p.type).map((e) => [it(e.date), e.title, it(e.raw)]),
    ],
  };
  const d = draft(p, r);
  if (d.length) out["Bozza All. 8"] = [["Campo", "Bozza per verifica"], ...d];
  for (const row of r.rows)
    if (row.years) out[row.q.type] = annualRows(row.years);
  return out;
}
const escape = (s) =>
  String(s ?? "")
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
export function xlsx(p, r) {
  const data = Object.entries(sheets(p, r));
  const ns = "http://schemas.openxmlformats.org/",
    sheetNS = ns + "spreadsheetml/2006/main",
    rel = ns + "officeDocument/2006/relationships";
  const xml = {},
    put = (key, value) => {
      xml[key] = strToU8(
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' + value,
      );
    };
  const relations = (items) =>
    '<Relationships xmlns="' +
    ns +
    'package/2006/relationships">' +
    items
      .map(
        ([t, path], i) =>
          '<Relationship Id="rId' +
          (i + 1) +
          '" Type="' +
          rel +
          "/" +
          t +
          '" Target="' +
          path +
          '"/>',
      )
      .join("") +
    "</Relationships>";
  put("_rels/.rels", relations([["officeDocument", "xl/workbook.xml"]]));
  put(
    "xl/_rels/workbook.xml.rels",
    relations(
      data.map((_, i) => ["worksheet", "worksheets/sheet" + (i + 1) + ".xml"]),
    ),
  );
  put(
    "xl/workbook.xml",
    '<workbook xmlns="' +
      sheetNS +
      '" xmlns:r="' +
      rel +
      '"><sheets>' +
      data
        .map(
          ([name], i) =>
            '<sheet name="' +
            name +
            '" sheetId="' +
            (i + 1) +
            '" r:id="rId' +
            (i + 1) +
            '"/>',
        )
        .join("") +
      "</sheets></workbook>",
  );
  put(
    "[Content_Types].xml",
    '<Types xmlns="' +
      ns +
      'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>' +
      ["workbook", ...data.map((_, i) => "worksheets/sheet" + (i + 1))]
        .map(
          (path, i) =>
            '<Override PartName="/xl/' +
            path +
            '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.' +
            (i ? "worksheet" : "sheet.main") +
            '+xml"/>',
        )
        .join("") +
      "</Types>",
  );
  data.forEach(([, rows], i) => {
    const body = rows
      .map(
        (row, j) =>
          '<row r="' +
          (j + 1) +
          '">' +
          row
            .map((v) =>
              typeof v === "number"
                ? "<c><v>" + v + "</v></c>"
                : '<c t="inlineStr"><is><t>' + escape(v) + "</t></is></c>",
            )
            .join("") +
          "</row>",
      )
      .join("");
    put(
      "xl/worksheets/sheet" + (i + 1) + ".xml",
      '<worksheet xmlns="' +
        sheetNS +
        '"><cols><col min="1" max="1" width="32" customWidth="1"/><col min="2" max="10" width="' +
        (rows[0].length <= 3 ? 70 : 18) +
        '" customWidth="1"/></cols><sheetData>' +
        body +
        "</sheetData></worksheet>",
    );
  });
  return zipSync(xml);
}
export async function exportFile(kind, p, r) {
  if (kind === "xlsx")
    return download(
      "confronto.xlsx",
      xlsx(p, r),
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    );
  const [{ jsPDF }, { autoTable }] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ]);
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  Object.entries(sheets(p, r)).forEach(([name, [head, ...body]], i) => {
    if (i) doc.addPage();
    doc
      .setTextColor("#16594e")
      .setFontSize(18)
      .text("Pinerolo Affitti   /   " + name, 14, 15);
    doc
      .setFontSize(10)
      .text(
        "Stima non vincolante  |  Concordato salvo attestazione e verifica delle interpretazioni  |  Dati al " +
          it(K.versione),
        14,
        23,
      );
    autoTable(doc, {
      startY: 29,
      head: [head],
      body: body.map((row) =>
        row.map((v) =>
          typeof v === "number" && !Number.isInteger(v)
            ? v.toLocaleString("it-IT", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 4,
              })
            : (v ?? "-"),
        ),
      ),
      headStyles: { fillColor: "#166050" },
      styles: { fontSize: 9, cellPadding: 2.2 },
    });
  });
  doc.save("pinerolo-affitti.pdf");
}

import { android, saveAndroid } from "./android.js";
import { zipSync, strToU8 } from "fflate";
import {
  comparison,
  annualRows,
  draft,
  it,
  fmt,
  euro,
  pct,
  vacancyNote,
  youthNote,
} from "./report.js";
import { calendar, days } from "./dates.js";
import { D, types, K } from "./model.js";
export function download(name, content, type) {
  const blob = new Blob([content], { type });
  if (android) return saveAndroid(name, blob);
  const url = URL.createObjectURL(blob);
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
// Il tipo è lo stesso nei due formati. Nell’XLSX l’importo resta numerico.
const cell = (value, format = "money") =>
  typeof value === "number" ? { value, format } : value;
export function pdfValue(v) {
  if (v?.format === "money") return euro(v.value);
  if (v?.format === "percent") return pct(v.value);
  return typeof v === "number" && !Number.isInteger(v) ? fmt(v) : (v ?? "-");
}
function excelValue(v) {
  if (v?.format === "money") return '<c s="1"><v>' + v.value + "</v></c>";
  if (v?.format === "percent")
    return '<c s="2"><v>' + D(v.value).div(100).toString() + "</v></c>";
  if (typeof v === "number") return "<c><v>" + v + "</v></c>";
  return '<c t="inlineStr" s="3"><is><t>' + escape(v) + "</t></is></c>";
}
function sheets(p, r) {
  const q = r.current.q;
  const out = {
    Pratica: [
      ["Pinerolo Affitti", p.name],
      ["Immobile", p.address],
      ["Contratto", p.type],
      ["Anno", +p.year],
      ["Quota", cell(+p.share, "percent")],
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
      ...(r.simulation
        ? [
            ["Ipotesi fiscali", r.fiscalNote],
            ["Classe energetica", p.ape || "Da verificare, stima neutra"],
            [
              "Date",
              p.sign && p.start
                ? "Come indicate"
                : "Date mancanti. Simulazione preliminare",
            ],
            ...r.rows
              .filter((x) => x.plan)
              .map((x) => [
                x.q.type + " · fascia " + x.plan.s.band,
                x.plan.s.P +
                  " punti, variazione " +
                  pct(x.q.delta) +
                  (x.rejected ? " · proposta esclusa, usato il massimo" : ""),
              ]),
          ]
        : []),
      ["Sfitto", vacancyNote],
      ["Detrazione giovani", youthNote],
      ["Controlli", [...r.errors, ...q.errors, ...q.warnings].join(", ")],
      [
        "Fonti",
        "All. 1, cap. IX, R-VAL-06, R-CED-06/07, R-IMU-01/05, R-RED-01/03",
      ],
    ],
    Confronto: [
      ["Indicatore", ...types],
      ...comparison(p, r).map((row) =>
        row.slice(0, -1).map((v) => cell(v, row.at(-1))),
      ),
    ],
    Scadenze: [
      ["Data", "Adempimento", "Termine iniziale"],
      ...(p.sign && p.start ? calendar(p, p.type) : []).map((e) => [
        it(e.date),
        e.title,
        it(e.raw),
      ]),
    ],
  };
  if (r.simulation)
    out["Ipotesi fiscali"] = [
      ["Stima annuale", ...types],
      ...[
        ["Netto di riferimento", (x) => x.currentTax.net],
        ["Cedolare di riferimento", (x) => x.currentTax.ced.tax],
        ["IMU di riferimento", (x) => x.currentTax.property.tax],
        ["Risparmio potenziale", (x) => x.saving],
      ].map(([label, fn]) => [
        label,
        ...r.rows.map((x) => (x.first ? cell(fn(x)) : "")),
      ]),
    ];
  const d = draft(p, r, cell);
  if (d.length) out["Bozza All. 8"] = [["Campo", "Bozza per verifica"], ...d];
  for (const row of r.rows)
    if (row.years)
      out[row.q.type] = annualRows(row.years).map((line) =>
        line.map((v, i) => (i < 2 ? v : cell(v))),
      );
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
    relations([
      ...data.map((_, i) => [
        "worksheet",
        "worksheets/sheet" + (i + 1) + ".xml",
      ]),
      ["styles", "styles.xml"],
    ]),
  );
  put(
    "xl/styles.xml",
    `<styleSheet xmlns="${sheetNS}">
    <numFmts count="2">
      <numFmt numFmtId="164" formatCode="#,##0.00 &quot;€&quot;"/>
      <numFmt numFmtId="165" formatCode="0.00%"/>
    </numFmts>
    <fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts>
    <fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>
    <borders count="1"><border/></borders>
    <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
    <cellXfs count="4">
      <xf numFmtId="0" xfId="0"/>
      <xf numFmtId="164" xfId="0" applyNumberFormat="1"/>
      <xf numFmtId="165" xfId="0" applyNumberFormat="1"/>
      <xf numFmtId="0" xfId="0" applyAlignment="1"><alignment wrapText="1" vertical="center"/></xf>
    </cellXfs>
    <cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
  </styleSheet>`,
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
      '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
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
  data.forEach(([name, rows], i) => {
    const widths = types.includes(name)
      ? [10, 10, ...Array(8).fill(19)]
      : name === "Confronto"
        ? [32, ...types.map(() => 22)]
        : name === "Scadenze"
          ? [16, 74, 20]
          : [32, 78];
    const cols = widths
      .map(
        (w, j) =>
          `<col min="${j + 1}" max="${j + 1}" width="${w}" customWidth="1"/>`,
      )
      .join("");
    const body = rows
      .map(
        (row, j) =>
          '<row r="' + (j + 1) + '">' + row.map(excelValue).join("") + "</row>",
      )
      .join("");
    put(
      "xl/worksheets/sheet" + (i + 1) + ".xml",
      '<worksheet xmlns="' +
        sheetNS +
        '"><cols>' +
        cols +
        "</cols><sheetData>" +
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
      body: body.map((row) => row.map(pdfValue)),
      headStyles: { fillColor: "#166050" },
      styles: { fontSize: 9, cellPadding: name === "Confronto" ? 1.8 : 2.2 },
    });
  });
  return download(
    "pinerolo-affitti.pdf",
    doc.output("arraybuffer"),
    "application/pdf",
  );
}

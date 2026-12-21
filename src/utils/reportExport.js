import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export function exportAnaesthesiaReportPdf(title, rows, periodLabel = "01 Dec 2026 - 21 Dec 2026") {
  const doc = new jsPDF({ orientation: "landscape" });
  doc.setFontSize(16);
  doc.setTextColor(8, 127, 125);
  doc.text("BloomLife Hospital — Anaesthesiology Department", 14, 16);

  doc.setFontSize(11);
  doc.setTextColor(30, 41, 59);
  doc.text(`${title}  |  Period: ${periodLabel}`, 14, 24);

  autoTable(doc, {
    startY: 30,
    head: [["#", "Date", "Patient ID", "Patient Name", "Surgery", "Anaesthesia Type", "Anaesthesiologist", "OT Room", "Status"]],
    body: rows.map((r, i) => [
      i + 1,
      r.date,
      r.uhid,
      r.patient,
      r.surgery,
      r.type,
      r.anaesthesiologist,
      r.room,
      r.status,
    ]),
    styles: { fontSize: 8.5, cellPadding: 3 },
    headStyles: { fillColor: [14, 140, 163], textColor: 255 },
    alternateRowStyles: { fillColor: [245, 250, 253] },
  });

  doc.save(`${title.toLowerCase().replace(/\s+/g, "-")}.pdf`);
}

export function exportAnaesthesiaRecordPdf(patient, recordId = "ANR-2026-0047") {
  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.setTextColor(8, 127, 125);
  doc.text("BloomLife Hospital — Anaesthesia Case Record", 14, 18);

  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text(`Record ID: ${recordId}   |   Patient: ${patient.patientName}   |   UHID: ${patient.uhid}`, 14, 26);
  doc.text(`Surgery: ${patient.surgery}   |   OT Room: ${patient.otRoom}   |   Date: ${patient.date}`, 14, 32);

  autoTable(doc, {
    startY: 40,
    head: [["Section", "Details"]],
    body: [
      ["Pre-Operative Assessment", "Fit for planned surgery. ASA II (Mild systemic disease)."],
      ["Anaesthesia Plan", `${patient.anaesthesiaType} anaesthesia with endotracheal intubation. Standard monitoring.`],
      ["Medication Administration", "Propofol 100mg, Fentanyl 50mcg, Sevoflurane 2%, Atracurium 25mg"],
      ["Vital Monitoring", "HR: 78-92 bpm | BP: 120/78 - 132/86 mmHg | SpO2: 98-100% | ETCO2: 34-36 mmHg"],
      ["Fluid & Blood Loss", "Ringer Lactate - 1000 mL | Estimated Blood Loss: ~100 mL"],
      ["Post-Operative Status", "Recovered (Stable), VAS Pain Score 3/10, Shifted to PACU"],
      ["Approved By", `${patient.anaesthesiologist} (${patient.date})`],
    ],
    styles: { fontSize: 9.5, cellPadding: 4 },
    headStyles: { fillColor: [8, 127, 125], textColor: 255 },
  });

  doc.save(`anaesthesia-record-${patient.uhid}.pdf`);
}

export function exportCsv(filename, rows) {
  const headers = ["#", "Date", "Patient ID", "Patient Name", "Surgery", "Anaesthesia Type", "Anaesthesiologist", "OT Room", "Status"];
  const lines = [
    headers.join(","),
    ...rows.map((r, i) =>
      [i + 1, r.date, r.uhid, r.patient, r.surgery, r.type, r.anaesthesiologist, r.room, r.status]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(",")
    ),
  ];
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

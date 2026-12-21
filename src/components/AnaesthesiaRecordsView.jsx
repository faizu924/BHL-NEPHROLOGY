import React, { useState } from "react";
import {
  Activity,
  ArrowLeft,
  BedDouble,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  History,
  Paperclip,
  Plus,
  Printer,
  Scissors,
  ShieldCheck,
  Syringe,
} from "lucide-react";
import { useAnaesthesia } from "../context/AnaesthesiaContext";
import { exportAnaesthesiaRecordPdf } from "../utils/reportExport";
import PatientBanner from "./PatientBanner";

export default function AnaesthesiaRecordsView() {
  const { allPatients, selectedPatient, setSelectedPatient, selectedProfile, updateSelectedProfile, setActiveTab, notify } = useAnaesthesia();
  const rec = selectedProfile.record;

  const [tab, setTab] = useState("Anaesthesia Record");
  const [amendText, setAmendText] = useState("");
  const [showAmendForm, setShowAmendForm] = useState(false);

  const currentIdx = allPatients.findIndex((p) => p.uhid === selectedPatient.uhid);

  const goPrev = () => {
    const prevIdx = (currentIdx - 1 + allPatients.length) % allPatients.length;
    setSelectedPatient(allPatients[prevIdx]);
  };

  const goNext = () => {
    const nextIdx = (currentIdx + 1) % allPatients.length;
    setSelectedPatient(allPatients[nextIdx]);
  };

  const handleAddAmendment = (e) => {
    e.preventDefault();
    if (!amendText.trim()) return;
    updateSelectedProfile((prev) => ({
      ...prev,
      record: {
        ...prev.record,
        amendments: [
          {
            id: Date.now(),
            date: new Date().toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }),
            author: selectedPatient.anaesthesiologist || "Dr. Aravind Kumar",
            note: amendText.trim(),
          },
          ...prev.record.amendments,
        ],
      },
    }));
    setAmendText("");
    setShowAmendForm(false);
    notify(`Amendment added to ${rec.recordId}`);
  };

  return (
    <div>
      <div className="page-hero">
        <div className="page-hero-left">
          <button type="button" className="icon-btn" onClick={() => setActiveTab("/dashboard")}>
            <ArrowLeft size={16} />
          </button>
          <div className="hero-emblem">
            <FileText size={20} />
          </div>
          <div>
            <h1>Anaesthesia Records</h1>
            <p>Complete case documentation – pre, intra and post operative anaesthesia records</p>
          </div>
        </div>
        <div className="page-hero-right">
          <span className="live-clock">Record ID: {rec.recordId}</span>
          <button type="button" className="icon-btn" title="Previous Patient Record" onClick={goPrev}>
            <ChevronLeft size={16} />
          </button>
          <button type="button" className="icon-btn" title="Next Patient Record" onClick={goNext}>
            <ChevronRight size={16} />
          </button>
          <span className={`status ${rec.status === "Approved" ? "approved" : "ongoing"}`} style={{ padding: "6px 12px" }}>
            Record Status: {rec.status}
          </span>
        </div>
      </div>

      <PatientBanner
        items={[
          { Icon: Scissors, label: "Surgery", value: selectedPatient.surgery },
          { Icon: BedDouble, label: "OT Room", value: selectedPatient.otRoom || "OT - 01" },
          { Icon: Syringe, label: "Anaesthesia Type", value: `${selectedPatient.anaesthesiaType} Anaesthesia` },
          { Icon: Calendar, label: "Surgery Date", value: selectedPatient.date },
        ]}
      />

      {/* Action Bar */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 16, flexWrap: "wrap" }}>
        <div className="seg-tabs">
          {[
            ["Anaesthesia Record", "Anaesthesia Record", FileText],
            ["Amendment History", `Amendment History (${rec.amendments.length})`, History],
            ["Document Attachments", `Document Attachments (${rec.attachments.length})`, Paperclip],
            ["Audit Trail", "Audit Trail", ShieldCheck],
          ].map(([key, label, Icon]) => (
            <button key={key} type="button" className={tab === key ? "active" : ""} onClick={() => setTab(key)}>
              <Icon size={14} /> {label}
            </button>
          ))}
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <button type="button" className="btn" onClick={() => exportAnaesthesiaRecordPdf(selectedPatient, rec.recordId)}>
            <Download size={14} /> PDF Download
          </button>
          <button type="button" className="btn" onClick={() => window.print()}>
            <Printer size={14} /> Print Record
          </button>
          <button type="button" className="btn primary" onClick={() => setShowAmendForm((v) => !v)}>
            <Plus size={14} /> Add Amendment
          </button>
        </div>
      </div>

      {showAmendForm && (
        <form className="panel glossy-card" style={{ marginBottom: 16, display: "flex", gap: 10 }} onSubmit={handleAddAmendment}>
          <input
            className="input-ctrl"
            placeholder="Enter clinical amendment note..."
            value={amendText}
            onChange={(e) => setAmendText(e.target.value)}
          />
          <button type="submit" className="btn primary">Save Amendment</button>
        </form>
      )}

      {tab === "Anaesthesia Record" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 14 }}>
          <section className="panel glossy-card">
            <div className="panel-head"><h3>A. Pre-Operative Record</h3></div>
            <div className="compact-list">
              {[
                ["Patient Assessment", rec.preOp.assessment],
                ["Risk Classification", rec.preOp.risk],
                ["Anaesthesia Plan", rec.preOp.plan],
                ["Approval Details", rec.preOp.approval],
              ].map(([k, v]) => (
                <div key={k} className="compact-item" style={{ flexDirection: "column", alignItems: "flex-start", gap: 4 }}>
                  <small style={{ color: "#64748b", fontWeight: 600 }}>{k}</small>
                  <span style={{ fontSize: 12 }}>{v}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="panel glossy-card">
            <div className="panel-head"><h3>B. Intra-Operative Record</h3></div>
            <div className="compact-list">
              {[
                ["Anaesthesia Type", rec.intraOp.type],
                ["Medication Administration", rec.intraOp.meds],
                ["Vital Monitoring", rec.intraOp.vitalsSummary],
                ["Airway Management", rec.intraOp.airway],
                ["Fluid & Blood Loss", rec.intraOp.fluids],
                ["Procedure Notes", rec.intraOp.notes],
              ].map(([k, v]) => (
                <div key={k} className="compact-item" style={{ flexDirection: "column", alignItems: "flex-start", gap: 4 }}>
                  <small style={{ color: "#64748b", fontWeight: 600 }}>{k}</small>
                  <span style={{ fontSize: 12 }}>{v}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="panel glossy-card">
            <div className="panel-head"><h3>C. Post-Operative Record</h3></div>
            <div className="compact-list">
              {[
                ["Recovery Status", rec.postOp.recoveryStatus],
                ["Patient Condition", rec.postOp.condition],
                ["Pain Score (VAS)", rec.postOp.painScore],
                ["Complications", rec.postOp.complications],
                ["Recovery Instructions", rec.postOp.instructions],
                ["Transfer Details", rec.postOp.transfer],
              ].map(([k, v]) => (
                <div key={k} className="compact-item" style={{ flexDirection: "column", alignItems: "flex-start", gap: 4 }}>
                  <small style={{ color: "#64748b", fontWeight: 600 }}>{k}</small>
                  <span style={{ fontSize: 12 }}>{v}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="panel glossy-card">
            <div className="panel-head"><h3>D. Documentation</h3></div>
            <div className="compact-list">
              <div className="compact-item">
                <span style={{ color: "#64748b", fontSize: 12 }}>Anaesthesiologist</span>
                <strong>{selectedPatient.anaesthesiologist || "Dr. Aravind Kumar"}</strong>
              </div>
              <div className="compact-item">
                <span style={{ color: "#64748b", fontSize: 12 }}>Signature</span>
                <span style={{ fontFamily: "cursive", fontSize: 16, color: "#0e8ca3" }}>
                  {selectedPatient.anaesthesiologist || "Dr. Aravind"}
                </span>
              </div>
              <div className="compact-item">
                <span style={{ color: "#64748b", fontSize: 12 }}>Record Date &amp; Time</span>
                <strong>{selectedPatient.date}, 01:15 PM</strong>
              </div>
              <div className="compact-item">
                <span style={{ color: "#64748b", fontSize: 12 }}>Record Status</span>
                <span className={`status ${rec.status === "Approved" ? "approved" : "ongoing"}`}>{rec.status}</span>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 14 }}>
              <button type="button" className="btn" onClick={() => exportAnaesthesiaRecordPdf(selectedPatient, rec.recordId)}>
                <Download size={13} /> PDF Download
              </button>
              <button type="button" className="btn blue-solid" onClick={() => window.print()}>
                <Printer size={13} /> Print Record
              </button>
            </div>
          </section>
        </div>
      )}

      {tab === "Amendment History" && (
        <section className="panel glossy-card">
          <div className="panel-head">
            <h3><span className="panel-head-icon"><History size={14} /></span> Amendment History ({rec.amendments.length})</h3>
          </div>
          <div className="compact-list">
            {rec.amendments.map((am) => (
              <div key={am.id} className="compact-item">
                <div>
                  <strong style={{ display: "block", fontSize: 12.5 }}>{am.note}</strong>
                  <small style={{ color: "#64748b" }}>{am.author} · {am.date}</small>
                </div>
                <span className="status approved">Verified</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {tab === "Document Attachments" && (
        <section className="panel glossy-card">
          <div className="panel-head">
            <h3><span className="panel-head-icon"><Paperclip size={14} /></span> Document Attachments</h3>
          </div>
          <div className="compact-list">
            {rec.attachments.map((att) => (
              <div key={att.id} className="compact-item">
                <div>
                  <strong style={{ display: "block", fontSize: 12.5 }}>{att.name}</strong>
                  <small style={{ color: "#64748b" }}>{att.size} · Uploaded {att.date}</small>
                </div>
                <button type="button" className="btn sm" onClick={() => notify(`Downloaded ${att.name}`)}>
                  <Download size={12} /> Download
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {tab === "Audit Trail" && (
        <section className="panel glossy-card">
          <div className="panel-head">
            <h3><span className="panel-head-icon"><Activity size={14} /></span> Audit Trail</h3>
          </div>
          <div className="compact-list">
            {rec.auditTrail.map((log) => (
              <div key={log.id} className="compact-item">
                <div>
                  <strong style={{ display: "block", fontSize: 12.5 }}>{log.action}</strong>
                  <small style={{ color: "#64748b" }}>{log.user} · {log.time}</small>
                </div>
                <span className="status approved">Logged</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

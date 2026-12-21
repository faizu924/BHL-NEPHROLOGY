import React, { useState } from "react";
import {
  ArrowLeft,
  BedDouble,
  Building2,
  Calendar,
  Check,
  Edit3,
  Eye,
  FileText,
  Pill,
  Plus,
  Save,
  Scissors,
  Settings2,
  Syringe,
  Trash2,
} from "lucide-react";
import { useAnaesthesia } from "../context/AnaesthesiaContext";
import PatientBanner from "./PatientBanner";

export default function AnaesthesiaManagementView() {
  const { selectedPatient, selectedProfile, updateSelectedProfile, setActiveTab, addActivity, notify } = useAnaesthesia();
  const mgmt = selectedProfile.management;

  const [showAddMed, setShowAddMed] = useState(false);
  const [editingMedId, setEditingMedId] = useState(null);
  const [medForm, setMedForm] = useState({ drug: "", dosage: "", route: "IV", time: "10:20 AM", by: "Dr. Aravind Kumar", remarks: "" });
  const [equipmentOk, setEquipmentOk] = useState({ machine: true, ventilator: true, airway: true, monitoring: true });

  const updateMgmt = (patch) => {
    updateSelectedProfile((prev) => ({
      ...prev,
      management: { ...prev.management, ...patch },
    }));
  };

  const handleSaveMed = (e) => {
    e.preventDefault();
    if (!medForm.drug.trim() || !medForm.dosage.trim()) {
      notify("Enter drug name and dosage.");
      return;
    }
    if (editingMedId) {
      updateMgmt({
        medications: mgmt.medications.map((m) => (m.id === editingMedId ? { ...m, ...medForm } : m)),
      });
      notify(`Updated ${medForm.drug}`);
      setEditingMedId(null);
    } else {
      updateMgmt({
        medications: [...mgmt.medications, { id: Date.now(), ...medForm }],
      });
      notify(`Added ${medForm.drug} to ${selectedPatient.patientName}'s medication log`);
    }
    setMedForm({ drug: "", dosage: "", route: "IV", time: "10:20 AM", by: "Dr. Aravind Kumar", remarks: "" });
    setShowAddMed(false);
  };

  const startEditMed = (m) => {
    setEditingMedId(m.id);
    setMedForm({ drug: m.drug, dosage: m.dosage, route: m.route, time: m.time, by: m.by, remarks: m.remarks });
    setShowAddMed(true);
  };

  return (
    <div>
      <div className="page-hero">
        <div className="page-hero-left">
          <button type="button" className="icon-btn" onClick={() => setActiveTab("/dashboard")}>
            <ArrowLeft size={16} />
          </button>
          <div className="hero-emblem">
            <Syringe size={20} />
          </div>
          <div>
            <h1>Anaesthesia Management</h1>
            <p>Record and manage anaesthesia details, medications, equipment and clinical notes</p>
          </div>
        </div>
        <div className="page-hero-right">
          <span className="status ongoing" style={{ padding: "6px 12px" }}>Case Status: {selectedPatient.status || "In Progress"}</span>
          <span className="live-clock">OT Case ID: {selectedPatient.id}</span>
        </div>
      </div>

      <PatientBanner
        items={[
          { Icon: Building2, label: "Department", value: selectedPatient.department },
          { Icon: Scissors, label: "Surgery", value: selectedPatient.surgery },
          { Icon: BedDouble, label: "OT Room", value: selectedPatient.otRoom || "OT - 01" },
          { Icon: Calendar, label: "Surgery Date", value: selectedPatient.date },
        ]}
      />

      <div className="two-col-grid" style={{ marginBottom: 16 }}>
        {/* A. Anaesthesia Details */}
        <section className="panel glossy-card">
          <div className="panel-head">
            <h3><span className="panel-head-icon"><Syringe size={14} /></span> A. Anaesthesia Details</h3>
          </div>
          <div className="two-col-grid" style={{ gap: 12 }}>
            <div className="field-box">
              <label>Anaesthesia Type <em>*</em></label>
              <select className="select-ctrl" value={mgmt.anaesthesiaType} onChange={(e) => updateMgmt({ anaesthesiaType: e.target.value })}>
                <option>General Anaesthesia</option>
                <option>Spinal Anaesthesia</option>
                <option>Regional Anaesthesia</option>
                <option>Local / MAC</option>
              </select>
            </div>
            <div className="field-box">
              <label>Anaesthesia Technique <em>*</em></label>
              <select className="select-ctrl" value={mgmt.technique} onChange={(e) => updateMgmt({ technique: e.target.value })}>
                <option>IV &amp; Inhalational (Balanced)</option>
                <option>Total Intravenous (TIVA)</option>
                <option>Subarachnoid Block</option>
                <option>Ultrasound-Guided Nerve Block</option>
              </select>
            </div>
            <div className="field-box">
              <label>Planned Airway Management <em>*</em></label>
              <select className="select-ctrl" value={mgmt.airway} onChange={(e) => updateMgmt({ airway: e.target.value })}>
                <option>Endotracheal Intubation</option>
                <option>LMA (Supraglottic)</option>
                <option>Face Mask / Nasal Cannula</option>
              </select>
            </div>
            <div className="field-box">
              <label>Surgery Details</label>
              <input className="input-ctrl" readOnly value={selectedPatient.surgery} />
            </div>
            <div className="field-box">
              <label>Anaesthesia Start Time <em>*</em></label>
              <input className="input-ctrl" value={mgmt.startTime} onChange={(e) => updateMgmt({ startTime: e.target.value })} />
            </div>
            <div className="field-box">
              <label>Anaesthesia End Time <em>*</em></label>
              <input className="input-ctrl" value={mgmt.endTime} onChange={(e) => updateMgmt({ endTime: e.target.value })} />
            </div>
          </div>
        </section>

        {/* B. Medication Details */}
        <section className="panel glossy-card">
          <div className="panel-head">
            <h3><span className="panel-head-icon"><Pill size={14} /></span> B. Medication Details ({mgmt.medications.length})</h3>
            <button
              type="button"
              className="btn sm primary"
              onClick={() => {
                setEditingMedId(null);
                setMedForm({ drug: "", dosage: "", route: "IV", time: "10:20 AM", by: "Dr. Aravind Kumar", remarks: "" });
                setShowAddMed((v) => !v);
              }}
            >
              <Plus size={13} /> Add Medication
            </button>
          </div>

          {showAddMed && (
            <form onSubmit={handleSaveMed} style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr 0.8fr 1fr auto", gap: 8, marginBottom: 12 }}>
              <input className="input-ctrl" placeholder="Drug Name" value={medForm.drug} onChange={(e) => setMedForm({ ...medForm, drug: e.target.value })} />
              <input className="input-ctrl" placeholder="Dosage" value={medForm.dosage} onChange={(e) => setMedForm({ ...medForm, dosage: e.target.value })} />
              <select className="select-ctrl" value={medForm.route} onChange={(e) => setMedForm({ ...medForm, route: e.target.value })}>
                <option>IV</option>
                <option>Inhalation</option>
                <option>Intrathecal</option>
                <option>Perineural</option>
                <option>IM</option>
              </select>
              <input className="input-ctrl" placeholder="Remarks" value={medForm.remarks} onChange={(e) => setMedForm({ ...medForm, remarks: e.target.value })} />
              <button type="submit" className="btn sm primary">{editingMedId ? "Update" : "Add"}</button>
            </form>
          )}

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Drug Name</th>
                  <th>Dosage</th>
                  <th>Route</th>
                  <th>Time</th>
                  <th>Administered By</th>
                  <th>Remarks</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {mgmt.medications.map((m, idx) => (
                  <tr key={m.id}>
                    <td>{idx + 1}</td>
                    <td><strong>{m.drug}</strong></td>
                    <td>{m.dosage}</td>
                    <td>{m.route}</td>
                    <td>{m.time}</td>
                    <td>{m.by}</td>
                    <td>{m.remarks}</td>
                    <td>
                      <div style={{ display: "flex", gap: 4 }}>
                        <button type="button" className="btn sm" onClick={() => startEditMed(m)} title="Edit medication">
                          <Edit3 size={12} color="#0e8ca3" />
                        </button>
                        <button
                          type="button"
                          className="btn sm"
                          onClick={() => updateMgmt({ medications: mgmt.medications.filter((item) => item.id !== m.id) })}
                          title="Remove medication"
                        >
                          <Trash2 size={12} color="#e11d48" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <div className="two-col-grid">
        {/* C. Equipment Details */}
        <section className="panel glossy-card">
          <div className="panel-head">
            <h3><span className="panel-head-icon"><Settings2 size={14} /></span> C. Equipment Details</h3>
            <span style={{ fontSize: 11.5, fontWeight: 600, color: "#64748b" }}>Check Status</span>
          </div>
          <div style={{ display: "grid", gap: 11 }}>
            {[
              ["machine", "Anaesthesia Machine *", mgmt.machine, ["Dräger Fabius GS", "GE Datex-Ohmeda", "Mindray A7"]],
              ["ventilator", "Ventilator *", mgmt.ventilator, ["Dräger Evita V500", "Hamilton C3", "Maquet Servo-i"]],
              ["airwayEquip", "Airway Equipment *", mgmt.airwayEquip, ["Video Laryngoscope, LMA, ETT Set", "Standard Macintosh + ETT"]],
              ["monitoringEquip", "Monitoring Equipment *", mgmt.monitoringEquip, ["ECG, NIBP, SpO₂, ETCO₂, Temperature", "5-Lead ECG + Invasive BP"]],
            ].map(([key, label, val, opts]) => (
              <div key={key} style={{ display: "grid", gridTemplateColumns: "150px 1fr 78px", gap: 10, alignItems: "center" }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: "#334155" }}>{label}</label>
                <select className="select-ctrl" value={val} onChange={(e) => updateMgmt({ [key]: e.target.value })}>
                  {opts.map((o) => <option key={o}>{o}</option>)}
                </select>
                <button
                  type="button"
                  className={`status ${equipmentOk[key] ? "ok" : "pending"}`}
                  style={{ border: 0, justifyContent: "center", cursor: "pointer", padding: "6px 10px" }}
                  onClick={() => setEquipmentOk((p) => ({ ...p, [key]: !p[key] }))}
                >
                  <Check size={12} /> {equipmentOk[key] ? "OK" : "Check"}
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* D. Clinical Notes */}
        <section className="panel glossy-card">
          <div className="panel-head">
            <h3><span className="panel-head-icon"><FileText size={14} /></span> D. Clinical Notes</h3>
          </div>
          <div className="two-col-grid" style={{ gap: 11 }}>
            <div className="field-box">
              <label>Anaesthesia Procedure Notes <em>*</em></label>
              <textarea className="textarea-ctrl" value={mgmt.procedureNotes} onChange={(e) => updateMgmt({ procedureNotes: e.target.value })} />
            </div>
            <div className="field-box">
              <label>Special Precautions</label>
              <textarea className="textarea-ctrl" value={mgmt.precautions} onChange={(e) => updateMgmt({ precautions: e.target.value })} />
            </div>
            <div className="field-box">
              <label>Complications</label>
              <select className="select-ctrl" value={mgmt.complications} onChange={(e) => updateMgmt({ complications: e.target.value })}>
                <option>None</option>
                <option>Mild Hypotension (Managed)</option>
                <option>Transient Desaturation</option>
              </select>
            </div>
            <div className="field-box">
              <label>Additional Remarks</label>
              <textarea className="textarea-ctrl" value={mgmt.remarks} onChange={(e) => updateMgmt({ remarks: e.target.value })} />
            </div>
          </div>
        </section>
      </div>

      <div className="form-footer-bar">
        <button
          type="button"
          className="btn primary"
          onClick={() => {
            addActivity(`Anaesthesia saved – ${selectedPatient.patientName} (${selectedPatient.otRoom || "OT - 01"})`, "teal");
            notify(`Anaesthesia management saved for ${selectedPatient.patientName}.`);
          }}
        >
          <Save size={14} /> Save
        </button>
        <button
          type="button"
          className="btn blue-solid"
          onClick={() => {
            addActivity(`Anaesthesia updated – ${selectedPatient.patientName}`, "blue");
            notify(`Anaesthesia details updated for ${selectedPatient.patientName}.`);
          }}
        >
          Update
        </button>
        <button type="button" className="btn" onClick={() => setActiveTab("/patient-monitoring")}><Eye size={14} /> View Monitoring</button>
        <button type="button" className="btn coral-solid" onClick={() => setActiveTab("/dashboard")}>Cancel</button>
      </div>
    </div>
  );
}

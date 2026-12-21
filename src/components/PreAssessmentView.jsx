import React, { useMemo, useRef, useState } from "react";
import {
  Activity,
  ArrowLeft,
  Building2,
  Calendar,
  ClipboardCheck,
  Eye,
  FlaskConical,
  HeartPulse,
  Save,
  Scissors,
  ShieldCheck,
  UserCheck,
  X,
} from "lucide-react";
import { useAnaesthesia } from "../context/AnaesthesiaContext";
import { ANAESTHESIOLOGISTS } from "../data/mockData";
import PatientBanner from "./PatientBanner";

const STEPS = [
  "Patient History",
  "Physical Examination",
  "Airway Assessment",
  "Investigation Details",
  "Risk Assessment",
  "Final Assessment",
];

export default function PreAssessmentView() {
  const { selectedPatient, selectedProfile, updateSelectedProfile, setActiveTab, addActivity, notify } = useAnaesthesia();
  const [activeStep, setActiveStep] = useState("Patient History");
  const [reportModal, setReportModal] = useState(null);
  const [summaryModal, setSummaryModal] = useState(false);

  const sectionRefs = {
    "Patient History": useRef(null),
    "Physical Examination": useRef(null),
    "Airway Assessment": useRef(null),
    "Investigation Details": useRef(null),
    "Risk Assessment": useRef(null),
    "Final Assessment": useRef(null),
  };

  const a = selectedProfile.assessment;

  const updateAssessment = (patch) => {
    updateSelectedProfile((prev) => ({
      ...prev,
      assessment: { ...prev.assessment, ...patch },
    }));
  };

  const toggleCondition = (cond) => {
    const exists = a.conditions.includes(cond);
    updateAssessment({
      conditions: exists ? a.conditions.filter((c) => c !== cond) : [...a.conditions, cond],
    });
  };

  const bmi = useMemo(() => {
    const h = parseFloat(a.height) / 100;
    const w = parseFloat(a.weight);
    if (!h || !w) return "--";
    return (w / (h * h)).toFixed(1);
  }, [a.height, a.weight]);

  const handleStepClick = (step) => {
    setActiveStep(step);
    sectionRefs[step]?.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const handleSave = (label = "Saved") => {
    updateAssessment({ status: "Approved" });
    addActivity(`Assessment ${label.toLowerCase()} – ${selectedPatient.patientName}`, "blue");
    notify(`Pre-Anaesthesia Assessment ${label.toLowerCase()} (${a.decision}) for ${selectedPatient.patientName}`);
  };

  return (
    <div>
      <div className="page-hero">
        <div className="page-hero-left">
          <button type="button" className="icon-btn" onClick={() => setActiveTab("/dashboard")}>
            <ArrowLeft size={16} />
          </button>
          <div className="hero-emblem">
            <ClipboardCheck size={20} />
          </div>
          <div>
            <h1>Pre-Anaesthesia Assessment</h1>
            <p>Clinical evaluation and risk assessment before surgery</p>
          </div>
        </div>
        <div className="page-hero-right">
          <span className={`status ${a.status === "Approved" ? "approved" : "ongoing"}`} style={{ padding: "6px 12px" }}>
            Status: {a.status}
          </span>
          <span className="live-clock">Assessment ID: {a.id}</span>
        </div>
      </div>

      <PatientBanner
        items={[
          { Icon: Building2, label: "Department", value: selectedPatient.department },
          { Icon: Scissors, label: "Surgery", value: selectedPatient.surgery },
          { Icon: UserCheck, label: "Admission Type", value: "IP (Inpatient)" },
          { Icon: Calendar, label: "Admission Date", value: selectedPatient.date },
        ]}
      />

      <div style={{ display: "grid", gridTemplateColumns: "220px 1fr", gap: 16, alignItems: "start" }}>
        <aside className="panel glossy-card" style={{ padding: 10, position: "sticky", top: 16 }}>
          <div className="compact-list" style={{ gap: 6 }}>
            {STEPS.map((step) => (
              <button
                key={step}
                type="button"
                className="btn"
                style={{
                  justifyContent: "flex-start",
                  background: activeStep === step ? "linear-gradient(180deg, #eef9fc 0%, #e1f4fa 100%)" : undefined,
                  color: activeStep === step ? "#0e8ca3" : "#475569",
                  borderColor: activeStep === step ? "rgba(186, 229, 240, 0.95)" : undefined,
                }}
                onClick={() => handleStepClick(step)}
              >
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: activeStep === step ? "#0e8ca3" : "#cbd5e1" }} />
                {step}
              </button>
            ))}
          </div>
        </aside>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="two-col-grid">
            {/* A. Patient History */}
            <section ref={sectionRefs["Patient History"]} className="panel glossy-card">
              <div className="panel-head">
                <h3><span className="panel-head-icon"><ClipboardCheck size={14} /></span> A. Patient History</h3>
              </div>
              <div style={{ display: "grid", gap: 11 }}>
                <div className="two-col-grid">
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 600, color: "#475569", display: "block", marginBottom: 6 }}>
                      Previous Surgery History *
                    </label>
                    <div style={{ display: "flex", gap: 14 }}>
                      {["Yes", "No"].map((opt) => (
                        <label key={opt} className="check-pill">
                          <input type="radio" checked={a.prevSurgery === opt} onChange={() => updateAssessment({ prevSurgery: opt })} />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  <div className="field-box">
                    <label>If Yes, Details</label>
                    <input className="input-ctrl" value={a.prevSurgeryDetails} onChange={(e) => updateAssessment({ prevSurgeryDetails: e.target.value })} />
                  </div>
                </div>

                <div className="two-col-grid">
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 600, color: "#475569", display: "block", marginBottom: 6 }}>
                      Previous Anaesthesia History *
                    </label>
                    <div style={{ display: "flex", gap: 14 }}>
                      {["Yes", "No"].map((opt) => (
                        <label key={opt} className="check-pill">
                          <input type="radio" checked={a.prevAnaesthesia === opt} onChange={() => updateAssessment({ prevAnaesthesia: opt })} />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  <div className="field-box">
                    <label>If Yes, Details</label>
                    <input className="input-ctrl" placeholder="Enter details" value={a.prevAnaesthesiaDetails} onChange={(e) => updateAssessment({ prevAnaesthesiaDetails: e.target.value })} />
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: 11, fontWeight: 600, color: "#475569", display: "block", marginBottom: 6 }}>
                    Existing Medical Conditions
                  </label>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                    {["Diabetes", "Hypertension", "Asthma", "Heart Disease", "Others"].map((c) => (
                      <label key={c} className="check-pill">
                        <input type="checkbox" checked={a.conditions.includes(c)} onChange={() => toggleCondition(c)} />
                        <span>{c}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr 1fr", gap: 10 }}>
                  <div className="field-box">
                    <label>Current Medications</label>
                    <input className="input-ctrl" value={a.medications} onChange={(e) => updateAssessment({ medications: e.target.value })} />
                  </div>
                  <div className="field-box">
                    <label>Drug Allergies</label>
                    <input className="input-ctrl" value={a.allergies} onChange={(e) => updateAssessment({ allergies: e.target.value })} />
                  </div>
                  <div className="field-box">
                    <label>Family History</label>
                    <input className="input-ctrl" value={a.familyHistory} onChange={(e) => updateAssessment({ familyHistory: e.target.value })} />
                  </div>
                </div>
              </div>
            </section>

            {/* B. Physical Examination */}
            <section ref={sectionRefs["Physical Examination"]} className="panel glossy-card">
              <div className="panel-head">
                <h3><span className="panel-head-icon"><HeartPulse size={14} /></span> B. Physical Examination</h3>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 11 }}>
                <div className="field-box">
                  <label>Height (cm) <em>*</em></label>
                  <input className="input-ctrl" value={a.height} onChange={(e) => updateAssessment({ height: e.target.value })} />
                </div>
                <div className="field-box">
                  <label>Weight (kg) <em>*</em></label>
                  <input className="input-ctrl" value={a.weight} onChange={(e) => updateAssessment({ weight: e.target.value })} />
                </div>
                <div className="field-box">
                  <label>BMI</label>
                  <input className="input-ctrl" readOnly value={bmi} />
                </div>
                <div className="field-box">
                  <label>Blood Pressure (mmHg) <em>*</em></label>
                  <input className="input-ctrl" value={a.bp} onChange={(e) => updateAssessment({ bp: e.target.value })} />
                </div>
                <div className="field-box">
                  <label>Pulse Rate (bpm) <em>*</em></label>
                  <input className="input-ctrl" value={a.pulse} onChange={(e) => updateAssessment({ pulse: e.target.value })} />
                </div>
                <div className="field-box">
                  <label>Respiratory Rate (/min) <em>*</em></label>
                  <input className="input-ctrl" value={a.rr} onChange={(e) => updateAssessment({ rr: e.target.value })} />
                </div>
                <div className="field-box">
                  <label>Temperature (°C) <em>*</em></label>
                  <input className="input-ctrl" value={a.temp} onChange={(e) => updateAssessment({ temp: e.target.value })} />
                </div>
                <div className="field-box" style={{ gridColumn: "span 2" }}>
                  <label>Oxygen Saturation (SpO₂ %) <em>*</em></label>
                  <input className="input-ctrl" value={a.spo2} onChange={(e) => updateAssessment({ spo2: e.target.value })} />
                </div>
              </div>
            </section>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1.1fr 1fr", gap: 16 }}>
            {/* C. Airway Assessment */}
            <section ref={sectionRefs["Airway Assessment"]} className="panel glossy-card">
              <div className="panel-head">
                <h3><span className="panel-head-icon"><Activity size={14} /></span> C. Airway Assessment</h3>
              </div>
              <div className="two-col-grid" style={{ gap: 10 }}>
                <div className="field-box">
                  <label>Mallampati Classification <em>*</em></label>
                  <select className="select-ctrl" value={a.mallampati} onChange={(e) => updateAssessment({ mallampati: e.target.value })}>
                    <option>Class I</option>
                    <option>Class II</option>
                    <option>Class III</option>
                    <option>Class IV</option>
                  </select>
                </div>
                <div className="field-box">
                  <label>Mouth Opening (cm) <em>*</em></label>
                  <input className="input-ctrl" value={a.mouthOpening} onChange={(e) => updateAssessment({ mouthOpening: e.target.value })} />
                </div>
                <div className="field-box">
                  <label>Neck Movement <em>*</em></label>
                  <select className="select-ctrl" value={a.neckMovement} onChange={(e) => updateAssessment({ neckMovement: e.target.value })}>
                    <option>Normal</option>
                    <option>Restricted</option>
                  </select>
                </div>
                <div className="field-box">
                  <label>Dentition <em>*</em></label>
                  <select className="select-ctrl" value={a.dentition} onChange={(e) => updateAssessment({ dentition: e.target.value })}>
                    <option>Intact</option>
                    <option>Loose Teeth</option>
                    <option>Edentulous</option>
                  </select>
                </div>
              </div>
              <div className="two-col-grid" style={{ gap: 10, marginTop: 10 }}>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600, color: "#475569", display: "block", marginBottom: 6 }}>
                    Airway Difficulty History *
                  </label>
                  <div style={{ display: "flex", gap: 12 }}>
                    {["Yes", "No"].map((opt) => (
                      <label key={opt} className="check-pill">
                        <input type="radio" checked={a.airwayDifficulty === opt} onChange={() => updateAssessment({ airwayDifficulty: opt })} />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div className="field-box">
                  <label>If Yes, Details</label>
                  <input className="input-ctrl" placeholder="Enter details" value={a.airwayDetails} onChange={(e) => updateAssessment({ airwayDetails: e.target.value })} />
                </div>
              </div>
            </section>

            {/* D. Investigation Details */}
            <section ref={sectionRefs["Investigation Details"]} className="panel glossy-card">
              <div className="panel-head">
                <h3><span className="panel-head-icon"><FlaskConical size={14} /></span> D. Investigation Details</h3>
              </div>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Investigation</th>
                    <th>Result</th>
                    <th>Date</th>
                    <th>Report</th>
                  </tr>
                </thead>
                <tbody>
                  {a.investigations.map((inv) => (
                    <tr key={inv.name}>
                      <td>
                        <label className="check-pill">
                          <input type="checkbox" defaultChecked />
                          <span>{inv.name}</span>
                        </label>
                      </td>
                      <td>{inv.result}</td>
                      <td>{inv.date}</td>
                      <td>
                        <button type="button" className="btn sm" onClick={() => setReportModal(inv)}>
                          <Eye size={12} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            {/* E. Anaesthesia Risk Assessment */}
            <section ref={sectionRefs["Risk Assessment"]} className="panel glossy-card">
              <div className="panel-head">
                <h3><span className="panel-head-icon"><ShieldCheck size={14} /></span> E. Anaesthesia Risk Assessment</h3>
              </div>
              <div style={{ display: "grid", gap: 10 }}>
                <div className="two-col-grid" style={{ gap: 10 }}>
                  <div className="field-box">
                    <label>ASA Classification <em>*</em></label>
                    <select className="select-ctrl" value={a.asa} onChange={(e) => updateAssessment({ asa: e.target.value })}>
                      <option>ASA I</option>
                      <option>ASA II</option>
                      <option>ASA III</option>
                      <option>ASA IV</option>
                    </select>
                  </div>
                  <div className="field-box">
                    <label>Emergency Status <em>*</em></label>
                    <select className="select-ctrl" value={a.emergencyStatus} onChange={(e) => updateAssessment({ emergencyStatus: e.target.value })}>
                      <option>Elective</option>
                      <option>Emergency</option>
                    </select>
                  </div>
                </div>
                <div className="field-box">
                  <label>Functional Capacity <em>*</em></label>
                  <select className="select-ctrl" value={a.functionalCapacity} onChange={(e) => updateAssessment({ functionalCapacity: e.target.value })}>
                    <option>&gt; 4 METs (Good)</option>
                    <option>1 - 4 METs (Moderate)</option>
                    <option>&lt; 1 MET (Poor)</option>
                  </select>
                </div>
                <div className="field-box">
                  <label>Anaesthesia Risk Notes</label>
                  <textarea className="textarea-ctrl" value={a.riskNotes} onChange={(e) => updateAssessment({ riskNotes: e.target.value })} />
                </div>
              </div>
            </section>
          </div>

          {/* F. Final Assessment */}
          <section ref={sectionRefs["Final Assessment"]} className="panel glossy-card">
            <div className="panel-head">
              <h3>F. Final Assessment</h3>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 0.9fr 1fr 1.3fr 1.3fr 1fr", gap: 11 }}>
              <div className="field-box">
                <label>Anaesthesiologist Name <em>*</em></label>
                <select className="select-ctrl" value={a.signature} onChange={(e) => updateAssessment({ signature: e.target.value })}>
                  {ANAESTHESIOLOGISTS.map((doc) => <option key={doc} value={doc}>{doc}</option>)}
                </select>
              </div>
              <div className="field-box">
                <label>Assessment Date <em>*</em></label>
                <input type="date" className="input-ctrl" defaultValue="2026-12-21" />
              </div>
              <div className="field-box">
                <label>Fitness / Risk Decision <em>*</em></label>
                <select className="select-ctrl" value={a.decision} onChange={(e) => updateAssessment({ decision: e.target.value })}>
                  <option>Fit for Anaesthesia</option>
                  <option>High Risk Consent Required</option>
                  <option>Deferred for Optimization</option>
                  <option>Pending Optimization</option>
                </select>
              </div>
              <div className="field-box">
                <label>Additional Recommendations</label>
                <input className="input-ctrl" value={a.recommendations} onChange={(e) => updateAssessment({ recommendations: e.target.value })} />
              </div>
              <div className="field-box">
                <label>Clinical Notes <em>*</em></label>
                <input className="input-ctrl" value={a.clinicalNotes} onChange={(e) => updateAssessment({ clinicalNotes: e.target.value })} />
              </div>
              <div className="field-box">
                <label>Digital Signature <em>*</em></label>
                <input
                  className="input-ctrl"
                  style={{ fontFamily: "cursive", fontSize: 15, color: "#0e8ca3" }}
                  value={a.signature}
                  onChange={(e) => updateAssessment({ signature: e.target.value })}
                />
              </div>
            </div>
          </section>

          <div className="form-footer-bar">
            <button type="button" className="btn primary" onClick={() => handleSave("Saved")}><Save size={14} /> Save</button>
            <button type="button" className="btn blue-solid" onClick={() => handleSave("Updated")}>Update</button>
            <button type="button" className="btn" onClick={() => setSummaryModal(true)}><Eye size={14} /> View Details</button>
            <button type="button" className="btn coral-solid" onClick={() => setActiveTab("/dashboard")}>Cancel</button>
          </div>
        </div>
      </div>

      {reportModal && (
        <div className="modal-backdrop" onClick={() => setReportModal(null)}>
          <div className="glossy-card modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="panel-head">
              <h3>{reportModal.name} Report — {selectedPatient.patientName}</h3>
              <button type="button" className="icon-btn" onClick={() => setReportModal(null)}><X size={15} /></button>
            </div>
            <div className="compact-list">
              <div className="compact-item"><span>Patient UHID</span><strong>{selectedPatient.uhid}</strong></div>
              <div className="compact-item"><span>Investigation</span><strong>{reportModal.name}</strong></div>
              <div className="compact-item"><span>Result</span><strong>{reportModal.result}</strong></div>
              <div className="compact-item"><span>Report Date</span><strong>{reportModal.date}</strong></div>
              <div className="compact-item"><span>Verification</span><span className="status approved">Lab Verified</span></div>
            </div>
          </div>
        </div>
      )}

      {summaryModal && (
        <div className="modal-backdrop" onClick={() => setSummaryModal(false)}>
          <div className="glossy-card modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="panel-head">
              <h3>Assessment Summary — {selectedPatient.patientName}</h3>
              <button type="button" className="icon-btn" onClick={() => setSummaryModal(false)}><X size={15} /></button>
            </div>
            <div className="compact-list">
              <div className="compact-item"><span>Assessment ID</span><strong>{a.id}</strong></div>
              <div className="compact-item"><span>ASA Classification</span><strong>{a.asa}</strong></div>
              <div className="compact-item"><span>Mallampati / Airway</span><strong>{a.mallampati} ({a.neckMovement})</strong></div>
              <div className="compact-item"><span>Vitals / BMI</span><strong>BP {a.bp} | HR {a.pulse} | SpO₂ {a.spo2}% | BMI {bmi}</strong></div>
              <div className="compact-item"><span>Decision</span><span className="status approved">{a.decision}</span></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useMemo, useState } from "react";
import { ArrowLeft, Eye, HeartPulse, Save, Scissors, User, UserPlus } from "lucide-react";
import { useAnaesthesia } from "../context/AnaesthesiaContext";
import { SURGEONS } from "../data/mockData";

const COMORBIDITIES = ["Diabetes", "Hypertension", "Asthma", "Heart Disease", "COPD", "Renal Disease", "Liver Disease", "Others"];

export default function PatientRegistrationView() {
  const { registerPatient, setActiveTab, notify } = useAnaesthesia();
  const [form, setForm] = useState({
    patientName: "",
    dob: "",
    gender: "",
    mobile: "",
    bloodGroup: "",
    address: "",
    comorbidities: [],
    allergies: "",
    medications: "",
    prevHistory: "",
    department: "Anaesthesiology",
    doctorName: "",
    diagnosis: "",
    surgeryName: "",
    surgeryType: "",
    admissionType: "IP (Inpatient)",
    admissionDate: "2026-12-21",
    surgeryDate: "2026-12-21",
  });

  const computedAge = useMemo(() => {
    if (!form.dob) return "--";
    const diff = Date.now() - new Date(form.dob).getTime();
    const age = Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000));
    return age >= 0 ? `${age} Yrs` : "--";
  }, [form.dob]);

  const toggleComorbidity = (item) => {
    setForm((prev) => ({
      ...prev,
      comorbidities: prev.comorbidities.includes(item)
        ? prev.comorbidities.filter((c) => c !== item)
        : [...prev.comorbidities, item],
    }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.patientName.trim()) {
      notify("Please enter Patient Name before saving.");
      return;
    }
    registerPatient({ ...form, age: parseInt(computedAge, 10) || 35 });
    setActiveTab("assessment");
  };

  return (
    <div>
      <div className="page-hero">
        <div className="page-hero-left">
          <button type="button" className="icon-btn" onClick={() => setActiveTab("dashboard")}>
            <ArrowLeft size={16} />
          </button>
          <div className="hero-emblem">
            <UserPlus size={20} />
          </div>
          <div>
            <h1>Anaesthesiology – Patient Registration</h1>
            <p>Register a new patient for anaesthesia assessment and surgery</p>
          </div>
        </div>
        <div className="page-hero-right">
          <span className="status scheduled" style={{ padding: "7px 12px", fontSize: 12 }}>
            UHID: Will be auto-generated
          </span>
        </div>
      </div>

      <form onSubmit={handleSave}>
        <div style={{ display: "grid", gridTemplateColumns: "2.1fr 1fr", gap: 16, alignItems: "start" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {/* Patient Information */}
            <section className="panel glossy-card">
              <div className="panel-head">
                <h3>
                  <span className="panel-head-icon"><User size={15} /></span>
                  Patient Information
                </h3>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: 12 }}>
                <div className="field-box">
                  <label>Patient ID / UHID <em>*</em></label>
                  <input className="input-ctrl" readOnly value="Auto Generate" />
                </div>
                <div className="field-box">
                  <label>Patient Name <em>*</em></label>
                  <input
                    className="input-ctrl"
                    placeholder="Enter patient name"
                    value={form.patientName}
                    onChange={(e) => setForm({ ...form, patientName: e.target.value })}
                  />
                </div>
                <div className="field-box">
                  <label>Date of Birth <em>*</em></label>
                  <input
                    type="date"
                    className="input-ctrl"
                    value={form.dob}
                    onChange={(e) => setForm({ ...form, dob: e.target.value })}
                  />
                </div>
                <div className="field-box">
                  <label>Age</label>
                  <input className="input-ctrl" readOnly value={computedAge} />
                </div>
                <div className="field-box">
                  <label>Gender <em>*</em></label>
                  <select className="select-ctrl" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                    <option value="">Select gender</option>
                    <option>Female</option>
                    <option>Male</option>
                    <option>Other</option>
                  </select>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 2fr", gap: 12, marginTop: 12 }}>
                <div className="field-box">
                  <label>Mobile Number <em>*</em></label>
                  <input
                    className="input-ctrl"
                    placeholder="Enter mobile number"
                    value={form.mobile}
                    onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                  />
                </div>
                <div className="field-box">
                  <label>Blood Group <em>*</em></label>
                  <select className="select-ctrl" value={form.bloodGroup} onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}>
                    <option value="">Select blood group</option>
                    {["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"].map((bg) => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>
                <div className="field-box">
                  <label>Address <em>*</em></label>
                  <input
                    className="input-ctrl"
                    placeholder="Enter complete address"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                  />
                </div>
              </div>
            </section>

            {/* Clinical & Medical History */}
            <section className="panel glossy-card">
              <div className="panel-head">
                <h3>
                  <span className="panel-head-icon"><HeartPulse size={15} /></span>
                  Clinical &amp; Medical History
                </h3>
              </div>
              <div className="two-col-grid">
                <div>
                  <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: "#475569", marginBottom: 8 }}>
                    Known Comorbidities
                  </label>
                  <div className="check-grid">
                    {COMORBIDITIES.map((item) => (
                      <label key={item} className="check-pill">
                        <input
                          type="checkbox"
                          checked={form.comorbidities.includes(item)}
                          onChange={() => toggleComorbidity(item)}
                        />
                        <span>{item}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div className="field-box">
                  <label>Allergies (Drug / Food / Anaesthesia)</label>
                  <textarea
                    className="textarea-ctrl"
                    placeholder="Enter allergy details"
                    value={form.allergies}
                    onChange={(e) => setForm({ ...form, allergies: e.target.value })}
                  />
                </div>
                <div className="field-box">
                  <label>Current Medications</label>
                  <input
                    className="input-ctrl"
                    placeholder="Enter current medications"
                    value={form.medications}
                    onChange={(e) => setForm({ ...form, medications: e.target.value })}
                  />
                </div>
                <div className="field-box">
                  <label>Previous Surgery / Anaesthesia History</label>
                  <input
                    className="input-ctrl"
                    placeholder="Enter details (if any)"
                    value={form.prevHistory}
                    onChange={(e) => setForm({ ...form, prevHistory: e.target.value })}
                  />
                </div>
              </div>
            </section>

            {/* Surgery & Admission Information */}
            <section className="panel glossy-card">
              <div className="panel-head">
                <h3>
                  <span className="panel-head-icon"><Scissors size={15} /></span>
                  Surgery &amp; Admission Information
                </h3>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 12 }}>
                <div className="field-box">
                  <label>Department <em>*</em></label>
                  <select className="select-ctrl" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>
                    <option>Anaesthesiology</option>
                    <option>General Surgery</option>
                    <option>Orthopaedics</option>
                    <option>ENT Surgery</option>
                  </select>
                </div>
                <div className="field-box">
                  <label>Doctor Name <em>*</em></label>
                  <select className="select-ctrl" value={form.doctorName} onChange={(e) => setForm({ ...form, doctorName: e.target.value })}>
                    <option value="">Select doctor</option>
                    {SURGEONS.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div className="field-box">
                  <label>Diagnosis <em>*</em></label>
                  <input
                    className="input-ctrl"
                    placeholder="Enter diagnosis"
                    value={form.diagnosis}
                    onChange={(e) => setForm({ ...form, diagnosis: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr 1.2fr 1fr 1fr", gap: 12, marginTop: 12 }}>
                <div className="field-box">
                  <label>Surgery Name <em>*</em></label>
                  <input
                    className="input-ctrl"
                    placeholder="Enter surgery name"
                    value={form.surgeryName}
                    onChange={(e) => setForm({ ...form, surgeryName: e.target.value })}
                  />
                </div>
                <div className="field-box">
                  <label>Anaesthesia Type <em>*</em></label>
                  <select className="select-ctrl" value={form.surgeryType} onChange={(e) => setForm({ ...form, surgeryType: e.target.value })}>
                    <option value="">Select type</option>
                    <option>General</option>
                    <option>Spinal</option>
                    <option>Regional</option>
                    <option>Local</option>
                  </select>
                </div>
                <div className="field-box">
                  <label>Admission Type <em>*</em></label>
                  <div style={{ display: "flex", gap: 12, alignItems: "center", height: 36 }}>
                    {["OP (Outpatient)", "IP (Inpatient)"].map((type) => (
                      <label key={type} className="check-pill">
                        <input
                          type="radio"
                          name="admissionType"
                          checked={form.admissionType === type}
                          onChange={() => setForm({ ...form, admissionType: type })}
                        />
                        <span>{type}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div className="field-box">
                  <label>Admission Date <em>*</em></label>
                  <input type="date" className="input-ctrl" value={form.admissionDate} onChange={(e) => setForm({ ...form, admissionDate: e.target.value })} />
                </div>
                <div className="field-box">
                  <label>Surgery Planned Date <em>*</em></label>
                  <input type="date" className="input-ctrl" value={form.surgeryDate} onChange={(e) => setForm({ ...form, surgeryDate: e.target.value })} />
                </div>
              </div>
            </section>
          </div>

          {/* Right Summary Sidebar */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <section className="panel glossy-card">
              <div className="panel-head">
                <h3>Registration Summary</h3>
              </div>
              <div className="compact-list">
                {[
                  ["UHID", "Auto-generated"],
                  ["Patient Name", form.patientName || "-"],
                  ["Age / Gender", `${computedAge} / ${form.gender || "-"}`],
                  ["Blood Group", form.bloodGroup || "-"],
                  ["Admission Type", form.admissionType],
                  ["Department", form.department],
                ].map(([k, v]) => (
                  <div key={k} className="compact-item">
                    <span style={{ color: "#64748b", fontSize: 12 }}>{k}</span>
                    <strong style={{ fontSize: 12.5 }}>{v}</strong>
                  </div>
                ))}
              </div>
            </section>

            <section className="panel glossy-card">
              <div className="panel-head">
                <h3>Surgery Details</h3>
              </div>
              <div className="compact-list">
                {[
                  ["Surgery Name", form.surgeryName || "-"],
                  ["Surgery Type", form.surgeryType || "-"],
                  ["Planned Date", form.surgeryDate || "-"],
                  ["Anaesthesia Type", form.surgeryType || "-"],
                ].map(([k, v]) => (
                  <div key={k} className="compact-item">
                    <span style={{ color: "#64748b", fontSize: 12 }}>{k}</span>
                    <strong style={{ fontSize: 12.5 }}>{v}</strong>
                  </div>
                ))}
                <div className="compact-item">
                  <span style={{ color: "#64748b", fontSize: 12 }}>Status</span>
                  <span className="status ongoing">New</span>
                </div>
              </div>
            </section>
          </div>
        </div>

        <div className="form-footer-bar">
          <button type="submit" className="btn primary"><Save size={14} /> Save &amp; Proceed</button>
          <button type="button" className="btn blue-solid" onClick={() => notify("Patient registration updated")}>Update</button>
          <button type="button" className="btn" onClick={() => setActiveTab("assessment")}><Eye size={14} /> View Details</button>
          <button type="button" className="btn coral-solid" onClick={() => setActiveTab("dashboard")}>Cancel</button>
        </div>
      </form>
    </div>
  );
}

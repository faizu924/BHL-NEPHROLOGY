import React, { useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  BedDouble,
  CheckCircle2,
  ClipboardList,
  Clock,
  Eye,
  HeartPulse,
  Plus,
  Scissors,
  Syringe,
  TrendingUp,
} from "lucide-react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useAnaesthesia } from "../context/AnaesthesiaContext";
import PatientBanner from "./PatientBanner";

export default function PatientMonitoringView() {
  const { selectedPatient, selectedProfile, updateSelectedProfile, setActiveTab, notify } = useAnaesthesia();
  const vitals = selectedProfile.vitals;
  const alerts = selectedProfile.alerts;

  const [subTab, setSubTab] = useState("Monitoring");
  const [chartTab, setChartTab] = useState("Vital Signs Trend");
  const [alertFilter, setAlertFilter] = useState("All");

  const [form, setForm] = useState({
    hr: "78",
    bp: "128 / 82",
    spo2: "98",
    rr: "16",
    temp: "36.6",
    etco2: "34",
    ecg: "Normal Sinus Rhythm",
    remarks: "Vitals stable, no significant changes.",
  });

  const activeAlertsCount = alerts.filter((a) => a.status === "Active").length;

  const handleRecordVitals = (e) => {
    e.preventDefault();
    const nowTime = new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
    const [sysStr, diaStr] = form.bp.split("/").map((v) => v.trim());
    const newRow = {
      time: nowTime,
      hr: Number(form.hr) || 78,
      bp: form.bp,
      sys: Number(sysStr) || 128,
      dia: Number(diaStr) || 82,
      spo2: Number(form.spo2) || 98,
      rr: Number(form.rr) || 16,
      temp: Number(form.temp) || 36.6,
      etco2: Number(form.etco2) || 34,
      ecg: form.ecg === "Normal Sinus Rhythm" ? "NSR" : form.ecg,
      by: "Nurse Priya",
      remarks: form.remarks || "Stable",
    };
    updateSelectedProfile((prev) => ({
      ...prev,
      vitals: [...prev.vitals, newRow],
    }));
    notify(`Recorded vitals for ${selectedPatient.patientName} at ${nowTime}`);
  };

  const resolveAlert = (id) => {
    updateSelectedProfile((prev) => ({
      ...prev,
      alerts: prev.alerts.map((a) => (a.id === id ? { ...a, status: "Resolved" } : a)),
    }));
    notify("Alert marked as Resolved");
  };

  const filteredAlerts = alerts.filter((a) => alertFilter === "All" || a.status === alertFilter);

  return (
    <div>
      <div className="page-hero">
        <div className="page-hero-left">
          <button type="button" className="icon-btn" onClick={() => setActiveTab("/dashboard")}>
            <ArrowLeft size={16} />
          </button>
          <div className="hero-emblem">
            <Activity size={20} />
          </div>
          <div>
            <h1>Patient Monitoring</h1>
            <p>Real-time and intra-operative monitoring of patient vitals</p>
          </div>
        </div>
        <div className="page-hero-right">
          <span className="status ongoing" style={{ padding: "6px 12px" }}>Monitoring Status: {selectedPatient.status || "Ongoing"}</span>
          <span className="live-clock">Surgery ID: {selectedPatient.id}</span>
        </div>
      </div>

      <PatientBanner
        items={[
          { Icon: Scissors, label: "Surgery", value: selectedPatient.surgery },
          { Icon: Syringe, label: "Anaesthesia Type", value: `${selectedPatient.anaesthesiaType} Anaesthesia` },
          { Icon: BedDouble, label: "OT Room", value: selectedPatient.otRoom || "OT - 01" },
          { Icon: Clock, label: "Start Time", value: selectedPatient.time || "10:00 AM" },
        ]}
      />

      {/* Sub-navigation tabs */}
      <div style={{ marginBottom: 14 }}>
        <div className="seg-tabs">
          {[
            ["Monitoring", "Monitoring", Activity],
            ["Monitoring Records", "Monitoring Records", ClipboardList],
            ["Trends & Charts", "Trends & Charts", TrendingUp],
            ["Alerts", `Alerts (${activeAlertsCount})`, AlertTriangle],
          ].map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              className={subTab === key ? "active" : ""}
              onClick={() => setSubTab(key)}
            >
              <Icon size={14} />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Top Row: Record Vitals + Real-Time Chart */}
      {(subTab === "Monitoring" || subTab === "Trends & Charts") && (
        <div
          className={subTab === "Trends & Charts" ? "" : "two-col-grid"}
          style={{ marginBottom: 16 }}
        >
          {subTab === "Monitoring" && (
            <form className="panel glossy-card" onSubmit={handleRecordVitals}>
              <div className="panel-head">
                <h3><span className="panel-head-icon"><HeartPulse size={14} /></span> A. Record Vital Signs</h3>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 }}>
                <div className="field-box">
                  <label>Heart Rate (BPM) <em>*</em></label>
                  <input className="input-ctrl" value={form.hr} onChange={(e) => setForm({ ...form, hr: e.target.value })} />
                </div>
                <div className="field-box">
                  <label>Blood Pressure (mmHg) <em>*</em></label>
                  <input className="input-ctrl" value={form.bp} onChange={(e) => setForm({ ...form, bp: e.target.value })} />
                </div>
                <div className="field-box">
                  <label>SpO₂ (%) <em>*</em></label>
                  <input className="input-ctrl" value={form.spo2} onChange={(e) => setForm({ ...form, spo2: e.target.value })} />
                </div>
                <div className="field-box">
                  <label>Resp. Rate (/min) <em>*</em></label>
                  <input className="input-ctrl" value={form.rr} onChange={(e) => setForm({ ...form, rr: e.target.value })} />
                </div>
                <div className="field-box">
                  <label>Temperature (°C) <em>*</em></label>
                  <input className="input-ctrl" value={form.temp} onChange={(e) => setForm({ ...form, temp: e.target.value })} />
                </div>
                <div className="field-box">
                  <label>ETCO₂ (mmHg) <em>*</em></label>
                  <input className="input-ctrl" value={form.etco2} onChange={(e) => setForm({ ...form, etco2: e.target.value })} />
                </div>
                <div className="field-box" style={{ gridColumn: "span 2" }}>
                  <label>ECG Rhythm <em>*</em></label>
                  <select className="select-ctrl" value={form.ecg} onChange={(e) => setForm({ ...form, ecg: e.target.value })}>
                    <option>Normal Sinus Rhythm</option>
                    <option>Sinus Tachycardia</option>
                    <option>Sinus Bradycardia</option>
                  </select>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 10, alignItems: "end", marginTop: 12 }}>
                <div className="field-box">
                  <label>Clinical Remarks</label>
                  <input className="input-ctrl" value={form.remarks} onChange={(e) => setForm({ ...form, remarks: e.target.value })} />
                </div>
                <button type="submit" className="btn primary" style={{ height: 36 }}>
                  <Plus size={14} /> Record Vitals
                </button>
              </div>
            </form>
          )}

          <section className="panel glossy-card">
            <div className="panel-head">
              <h3><span className="panel-head-icon"><TrendingUp size={14} /></span> C. Monitoring Chart (Real-time Trends)</h3>
              <div className="seg-tabs">
                {["Vital Signs Trend", "Blood Pressure", "Heart Rate", "SpO₂"].map((t) => (
                  <button key={t} type="button" className={chartTab === t ? "active" : ""} onClick={() => setChartTab(t)}>
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ width: "100%", height: subTab === "Trends & Charts" ? 320 : 220 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={vitals} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="time" tick={{ fontSize: 11, fill: "#64748b" }} />
                  <YAxis tick={{ fontSize: 11, fill: "#64748b" }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  {(chartTab === "Vital Signs Trend" || chartTab === "Heart Rate") && (
                    <Line type="monotone" dataKey="hr" name="Heart Rate (BPM)" stroke="#7c3aed" strokeWidth={2.2} dot={{ r: 3.5 }} />
                  )}
                  {(chartTab === "Vital Signs Trend" || chartTab === "SpO₂") && (
                    <Line type="monotone" dataKey="spo2" name="SpO₂ (%)" stroke="#2563eb" strokeWidth={2.2} dot={{ r: 3.5 }} />
                  )}
                  {chartTab === "Vital Signs Trend" && (
                    <>
                      <Line type="monotone" dataKey="rr" name="Resp. Rate (/min)" stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} />
                      <Line type="monotone" dataKey="temp" name="Temp (°C)" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} />
                    </>
                  )}
                  {chartTab === "Blood Pressure" && (
                    <>
                      <Line type="monotone" dataKey="sys" name="Systolic (mmHg)" stroke="#0e8ca3" strokeWidth={2.2} dot={{ r: 3.5 }} />
                      <Line type="monotone" dataKey="dia" name="Diastolic (mmHg)" stroke="#e65093" strokeWidth={2.2} dot={{ r: 3.5 }} />
                    </>
                  )}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>
      )}

      {/* Bottom Row: Monitoring Records + Monitoring Alerts */}
      {(subTab === "Monitoring" || subTab === "Monitoring Records" || subTab === "Alerts") && (
        <div className={subTab === "Monitoring" ? "two-col-grid" : ""}>
          {(subTab === "Monitoring" || subTab === "Monitoring Records") && (
            <section className="panel glossy-card">
              <div className="panel-head">
                <h3><span className="panel-head-icon"><ClipboardList size={14} /></span> B. Monitoring Records ({vitals.length})</h3>
              </div>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Time</th>
                      <th>HR</th>
                      <th>BP (mmHg)</th>
                      <th>SpO₂</th>
                      <th>RR</th>
                      <th>Temp</th>
                      <th>ETCO₂</th>
                      <th>ECG</th>
                      <th>Recorded By</th>
                      <th>Remarks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {vitals.map((v, i) => (
                      <tr key={`${v.time}-${i}`}>
                        <td style={{ fontWeight: 600 }}>{v.time}</td>
                        <td>{v.hr}</td>
                        <td>{v.bp}</td>
                        <td>{v.spo2}%</td>
                        <td>{v.rr}</td>
                        <td>{v.temp}</td>
                        <td>{v.etco2}</td>
                        <td>{v.ecg}</td>
                        <td>{v.by}</td>
                        <td>{v.remarks}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {(subTab === "Monitoring" || subTab === "Alerts") && (
            <section className="panel glossy-card">
              <div className="panel-head">
                <h3><span className="panel-head-icon"><AlertTriangle size={14} /></span> D. Monitoring Alerts</h3>
                <div className="seg-tabs">
                  {["All", "Active", "Resolved"].map((f) => (
                    <button key={f} type="button" className={alertFilter === f ? "active" : ""} onClick={() => setAlertFilter(f)}>
                      {f} {f === "Active" ? `(${activeAlertsCount})` : ""}
                    </button>
                  ))}
                </div>
              </div>

              <div className="compact-list">
                {filteredAlerts.map((al) => (
                  <div
                    key={al.id}
                    className="compact-item"
                    style={{
                      background: al.status === "Active" ? "rgba(255, 241, 245, 0.85)" : "rgba(240, 253, 247, 0.85)",
                      borderColor: al.status === "Active" ? "#fecdd3" : "#bbf7d0",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      {al.status === "Active" ? <AlertTriangle size={17} color="#e11d48" /> : <CheckCircle2 size={17} color="#159957" />}
                      <div>
                        <strong style={{ display: "block", fontSize: 12.5 }}>{al.title}</strong>
                        <small style={{ color: "#475569", fontSize: 11.5 }}>{al.detail}</small>
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span className={`status ${al.status.toLowerCase()}`}>{al.status}</span>
                      {al.status === "Active" ? (
                        <button type="button" className="btn sm" onClick={() => resolveAlert(al.id)}>
                          <Eye size={12} /> Resolve
                        </button>
                      ) : (
                        <button type="button" className="btn sm" onClick={() => notify(al.detail)}>
                          <Eye size={12} /> View
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

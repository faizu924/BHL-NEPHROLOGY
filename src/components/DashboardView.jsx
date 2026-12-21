import React, { useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowRight,
  BedDouble,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  Clock,
  FileText,
  HeartPulse,
  Plus,
  Search,
  Stethoscope,
  Syringe,
  UserPlus,
  Users,
} from "lucide-react";
import { useAnaesthesia } from "../context/AnaesthesiaContext";
import { ANAESTHESIOLOGISTS, OT_ROOMS, RECENT_RECORDS } from "../data/mockData";

export function StatusBadge({ value }) {
  const norm = (value || "").toLowerCase().replace(/\s+/g, "-");
  return <span className={`status ${norm}`}>{value}</span>;
}

export default function DashboardView() {
  const {
    surgeries,
    recentRecords,
    pendingAssessments,
    activities,
    setActiveTab,
    setSelectedPatient,
  } = useAnaesthesia();

  const [search, setSearch] = useState("");
  const [uhidFilter, setUhidFilter] = useState("");
  const [anaesthFilter, setAnaesthFilter] = useState("All");
  const [roomFilter, setRoomFilter] = useState("All");
  const [nowText, setNowText] = useState(() =>
    new Date().toLocaleString("en-IN", {
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setNowText(
        new Date().toLocaleString("en-IN", {
          weekday: "long",
          day: "2-digit",
          month: "long",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const filteredSurgeries = useMemo(() => {
    return surgeries.filter((s) => {
      const q = search.trim().toLowerCase();
      const uq = uhidFilter.trim().toLowerCase();
      const matchSearch =
        !q ||
        s.patientName.toLowerCase().includes(q) ||
        s.surgery.toLowerCase().includes(q) ||
        s.uhid.toLowerCase().includes(q);
      const matchUhid = !uq || s.uhid.toLowerCase().includes(uq);
      const matchAnaesth = anaesthFilter === "All" || s.anaesthesiologist === anaesthFilter;
      const matchRoom = roomFilter === "All" || s.otRoom === roomFilter;
      return matchSearch && matchUhid && matchAnaesth && matchRoom;
    });
  }, [surgeries, search, uhidFilter, anaesthFilter, roomFilter]);

  const ongoingCount = surgeries.filter((s) => s.status === "Ongoing").length;
  const completedCount = surgeries.filter((s) => s.status === "Completed").length;
  const upcomingList = surgeries.filter((s) => s.status === "Upcoming");

  const kpis = [
    { label: "Total Patients", val: "1,248", Icon: Users, color: "purple", tint: "kpi-gloss-lavender" },
    { label: "Today's Surgeries", val: String(surgeries.length).padStart(2, "0"), Icon: Syringe, color: "blue", tint: "kpi-gloss-blue" },
    { label: "Pending Assessments", val: String(pendingAssessments.length + 15).padStart(2, "0"), Icon: ClipboardList, color: "purple", tint: "kpi-gloss-lavender" },
    { label: "Approved Patients", val: "96", Icon: CheckCircle2, color: "teal", tint: "kpi-gloss-teal" },
    { label: "Ongoing Surgeries", val: String(ongoingCount).padStart(2, "0"), Icon: HeartPulse, color: "green", tint: "kpi-gloss-mint" },
    { label: "Completed Surgeries", val: String(completedCount + 20).padStart(2, "0"), Icon: CheckCircle2, color: "amber", tint: "kpi-gloss-amber" },
    { label: "Recovery Patients", val: "08", Icon: BedDouble, color: "rose", tint: "kpi-gloss-rose" },
  ];

  const openPatientFlow = (row, tab) => {
    setSelectedPatient(row);
    setActiveTab(tab);
  };

  return (
    <div>
      {/* Hero */}
      <div className="page-hero">
        <div className="page-hero-left">
          <div className="hero-emblem">
            <Stethoscope size={21} />
          </div>
          <div>
            <h1>Anaesthesiology Dashboard</h1>
            <p>Anaesthesia care, OT management and peri-operative monitoring</p>
          </div>
        </div>
        <div className="page-hero-right">
          <div className="live-clock">
            <Clock size={14} color="#0e8ca3" />
            <span>{nowText}</span>
          </div>
          <button
            type="button"
            className="btn"
            onClick={() => setActiveTab("registration")}
          >
            <UserPlus size={14} />
            Register Patient
          </button>
        </div>
      </div>

      {/* Filter & Quick Action Bar */}
      <div className="glossy-card filter-bar">
        <div className="field-box">
          <label>Search Patient</label>
          <div className="input-icon-wrap">
            <Search size={14} />
            <input
              className="input-ctrl"
              placeholder="Search patient name or surgery..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="field-box">
          <label>UHID</label>
          <div className="input-icon-wrap">
            <Search size={14} />
            <input
              className="input-ctrl"
              placeholder="Type UHID number..."
              value={uhidFilter}
              onChange={(e) => setUhidFilter(e.target.value)}
            />
          </div>
        </div>

        <div className="field-box">
          <label>Anaesthesiologist</label>
          <select
            className="select-ctrl"
            value={anaesthFilter}
            onChange={(e) => setAnaesthFilter(e.target.value)}
          >
            <option value="All">All Anaesthesiologists</option>
            {ANAESTHESIOLOGISTS.map((doc) => (
              <option key={doc} value={doc}>
                {doc}
              </option>
            ))}
          </select>
        </div>

        <div className="field-box">
          <label>OT Room</label>
          <select
            className="select-ctrl"
            value={roomFilter}
            onChange={(e) => setRoomFilter(e.target.value)}
          >
            <option value="All">All OT Rooms</option>
            {OT_ROOMS.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="button"
            className="btn blue-solid"
            onClick={() => setActiveTab("assessment")}
          >
            <Plus size={14} />
            New Assessment
          </button>
          <button
            type="button"
            className="btn coral-solid"
            onClick={() => setActiveTab("ot-schedule")}
          >
            <CalendarClock size={14} />
            OT Schedule
          </button>
        </div>
      </div>

      {/* 7 KPI Glossy Cards */}
      <div className="kpi-grid-7">
        {kpis.map(({ label, val, Icon, color, tint }) => (
          <div key={label} className={`stat-card glossy-card ${tint}`}>
            <div className={`stat-icon ${color}`}>
              <Icon size={18} />
            </div>
            <div className="stat-body">
              <span>{label}</span>
              <strong>{val}</strong>
            </div>
          </div>
        ))}
      </div>

      {/* Main Grid: Today's Surgery List + Upcoming OT Schedule */}
      <div className="dash-main-grid">
        <section className="panel glossy-card">
          <div className="panel-head">
            <h3>
              <span className="panel-head-icon">
                <CalendarClock size={15} />
              </span>
              Today&apos;s Surgery List ({filteredSurgeries.length})
            </h3>
            <button type="button" className="text-btn" onClick={() => setActiveTab("ot-schedule")}>
              View All <ArrowRight size={13} />
            </button>
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Patient Details</th>
                  <th>Surgery / Procedure</th>
                  <th>Anaesthesia Type</th>
                  <th>OT Room</th>
                  <th>Status</th>
                  <th>Quick Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredSurgeries.slice(0, 6).map((row) => (
                  <tr key={row.id}>
                    <td style={{ fontWeight: 600, whiteSpace: "nowrap" }}>{row.time}</td>
                    <td>
                      <div className="patient-cell">
                        <div className="avatar-chip">{row.initials}</div>
                        <div>
                          <strong>{row.patientName}</strong>
                          <small>UHID: {row.uhid}</small>
                        </div>
                      </div>
                    </td>
                    <td>{row.surgery}</td>
                    <td>{row.anaesthesiaType}</td>
                    <td style={{ fontWeight: 600 }}>{row.otRoom}</td>
                    <td>
                      <StatusBadge value={row.status} />
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 5 }}>
                        <button
                          type="button"
                          className="btn sm"
                          title="Pre-Anaesthesia Assessment"
                          onClick={() => openPatientFlow(row, "assessment")}
                        >
                          <ClipboardCheck size={12} />
                        </button>
                        <button
                          type="button"
                          className="btn sm"
                          title="Anaesthesia Management"
                          onClick={() => openPatientFlow(row, "management")}
                        >
                          <Syringe size={12} />
                        </button>
                        <button
                          type="button"
                          className="btn sm"
                          title="Patient Monitoring"
                          onClick={() => openPatientFlow(row, "monitoring")}
                        >
                          <Activity size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredSurgeries.length === 0 && (
                  <tr>
                    <td colSpan={7} style={{ textAlign: "center", padding: 24, color: "#64748b" }}>
                      No surgeries match the current filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="panel glossy-card">
          <div className="panel-head">
            <h3>
              <span className="panel-head-icon">
                <Clock size={15} />
              </span>
              Upcoming OT Schedule
            </h3>
            <button type="button" className="text-btn" onClick={() => setActiveTab("ot-schedule")}>
              View All <ArrowRight size={13} />
            </button>
          </div>

          <div className="compact-list">
            {upcomingList.slice(0, 5).map((item) => (
              <div
                key={item.id}
                className="compact-item"
                style={{ cursor: "pointer" }}
                onClick={() => openPatientFlow(item, "ot-schedule")}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: "#0e8ca3", minWidth: 66 }}>
                    {item.time}
                  </span>
                  <div>
                    <strong style={{ display: "block", fontSize: 12.5 }}>{item.patientName}</strong>
                    <small style={{ color: "#64748b", fontSize: 11 }}>{item.surgery}</small>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 11.5, fontWeight: 600, color: "#475569" }}>{item.otRoom}</span>
                  <StatusBadge value={item.anaesthesiaType} />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Bottom 3 Panels */}
      <div className="dash-bottom-grid">
        <section className="panel glossy-card">
          <div className="panel-head">
            <h3>
              <span className="panel-head-icon">
                <FileText size={15} />
              </span>
              Recent Patient Records
            </h3>
            <button type="button" className="text-btn" onClick={() => setActiveTab("records")}>
              View All <ArrowRight size={13} />
            </button>
          </div>
          <div className="compact-list">
            {recentRecords.map((rec) => (
              <div
                key={rec.id}
                className="compact-item"
                style={{ cursor: "pointer" }}
                onClick={() => {
                  setSelectedPatient({ ...rec, patientName: rec.name });
                  setActiveTab("/records");
                }}
              >
                <div className="patient-cell">
                  <div className="avatar-chip">{rec.initials}</div>
                  <div>
                    <strong>{rec.name}</strong>
                    <small>UHID: {rec.uhid}</small>
                  </div>
                </div>
                <span style={{ fontSize: 12, color: "#475569" }}>{rec.surgery}</span>
                <StatusBadge value={rec.status} />
              </div>
            ))}
          </div>
        </section>

        <section className="panel glossy-card">
          <div className="panel-head">
            <h3>
              <span className="panel-head-icon">
                <ClipboardList size={15} />
              </span>
              Pending Assessment List ({pendingAssessments.length + 15})
            </h3>
            <button type="button" className="text-btn" onClick={() => setActiveTab("assessment")}>
              View All <ArrowRight size={13} />
            </button>
          </div>
          <div className="compact-list">
            {pendingAssessments.slice(0, 3).map((item) => (
              <div
                key={item.id}
                className="compact-item"
                style={{ cursor: "pointer" }}
                onClick={() => {
                  setSelectedPatient({ ...item, patientName: item.name });
                  setActiveTab("/pre-assessment");
                }}
              >
                <div className="patient-cell">
                  <div className="avatar-chip">{item.initials}</div>
                  <div>
                    <strong>{item.name}</strong>
                    <small>UHID: {item.uhid}</small>
                  </div>
                </div>
                <span style={{ fontSize: 12, color: "#475569" }}>{item.surgery}</span>
                <StatusBadge value={item.status} />
              </div>
            ))}
          </div>
        </section>

        <section className="panel glossy-card">
          <div className="panel-head">
            <h3>
              <span className="panel-head-icon">
                <Activity size={15} />
              </span>
              Anaesthesiologist Activity
            </h3>
            <button type="button" className="text-btn" onClick={() => setActiveTab("monitoring")}>
              View All <ArrowRight size={13} />
            </button>
          </div>
          <div className="compact-list">
            {activities.slice(0, 4).map((act) => (
              <div key={act.id} className="compact-item" style={{ justifyContent: "flex-start", gap: 10 }}>
                <span className={`activity-dot ${act.tone}`} />
                <span style={{ fontSize: 11.5, fontWeight: 700, color: "#475569", minWidth: 62 }}>
                  {act.time}
                </span>
                <span style={{ fontSize: 12, color: "#1e293b" }}>{act.text}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

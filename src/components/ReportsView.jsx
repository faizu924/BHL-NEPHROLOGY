import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  Calendar,
  CalendarDays,
  CheckCircle2,
  Clock,
  Download,
  FileSpreadsheet,
  Filter,
  Printer,
  RotateCcw,
  Scissors,
  Search,
  Syringe,
  User,
  Users,
  XCircle,
} from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { useAnaesthesia } from "../context/AnaesthesiaContext";
import { ANAESTHESIOLOGISTS } from "../data/mockData";
import { exportAnaesthesiaReportPdf, exportCsv } from "../utils/reportExport";
import { StatusBadge } from "./DashboardView";

const REPORT_TYPES = [
  { id: "Daily Anaesthesia Report", Icon: Calendar },
  { id: "Monthly Anaesthesia Report", Icon: CalendarDays },
  { id: "Patient-wise Report", Icon: User },
  { id: "Anaesthesiologist-wise Report", Icon: Users },
  { id: "Surgery-wise Report", Icon: Scissors },
  { id: "Anaesthesia Type Report", Icon: Syringe },
  { id: "Complication Report", Icon: AlertTriangle },
  { id: "OT Utilization Report", Icon: BarChart3 },
];

const PALETTE = ["#6c5ce7", "#3b82f6", "#34d399", "#fbbf24", "#e65093"];

export default function ReportsView() {
  const { reportRows, setActiveTab, notify } = useAnaesthesia();
  const [selectedReport, setSelectedReport] = useState("Daily Anaesthesia Report");
  const [fromDate, setFromDate] = useState("2026-12-01");
  const [toDate, setToDate] = useState("2026-12-21");
  const [patientFilter, setPatientFilter] = useState("");
  const [doctorFilter, setDoctorFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const filteredRows = useMemo(() => {
    return reportRows.filter((r) => {
      const q = patientFilter.trim().toLowerCase();
      const mPatient = !q || r.uhid.toLowerCase().includes(q) || r.patient.toLowerCase().includes(q);
      const mDoc = doctorFilter === "All" || r.anaesthesiologist === doctorFilter;
      const mType = typeFilter === "All" || r.type === typeFilter;
      const mStatus = statusFilter === "All" || r.status === statusFilter;
      if (selectedReport === "Complication Report" && r.complication === "None") return false;
      if (selectedReport === "Daily Anaesthesia Report" && r.date !== "21 Dec 2026") return mPatient && mDoc && mType && mStatus;
      return mPatient && mDoc && mType && mStatus;
    });
  }, [reportRows, patientFilter, doctorFilter, typeFilter, statusFilter, selectedReport]);

  // Dynamic view rows depending on which report card was clicked!
  const reportView = useMemo(() => {
    if (selectedReport === "Anaesthesiologist-wise Report") {
      const map = {};
      filteredRows.forEach((r) => {
        if (!map[r.anaesthesiologist]) {
          map[r.anaesthesiologist] = { name: r.anaesthesiologist, cases: 0, completed: 0, ongoing: 0, primaryType: r.type };
        }
        map[r.anaesthesiologist].cases += 1;
        if (r.status === "Completed") map[r.anaesthesiologist].completed += 1;
        if (r.status === "Ongoing") map[r.anaesthesiologist].ongoing += 1;
      });
      return {
        mode: "grouped",
        headers: ["#", "Anaesthesiologist", "Total Cases", "Completed", "Ongoing", "Primary Technique"],
        rows: Object.values(map).map((m, i) => [i + 1, m.name, m.cases, m.completed, m.ongoing, m.primaryType]),
      };
    }

    if (selectedReport === "Surgery-wise Report") {
      const map = {};
      filteredRows.forEach((r) => {
        if (!map[r.surgery]) {
          map[r.surgery] = { surgery: r.surgery, count: 0, type: r.type, room: r.room, avgDuration: r.duration };
        }
        map[r.surgery].count += 1;
      });
      return {
        mode: "grouped",
        headers: ["#", "Surgery / Procedure", "Case Count", "Anaesthesia Type", "Primary OT", "Avg Duration"],
        rows: Object.values(map).map((m, i) => [i + 1, m.surgery, m.count, m.type, m.room, m.avgDuration]),
      };
    }

    if (selectedReport === "OT Utilization Report") {
      const map = {};
      filteredRows.forEach((r) => {
        if (!map[r.room]) {
          map[r.room] = { room: r.room, cases: 0, completed: 0, ongoing: 0, utilization: "82%" };
        }
        map[r.room].cases += 1;
        if (r.status === "Completed") map[r.room].completed += 1;
        if (r.status === "Ongoing") map[r.room].ongoing += 1;
      });
      return {
        mode: "grouped",
        headers: ["#", "OT Room", "Total Surgeries", "Completed", "Ongoing", "Utilization"],
        rows: Object.values(map).map((m, i) => [i + 1, m.room, m.cases, m.completed, m.ongoing, m.utilization]),
      };
    }

    if (selectedReport === "Anaesthesia Type Report") {
      const map = {};
      filteredRows.forEach((r) => {
        if (!map[r.type]) map[r.type] = { type: r.type, count: 0, completed: 0, complications: 0 };
        map[r.type].count += 1;
        if (r.status === "Completed") map[r.type].completed += 1;
        if (r.complication !== "None") map[r.type].complications += 1;
      });
      return {
        mode: "grouped",
        headers: ["#", "Anaesthesia Type", "Total Cases", "Completed", "Complications", "Share"],
        rows: Object.values(map).map((m, i) => [
          i + 1,
          m.type,
          m.count,
          m.completed,
          m.complications,
          `${Math.round((m.count / Math.max(1, filteredRows.length)) * 100)}%`,
        ]),
      };
    }

    return { mode: "detailed", rows: filteredRows };
  }, [selectedReport, filteredRows]);

  // Dynamic donut distribution computed from filteredRows
  const distributionData = useMemo(() => {
    const counts = {};
    filteredRows.forEach((r) => {
      counts[r.type] = (counts[r.type] || 0) + 1;
    });
    const total = Math.max(1, filteredRows.length);
    return Object.entries(counts).map(([name, value], idx) => ({
      name,
      value,
      pct: Math.round((value / total) * 100),
      color: PALETTE[idx % PALETTE.length],
    }));
  }, [filteredRows]);

  const summary = useMemo(() => {
    return {
      total: filteredRows.length,
      completed: filteredRows.filter((r) => r.status === "Completed").length,
      ongoing: filteredRows.filter((r) => r.status === "Ongoing").length,
      scheduled: filteredRows.filter((r) => r.status === "Scheduled").length,
      cancelled: 0,
      complications: filteredRows.filter((r) => r.complication !== "None").length,
    };
  }, [filteredRows]);

  const clearFilters = () => {
    setPatientFilter("");
    setDoctorFilter("All");
    setTypeFilter("All");
    setStatusFilter("All");
  };

  return (
    <div>
      <div className="page-hero">
        <div className="page-hero-left">
          <button type="button" className="icon-btn" onClick={() => setActiveTab("/dashboard")}>
            <ArrowLeft size={16} />
          </button>
          <div className="hero-emblem">
            <BarChart3 size={20} />
          </div>
          <div>
            <h1>Reports</h1>
            <p>Anaesthesiology reports, analysis and case statistics</p>
          </div>
        </div>
      </div>

      {/* 8 Report Type Cards */}
      <div className="report-cards-grid">
        {REPORT_TYPES.map(({ id, Icon }) => (
          <button
            key={id}
            type="button"
            className={`report-type-card ${selectedReport === id ? "active" : ""}`}
            onClick={() => setSelectedReport(id)}
          >
            <Icon size={20} />
            <span>{id}</span>
          </button>
        ))}
      </div>

      {/* Report Filters */}
      <section className="panel glossy-card" style={{ marginBottom: 16 }}>
        <div className="panel-head" style={{ marginBottom: 10 }}>
          <h3><span className="panel-head-icon"><Filter size={14} /></span> Report Filters</h3>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1.2fr 1fr 1fr 1fr auto auto", gap: 10, alignItems: "end" }}>
          <div className="field-box">
            <label>From Date <em>*</em></label>
            <input type="date" className="input-ctrl" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
          </div>
          <div className="field-box">
            <label>To Date <em>*</em></label>
            <input type="date" className="input-ctrl" value={toDate} onChange={(e) => setToDate(e.target.value)} />
          </div>
          <div className="field-box">
            <label>Patient ID / Name</label>
            <div className="input-icon-wrap">
              <Search size={14} />
              <input className="input-ctrl" placeholder="Search UHID or name" value={patientFilter} onChange={(e) => setPatientFilter(e.target.value)} />
            </div>
          </div>
          <div className="field-box">
            <label>Doctor Name</label>
            <select className="select-ctrl" value={doctorFilter} onChange={(e) => setDoctorFilter(e.target.value)}>
              <option value="All">Select Doctor</option>
              {ANAESTHESIOLOGISTS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div className="field-box">
            <label>Anaesthesia Type</label>
            <select className="select-ctrl" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
              <option value="All">All Types</option>
              <option>General Anaesthesia</option>
              <option>Regional Anaesthesia</option>
              <option>Spinal Anaesthesia</option>
            </select>
          </div>
          <div className="field-box">
            <label>Status</label>
            <select className="select-ctrl" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="All">All Status</option>
              <option>Completed</option>
              <option>Ongoing</option>
              <option>Scheduled</option>
            </select>
          </div>
          <button type="button" className="btn primary" style={{ height: 36 }} onClick={() => notify(`Generated ${selectedReport} (${filteredRows.length} records)`)}>
            <Search size={14} /> Generate Report
          </button>
          <button type="button" className="btn" style={{ height: 36 }} onClick={clearFilters}>
            <RotateCcw size={14} /> Clear
          </button>
        </div>
      </section>

      {/* Full-Width Report Table */}
      <section className="panel glossy-card" style={{ marginBottom: 16 }}>
        <div className="panel-head">
          <div>
            <h3 style={{ marginBottom: 2 }}>{selectedReport}</h3>
            <small style={{ color: "#64748b", fontSize: 11.5 }}>
              Period: {fromDate} – {toDate} &nbsp;|&nbsp; Matching Cases: {filteredRows.length}
            </small>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              type="button"
              className="btn sm coral-solid"
              onClick={() => exportAnaesthesiaReportPdf(selectedReport, filteredRows, `${fromDate} to ${toDate}`)}
            >
              <Download size={13} /> Export PDF
            </button>
            <button
              type="button"
              className="btn sm green-solid"
              onClick={() => exportCsv(`${selectedReport.toLowerCase().replace(/\s+/g, "-")}.csv`, filteredRows)}
            >
              <FileSpreadsheet size={13} /> Export Excel
            </button>
            <button type="button" className="btn sm" onClick={() => window.print()}>
              <Printer size={13} /> Print
            </button>
          </div>
        </div>

        <div className="table-wrap">
          {reportView.mode === "grouped" ? (
            <table className="data-table">
              <thead>
                <tr>
                  {reportView.headers.map((h) => <th key={h}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {reportView.rows.map((cells, idx) => (
                  <tr key={idx}>
                    {cells.map((c, j) => (
                      <td key={j} style={j === 1 ? { fontWeight: 600 } : undefined}>{c}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Date</th>
                  <th>Patient ID</th>
                  <th>Patient Name</th>
                  <th>Surgery</th>
                  <th>Anaesthesia Type</th>
                  <th>{selectedReport === "Complication Report" ? "Complication" : "Anaesthesiologist"}</th>
                  <th>OT Room</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {reportView.rows.map((r, i) => (
                  <tr key={r.id}>
                    <td>{i + 1}</td>
                    <td>{r.date}</td>
                    <td style={{ fontSize: 11.5, color: "#475569" }}>{r.uhid}</td>
                    <td><strong>{r.patient}</strong></td>
                    <td>{r.surgery}</td>
                    <td>{r.type}</td>
                    <td>{selectedReport === "Complication Report" ? r.complication : r.anaesthesiologist}</td>
                    <td>{r.room}</td>
                    <td><StatusBadge value={r.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {/* Bottom Full-Width Row: Report Summary + Anaesthesia Type Distribution */}
      <div className="two-col-grid" style={{ alignItems: "stretch" }}>
        <section className="panel glossy-card">
          <div className="panel-head">
            <h3><span className="panel-head-icon"><BarChart3 size={14} /></span> Report Summary</h3>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 10 }}>
            {[
              [summary.total, "Total Cases", Users, "purple", "kpi-gloss-lavender"],
              [summary.completed, "Completed", CheckCircle2, "green", "kpi-gloss-mint"],
              [summary.ongoing, "Ongoing", Clock, "blue", "kpi-gloss-blue"],
              [summary.scheduled, "Scheduled", Calendar, "purple", "kpi-gloss-lavender"],
              [summary.cancelled, "Cancelled", XCircle, "rose", "kpi-gloss-rose"],
              [summary.complications, "Complications", AlertTriangle, "amber", "kpi-gloss-amber"],
            ].map(([val, label, Icon, color, tint]) => (
              <div key={label} className={`stat-card glossy-card ${tint}`} style={{ padding: 12 }}>
                <div className={`stat-icon ${color}`} style={{ width: 34, height: 34 }}><Icon size={16} /></div>
                <div className="stat-body">
                  <strong style={{ fontSize: 18 }}>{String(val).padStart(2, "0")}</strong>
                  <span>{label}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="panel glossy-card">
          <div className="panel-head">
            <h3>Anaesthesia Type Distribution</h3>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "160px 1fr", alignItems: "center", gap: 16 }}>
            <div style={{ width: 160, height: 150, position: "relative" }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={distributionData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={42}
                    outerRadius={66}
                    paddingAngle={2}
                  >
                    {distributionData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "grid",
                  placeItems: "center",
                  pointerEvents: "none",
                  textAlign: "center",
                }}
              >
                <div>
                  <strong style={{ display: "block", fontSize: 18 }}>{summary.total}</strong>
                  <small style={{ fontSize: 11, color: "#64748b" }}>Cases</small>
                </div>
              </div>
            </div>

            <div className="compact-list" style={{ gap: 8 }}>
              {distributionData.map((d) => (
                <div key={d.name} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 12.5 }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
                    <span style={{ width: 10, height: 10, borderRadius: 3, background: d.color }} />
                    {d.name}
                  </span>
                  <strong>{d.pct}% ({d.value})</strong>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

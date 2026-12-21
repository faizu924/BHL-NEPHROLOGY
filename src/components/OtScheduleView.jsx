import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  Eye,
  HeartPulse,
  Hourglass,
  Plus,
  XCircle,
} from "lucide-react";
import { useAnaesthesia } from "../context/AnaesthesiaContext";
import { ANAESTHESIOLOGISTS, OT_ROOMS, SURGEONS } from "../data/mockData";
import { StatusBadge } from "./DashboardView";

const HOURS = ["08:00 AM", "09:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "01:00 PM", "02:00 PM", "03:00 PM", "04:00 PM"];
const WEEK_DAYS = ["Mon 21 Dec", "Tue 22 Dec", "Wed 23 Dec", "Thu 24 Dec", "Fri 25 Dec", "Sat 26 Dec"];

export default function OtScheduleView() {
  const { surgeries, addSurgeryBooking, rescheduleSurgery, setActiveTab, setSelectedPatient, notify } = useAnaesthesia();
  const [viewMode, setViewMode] = useState("Daily");
  const [statusTab, setStatusTab] = useState("All");
  const [roomFilter, setRoomFilter] = useState("All");
  const [anaesthFilter, setAnaesthFilter] = useState("All");
  const [editingId, setEditingId] = useState(null);

  const [booking, setBooking] = useState({
    uhid: "",
    patientName: "",
    surgeryName: "",
    surgeon: "",
    anaesthesiologist: "",
    otRoom: "OT - 01",
    surgeryDate: "2026-12-21",
    startTime: "14:00",
    duration: "90",
    priority: "Routine",
    anaesthesiaType: "General",
  });

  const counts = useMemo(() => {
    return {
      total: surgeries.length,
      upcoming: surgeries.filter((s) => s.status === "Upcoming").length,
      ongoing: surgeries.filter((s) => s.status === "Ongoing").length,
      completed: surgeries.filter((s) => s.status === "Completed").length,
      cancelled: surgeries.filter((s) => s.status === "Cancelled").length,
    };
  }, [surgeries]);

  const filtered = useMemo(() => {
    return surgeries.filter((s) => {
      const mStatus = statusTab === "All" || s.status === statusTab;
      const mRoom = roomFilter === "All" || s.otRoom === roomFilter;
      const mAnaesth = anaesthFilter === "All" || s.anaesthesiologist === anaesthFilter;
      return mStatus && mRoom && mAnaesth;
    });
  }, [surgeries, statusTab, roomFilter, anaesthFilter]);

  const loadIntoForm = (s) => {
    setEditingId(s.id);
    setSelectedPatient(s);
    setBooking({
      uhid: s.uhid,
      patientName: s.patientName,
      surgeryName: s.surgery,
      surgeon: s.surgeon,
      anaesthesiologist: s.anaesthesiologist,
      otRoom: s.otRoom,
      surgeryDate: "2026-12-21",
      startTime: `${String(Math.floor(s.startHour)).padStart(2, "0")}:${s.startHour % 1 === 0.5 ? "30" : "00"}`,
      duration: String(Math.round(s.durationHours * 60)),
      priority: s.priority || "Routine",
      anaesthesiaType: s.anaesthesiaType || "General",
    });
    notify(`Loaded ${s.patientName} (${s.id}) into booking form`);
  };

  const handleSchedule = (e) => {
    e.preventDefault();
    if (!booking.patientName.trim() || !booking.surgeryName.trim()) {
      notify("Please enter Patient Name and Surgery Name to schedule.");
      return;
    }
    addSurgeryBooking(booking);
    setEditingId(null);
    setBooking((prev) => ({ ...prev, uhid: "", patientName: "", surgeryName: "" }));
  };

  const handleReschedule = () => {
    if (!editingId) {
      notify("Click any surgery block or row first to load it for rescheduling.");
      return;
    }
    rescheduleSurgery(editingId, booking);
    setEditingId(null);
  };

  return (
    <div>
      <div className="page-hero">
        <div className="page-hero-left">
          <button type="button" className="icon-btn" onClick={() => setActiveTab("/dashboard")}>
            <ArrowLeft size={16} />
          </button>
          <div className="hero-emblem">
            <CalendarClock size={21} />
          </div>
          <div>
            <h1>OT Schedule</h1>
            <p>Plan and manage operation theatre surgeries</p>
          </div>
        </div>
        <div className="page-hero-right">
          <div className="seg-tabs">
            {["Daily", "Weekly", "Calendar"].map((mode) => (
              <button
                key={mode}
                type="button"
                className={viewMode === mode ? "active" : ""}
                onClick={() => setViewMode(mode)}
              >
                {mode}
              </button>
            ))}
          </div>
          <input type="date" className="input-ctrl" style={{ width: 155 }} defaultValue="2026-12-21" />
        </div>
      </div>

      {/* 5 KPI Cards */}
      <div className="kpi-grid-5">
        <div className="stat-card glossy-card kpi-gloss-lavender">
          <div className="stat-icon purple"><CalendarClock size={18} /></div>
          <div className="stat-body"><span>Total Surgeries</span><strong>{counts.total}</strong></div>
        </div>
        <div className="stat-card glossy-card kpi-gloss-blue">
          <div className="stat-icon blue"><Hourglass size={18} /></div>
          <div className="stat-body"><span>Upcoming</span><strong>{counts.upcoming}</strong></div>
        </div>
        <div className="stat-card glossy-card kpi-gloss-mint">
          <div className="stat-icon green"><HeartPulse size={18} /></div>
          <div className="stat-body"><span>Ongoing</span><strong>{counts.ongoing}</strong></div>
        </div>
        <div className="stat-card glossy-card kpi-gloss-amber">
          <div className="stat-icon amber"><CheckCircle2 size={18} /></div>
          <div className="stat-body"><span>Completed</span><strong>{counts.completed}</strong></div>
        </div>
        <div className="stat-card glossy-card kpi-gloss-rose">
          <div className="stat-icon rose"><XCircle size={18} /></div>
          <div className="stat-body"><span>Cancelled</span><strong>{counts.cancelled}</strong></div>
        </div>
      </div>

      {/* Main Split */}
      <div style={{ display: "grid", gridTemplateColumns: "1.9fr 1fr", gap: 16, alignItems: "start" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 16, minWidth: 0 }}>
          <section className="panel glossy-card">
            <div className="panel-head">
              <div className="seg-tabs">
                {[
                  ["All", "OT Schedule"],
                  ["Upcoming", "Upcoming Surgeries"],
                  ["Completed", "Completed Surgeries"],
                  ["Cancelled", "Cancelled Surgeries"],
                ].map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    className={statusTab === val ? "active" : ""}
                    onClick={() => setStatusTab(val)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <select className="select-ctrl" style={{ width: 140 }} value={roomFilter} onChange={(e) => setRoomFilter(e.target.value)}>
                  <option value="All">All OT Rooms</option>
                  {OT_ROOMS.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
                <select className="select-ctrl" style={{ width: 175 }} value={anaesthFilter} onChange={(e) => setAnaesthFilter(e.target.value)}>
                  <option value="All">All Anaesthesiologists</option>
                  {ANAESTHESIOLOGISTS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
            </div>

            {viewMode === "Daily" && (
              <div className="ot-timeline-grid">
                <div className="ot-timeline-header">
                  <div>Operation Theatre</div>
                  {HOURS.map((h) => <div key={h}>{h}</div>)}
                </div>

                {OT_ROOMS.filter((r) => roomFilter === "All" || r.id === roomFilter).map((room) => {
                  const roomCases = [...filtered.filter((s) => s.otRoom === room.id)].sort((a, b) => a.startHour - b.startHour);
                  const laneEnds = [];
                  const placedCases = roomCases.map((c) => {
                    let lane = laneEnds.findIndex((end) => end <= c.startHour);
                    if (lane === -1) {
                      lane = laneEnds.length;
                      laneEnds.push(c.startHour + c.durationHours);
                    } else {
                      laneEnds[lane] = c.startHour + c.durationHours;
                    }
                    return { ...c, lane };
                  });
                  const laneCount = Math.max(1, laneEnds.length);
                  const rowHeight = laneCount * 58 + 12;

                  return (
                    <div key={room.id} className="ot-timeline-row" style={{ minHeight: rowHeight }}>
                      <div className="ot-room-label">
                        <strong>{room.name}</strong>
                        <small>{room.dept}</small>
                      </div>
                      <div className="ot-track">
                        {HOURS.map((h) => <div key={h} className="ot-track-cell" />)}
                        {placedCases.map((c) => {
                          const leftPct = Math.max(0, ((c.startHour - 8) / 9) * 100);
                          const widthPct = Math.min(100 - leftPct, (c.durationHours / 9) * 100);
                          return (
                            <div
                              key={c.id}
                              className={`ot-block ${c.status.toLowerCase()}`}
                              style={{
                                left: `calc(${leftPct}% + 3px)`,
                                width: `calc(${widthPct}% - 6px)`,
                                top: 8 + c.lane * 58,
                              }}
                              title={`${c.surgery} — ${c.patientName} (${c.time})`}
                              onClick={() => loadIntoForm(c)}
                            >
                              <div className="ot-block-title">{c.surgery}</div>
                              <div className="ot-block-meta">
                                <span className="ot-block-time">{c.time}</span>
                                <StatusBadge value={c.status} />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {viewMode === "Weekly" && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 10 }}>
                {WEEK_DAYS.map((day, idx) => (
                  <div key={day} className="compact-item" style={{ flexDirection: "column", alignItems: "stretch", padding: 10 }}>
                    <strong style={{ fontSize: 12, color: "#0e8ca3", borderBottom: "1px solid #e2e8f0", paddingBottom: 6 }}>{day}</strong>
                    {filtered.slice(idx % 3, (idx % 3) + 2).map((c) => (
                      <div key={`${day}-${c.id}`} style={{ fontSize: 11, padding: "6px 0", cursor: "pointer" }} onClick={() => loadIntoForm(c)}>
                        <strong>{c.surgery}</strong>
                        <div style={{ color: "#64748b" }}>{c.time} · {c.otRoom}</div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}

            {viewMode === "Calendar" && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 8 }}>
                {Array.from({ length: 28 }, (_, i) => i + 1).map((d) => {
                  const hasCases = d === 21 ? filtered.length : d % 4 === 0 ? 3 : 1;
                  return (
                    <div
                      key={d}
                      className="compact-item"
                      style={{
                        flexDirection: "column",
                        alignItems: "flex-start",
                        background: d === 21 ? "#e6f7fc" : undefined,
                        borderColor: d === 21 ? "#0e8ca3" : undefined,
                      }}
                    >
                      <strong style={{ fontSize: 12 }}>{d} Dec</strong>
                      <small style={{ color: "#0e8ca3", fontSize: 11 }}>{hasCases} Surgeries</small>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section className="panel glossy-card">
            <div className="panel-head">
              <h3>Today&apos;s Surgery List ({filtered.length})</h3>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Time</th>
                    <th>Patient Name</th>
                    <th>Surgery</th>
                    <th>OT Room</th>
                    <th>Surgeon</th>
                    <th>Anaesthesiologist</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((s) => (
                    <tr key={s.id} style={{ cursor: "pointer" }} onClick={() => loadIntoForm(s)}>
                      <td style={{ fontWeight: 600 }}>{s.time}</td>
                      <td><strong>{s.patientName}</strong></td>
                      <td>{s.surgery}</td>
                      <td>{s.otRoom}</td>
                      <td>{s.surgeon}</td>
                      <td>{s.anaesthesiologist}</td>
                      <td><StatusBadge value={s.status} /></td>
                      <td>
                        <button
                          type="button"
                          className="btn sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedPatient(s);
                            setActiveTab("/anaesthesia-management");
                          }}
                        >
                          <Eye size={13} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Right Panel: Surgery Booking Form */}
        <form className="panel glossy-card" onSubmit={handleSchedule}>
          <div className="panel-head">
            <h3>
              <span className="panel-head-icon"><Plus size={15} /></span>
              {editingId ? `Editing ${editingId}` : "Surgery Booking Form"}
            </h3>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 11 }}>
            <div className="field-box">
              <label>Patient ID / UHID <em>*</em></label>
              <input className="input-ctrl" placeholder="Enter UHID" value={booking.uhid} onChange={(e) => setBooking({ ...booking, uhid: e.target.value })} />
            </div>
            <div className="field-box">
              <label>Patient Name <em>*</em></label>
              <input className="input-ctrl" placeholder="Enter patient name" value={booking.patientName} onChange={(e) => setBooking({ ...booking, patientName: e.target.value })} />
            </div>
            <div className="field-box">
              <label>Surgery Name <em>*</em></label>
              <input className="input-ctrl" placeholder="Enter surgery name" value={booking.surgeryName} onChange={(e) => setBooking({ ...booking, surgeryName: e.target.value })} />
            </div>
            <div className="field-box">
              <label>Surgeon Name <em>*</em></label>
              <select className="select-ctrl" value={booking.surgeon} onChange={(e) => setBooking({ ...booking, surgeon: e.target.value })}>
                <option value="">Select surgeon</option>
                {SURGEONS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="field-box">
              <label>Anaesthesiologist <em>*</em></label>
              <select className="select-ctrl" value={booking.anaesthesiologist} onChange={(e) => setBooking({ ...booking, anaesthesiologist: e.target.value })}>
                <option value="">Select anaesthesiologist</option>
                {ANAESTHESIOLOGISTS.map((a) => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>
            <div className="field-box">
              <label>OT Room Number <em>*</em></label>
              <select className="select-ctrl" value={booking.otRoom} onChange={(e) => setBooking({ ...booking, otRoom: e.target.value })}>
                {OT_ROOMS.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </div>
            <div className="field-box">
              <label>Surgery Date <em>*</em></label>
              <input type="date" className="input-ctrl" value={booking.surgeryDate} onChange={(e) => setBooking({ ...booking, surgeryDate: e.target.value })} />
            </div>
            <div className="field-box">
              <label>Start Time <em>*</em></label>
              <input type="time" className="input-ctrl" value={booking.startTime} onChange={(e) => setBooking({ ...booking, startTime: e.target.value })} />
            </div>
            <div className="field-box">
              <label>Duration (min) <em>*</em></label>
              <input className="input-ctrl" placeholder="e.g., 90" value={booking.duration} onChange={(e) => setBooking({ ...booking, duration: e.target.value })} />
            </div>
            <div className="field-box">
              <label>Surgery Priority <em>*</em></label>
              <select className="select-ctrl" value={booking.priority} onChange={(e) => setBooking({ ...booking, priority: e.target.value })}>
                <option>Routine</option>
                <option>Urgent</option>
                <option>Emergency</option>
              </select>
            </div>
            <div className="field-box" style={{ gridColumn: "1 / -1" }}>
              <label>Anaesthesia Type <em>*</em></label>
              <select className="select-ctrl" value={booking.anaesthesiaType} onChange={(e) => setBooking({ ...booking, anaesthesiaType: e.target.value })}>
                <option>General</option>
                <option>Spinal</option>
                <option>Regional</option>
                <option>Local / Sedation</option>
              </select>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, marginTop: 16 }}>
            <button type="submit" className="btn primary">Schedule</button>
            <button type="button" className="btn blue-solid" onClick={handleReschedule}>Reschedule</button>
            <button type="button" className="btn" onClick={() => setActiveTab("/records")}>View</button>
            <button
              type="button"
              className="btn coral-solid"
              onClick={() => {
                setEditingId(null);
                setBooking((p) => ({ ...p, uhid: "", patientName: "", surgeryName: "" }));
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

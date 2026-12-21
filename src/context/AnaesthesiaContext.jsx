import React, { createContext, useContext, useMemo, useState } from "react";
import {
  buildDefaultProfileForPatient,
  INITIAL_ACTIVITY,
  INITIAL_PENDING_ASSESSMENTS,
  INITIAL_REPORT_ROWS,
  INITIAL_SURGERIES,
  RECENT_RECORDS,
} from "../data/mockData";
import { useRouter } from "../router";

const AnaesthesiaContext = createContext(null);

export function AnaesthesiaProvider({ children }) {
  const { pathname, navigate } = useRouter();

  const [surgeries, setSurgeries] = useState(INITIAL_SURGERIES);
  const [recentRecords] = useState(RECENT_RECORDS);
  const [pendingAssessments, setPendingAssessments] = useState(INITIAL_PENDING_ASSESSMENTS);
  const [selectedUhid, setSelectedUhid] = useState(INITIAL_SURGERIES[0].uhid);
  const [activities, setActivities] = useState(INITIAL_ACTIVITY);
  const [reportRows] = useState(INITIAL_REPORT_ROWS);
  const [toast, setToast] = useState("");

  // Per-patient clinical profiles keyed by UHID so every patient has their own distinct data
  const [profilesByUhid, setProfilesByUhid] = useState(() => {
    const map = {};
    [...INITIAL_SURGERIES, ...RECENT_RECORDS, ...INITIAL_PENDING_ASSESSMENTS].forEach((p) => {
      const normalized = {
        ...p,
        patientName: p.patientName || p.name,
      };
      map[normalized.uhid] = buildDefaultProfileForPatient(normalized);
    });
    return map;
  });

  const allPatients = useMemo(() => {
    const combined = [
      ...surgeries,
      ...recentRecords.map((r) => ({ ...r, patientName: r.name })),
      ...pendingAssessments.map((p) => ({ ...p, patientName: p.name })),
    ];
    const seen = new Set();
    return combined.filter((p) => {
      if (seen.has(p.uhid)) return false;
      seen.add(p.uhid);
      return true;
    });
  }, [surgeries, recentRecords, pendingAssessments]);

  const selectedPatient = useMemo(() => {
    return allPatients.find((p) => p.uhid === selectedUhid) || surgeries[0];
  }, [allPatients, selectedUhid, surgeries]);

  const selectedProfile = useMemo(() => {
    return profilesByUhid[selectedPatient.uhid] || buildDefaultProfileForPatient(selectedPatient);
  }, [profilesByUhid, selectedPatient]);

  const setSelectedPatient = (patient) => {
    if (!patient) return;
    const uhid = patient.uhid;
    setSelectedUhid(uhid);
    if (!profilesByUhid[uhid]) {
      setProfilesByUhid((prev) => ({
        ...prev,
        [uhid]: buildDefaultProfileForPatient({ ...patient, patientName: patient.patientName || patient.name }),
      }));
    }
  };

  const updateSelectedProfile = (updater) => {
    setProfilesByUhid((prev) => {
      const current = prev[selectedPatient.uhid] || buildDefaultProfileForPatient(selectedPatient);
      const next = typeof updater === "function" ? updater(current) : { ...current, ...updater };
      return { ...prev, [selectedPatient.uhid]: next };
    });
  };

  const notify = (msg) => {
    setToast(msg);
    window.clearTimeout(window.__blhToastTimer);
    window.__blhToastTimer = window.setTimeout(() => setToast(""), 3200);
  };

  const addActivity = (text, tone = "teal") => {
    const now = new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
    setActivities((prev) => [{ id: Date.now(), time: now, text, tone }, ...prev.slice(0, 9)]);
  };

  const registerPatient = (form) => {
    const uhid = `123456-000${Math.floor(140 + Math.random() * 800)}`;
    const initials =
      form.patientName
        .split(" ")
        .filter(Boolean)
        .slice(-2)
        .map((s) => s[0].toUpperCase())
        .join("") || "PT";

    const newCase = {
      id: `OT-2026-0${Math.floor(100 + Math.random() * 899)}`,
      time: "04:00 PM",
      endTime: "05:30 PM",
      startHour: 16,
      durationHours: 1.5,
      uhid,
      initials,
      patientName: form.patientName,
      age: form.age || 35,
      gender: form.gender || "Female",
      department: form.department || "Anaesthesiology",
      surgery: form.surgeryName || "Planned Procedure",
      anaesthesiaType: form.surgeryType || "General",
      otRoom: "OT - 01",
      surgeon: form.doctorName || "Dr. K. Ramesh",
      anaesthesiologist: "Dr. Aravind Kumar",
      status: "Upcoming",
      priority: "Routine",
      date: form.surgeryDate || "21 Dec 2026",
    };

    const profile = buildDefaultProfileForPatient(newCase);
    if (form.allergies) profile.assessment.allergies = form.allergies;
    if (form.medications) profile.assessment.medications = form.medications;
    if (form.comorbidities?.length) profile.assessment.conditions = form.comorbidities;

    setSurgeries((prev) => [newCase, ...prev]);
    setPendingAssessments((prev) => [
      { id: `PAA-000${Math.floor(200 + Math.random() * 700)}`, initials, name: form.patientName, uhid, surgery: newCase.surgery, anaesthesiaType: newCase.anaesthesiaType, status: "Pending", age: newCase.age, gender: newCase.gender, department: newCase.department, date: newCase.date },
      ...prev,
    ]);
    setProfilesByUhid((prev) => ({ ...prev, [uhid]: profile }));
    setSelectedUhid(uhid);
    addActivity(`Patient registered – ${form.patientName} (${uhid})`, "blue");
    notify(`Patient ${form.patientName} registered with UHID ${uhid}`);
    return newCase;
  };

  const addSurgeryBooking = (booking) => {
    const startH = parseInt((booking.startTime || "14:00").split(":")[0], 10) || 14;
    const durHours = Math.max(1, (parseInt(booking.duration, 10) || 90) / 60);
    const initials = (booking.patientName || "PT")
      .split(" ")
      .filter(Boolean)
      .slice(-2)
      .map((s) => s[0].toUpperCase())
      .join("");

    const uhid = booking.uhid?.trim() || `123456-000${Math.floor(200 + Math.random() * 700)}`;
    const item = {
      id: `OT-2026-0${Math.floor(100 + Math.random() * 899)}`,
      time: booking.startTime || "02:00 PM",
      endTime: `${String(Math.min(17, startH + Math.ceil(durHours))).padStart(2, "0")}:00`,
      startHour: startH,
      durationHours: durHours,
      uhid,
      initials,
      patientName: booking.patientName,
      age: 40,
      gender: "Female",
      department: "Anaesthesiology",
      surgery: booking.surgeryName,
      anaesthesiaType: booking.anaesthesiaType || "General",
      otRoom: booking.otRoom || "OT - 01",
      surgeon: booking.surgeon || "Dr. K. Ramesh",
      anaesthesiologist: booking.anaesthesiologist || "Dr. Aravind Kumar",
      status: "Upcoming",
      priority: booking.priority || "Routine",
      date: booking.surgeryDate || "21 Dec 2026",
    };

    setSurgeries((prev) => [item, ...prev]);
    setProfilesByUhid((prev) => ({
      ...prev,
      [uhid]: prev[uhid] || buildDefaultProfileForPatient(item),
    }));
    addActivity(`OT scheduled – ${item.patientName} (${item.otRoom})`, "purple");
    notify(`Scheduled ${item.surgery} in ${item.otRoom}`);
  };

  const rescheduleSurgery = (surgeryId, updates) => {
    const startH = parseInt((updates.startTime || "14:00").split(":")[0], 10) || 14;
    const durHours = Math.max(1, (parseInt(updates.duration, 10) || 90) / 60);
    setSurgeries((prev) =>
      prev.map((s) =>
        s.id === surgeryId
          ? {
              ...s,
              otRoom: updates.otRoom || s.otRoom,
              time: updates.startTime || s.time,
              startHour: startH,
              durationHours: durHours,
              anaesthesiologist: updates.anaesthesiologist || s.anaesthesiologist,
              surgeon: updates.surgeon || s.surgeon,
              status: "Upcoming",
            }
          : s
      )
    );
    addActivity(`OT rescheduled – ${updates.patientName || surgeryId} (${updates.otRoom})`, "blue");
    notify(`Rescheduled surgery ${surgeryId} to ${updates.otRoom} at ${updates.startTime}`);
  };

  const value = {
    pathname,
    setActiveTab: navigate,
    navigate,
    surgeries,
    setSurgeries,
    recentRecords,
    allPatients,
    selectedPatient,
    setSelectedPatient,
    selectedProfile,
    updateSelectedProfile,
    pendingAssessments,
    setPendingAssessments,
    activities,
    addActivity,
    reportRows,
    registerPatient,
    addSurgeryBooking,
    rescheduleSurgery,
    toast,
    notify,
  };

  return <AnaesthesiaContext.Provider value={value}>{children}</AnaesthesiaContext.Provider>;
}

export function useAnaesthesia() {
  return useContext(AnaesthesiaContext);
}

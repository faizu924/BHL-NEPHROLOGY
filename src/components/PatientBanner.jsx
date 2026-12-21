import React from "react";
import { useAnaesthesia } from "../context/AnaesthesiaContext";

export default function PatientBanner({ items }) {
  const { selectedPatient, setSelectedPatient, allPatients } = useAnaesthesia();

  return (
    <div className="glossy-card patient-banner">
      <div className="patient-cell">
        <div className="avatar-chip" style={{ width: 40, height: 40, fontSize: 13 }}>
          {selectedPatient.initials}
        </div>
        <div>
          <strong style={{ fontSize: 15 }}>{selectedPatient.patientName}</strong>
          <small>
            UHID: {selectedPatient.uhid} | Age: {selectedPatient.age} Years | Gender: {selectedPatient.gender}
          </small>
        </div>
      </div>

      <div className="banner-meta-grid">
        {items.map(({ Icon, label, value }) => (
          <div key={label} className="banner-meta-item">
            <div className="meta-icon">
              <Icon size={15} />
            </div>
            <div>
              <small>{label}</small>
              <strong>{value}</strong>
            </div>
          </div>
        ))}

        <div className="field-box" style={{ minWidth: 190 }}>
          <label>Switch Active Patient</label>
          <select
            className="select-ctrl"
            value={selectedPatient.uhid}
            onChange={(e) => {
              const found = allPatients.find((p) => p.uhid === e.target.value);
              if (found) setSelectedPatient(found);
            }}
          >
            {allPatients.map((p) => (
              <option key={p.uhid} value={p.uhid}>
                {p.patientName} ({p.uhid})
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}

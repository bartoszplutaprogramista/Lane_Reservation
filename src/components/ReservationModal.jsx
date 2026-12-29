import { useState } from "react";
import { DURATIONS, formatTime } from "../utils/time";

export default function ReservationModal({ date, lane, start, defaultName, onSave, onClose }) {
  const [name, setName] = useState(defaultName);
  const [duration, setDuration] = useState(60);

  function save() {
    onSave({ date, lane, start, end: start + duration, name: name.trim() });
  }

  return (
    <div className="reservation-modal">
      <div className="reservation-modal-content">
        <h3>Nowa rezerwacja</h3>
        <p>Data: {date}</p>
        <p>Tor: {lane}</p>
        <p>Start: {formatTime(start)}</p>

        <input
          type="text"
          placeholder="Imię i nazwisko lub nazwa Firmy"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <br />
        <br />

        <select value={duration} onChange={(e) => setDuration(Number(e.target.value))}>
          {DURATIONS.map((minutes) => (
            <option key={minutes} value={minutes}>
              {minutes} min
            </option>
          ))}
        </select>

        <br />
        <br />

        <button className="btn btn-success" onClick={save}>Zarezerwuj</button>
        <button style={{ marginLeft: "10px" }} className="btn btn-secondary ms-2" onClick={onClose}>
          Anuluj
        </button>
      </div>
    </div>
  );
}

import { format } from "date-fns";
import { CLOSING, LANES, OPENING } from "../utils/time";

const HOURS = [6, 9, 12, 15, 18, 21, 24];

// pozycja godziny (w minutach) jako procent wysokości podglądu
const toPercent = (minutes) => ((minutes - OPENING) / (CLOSING - OPENING)) * 100;

export default function SchedulePreview({ day, reservations }) {
  const date = format(day, "yyyy-MM-dd");
  const dayReservations = reservations.filter((r) => r.date === date);

  return (
    <div className="schedule-preview">
      <div className="preview-header">
        <span />
        {LANES.map((lane) => (
          <span key={lane}>Tor {lane}</span>
        ))}
      </div>

      <div className="preview-body">
        <div className="preview-hours">
          {HOURS.map((hour) => (
            <span key={hour} style={{ top: `${toPercent(hour * 60)}%` }}>
              {hour}:00
            </span>
          ))}
        </div>

        {LANES.map((lane) => (
          <div key={lane} className="preview-lane">
            {dayReservations
              .filter((r) => r.lane === lane)
              .map((r) => (
                <div
                  key={r.id}
                  className={r.mine ? "preview-block mine" : "preview-block"}
                  style={{
                    top: `${toPercent(r.start)}%`,
                    height: `${toPercent(r.end) - toPercent(r.start)}%`,
                  }}
                />
              ))}
          </div>
        ))}
      </div>
    </div>
  );
}
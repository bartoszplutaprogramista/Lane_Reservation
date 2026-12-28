import { format } from "date-fns";
import { formatTime, LANES, STEP, TIME_SLOTS } from "../utils/time";

export default function DaySchedule({ day, reservations, onFreeSlotClick, onReservationClick }) {
  const date = format(day, "yyyy-MM-dd");
  const dayReservations = reservations.filter((r) => r.date === date);
  const dayLabel = day.toLocaleDateString("pl-PL", {
    weekday: "long",
    day: "numeric",
    month: "numeric",
    year: "numeric",
  });

  return (
    <>
      <h2>Grafik dnia</h2>

<div className="schedule-scroll">
      <table border="1" style={{ borderCollapse: "collapse", textAlign: "center", margin: "0 auto" }}>
        <thead>
          <tr>
            <th>Godzina</th>
            {LANES.map((lane) => (
              <th key={lane}>
                {dayLabel}
                <br />
                Tor {lane}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {TIME_SLOTS.map((minutes) => (
            <tr key={minutes}>
              <td>
                {formatTime(minutes)} - {formatTime(minutes + STEP)}
              </td>

              {LANES.map((lane) => {
                const reservation = dayReservations.find(
                  (r) => r.lane === lane && minutes >= r.start && minutes < r.end
                );

                return (
                  <td
                    key={lane}
                    onClick={() =>
                      reservation
                        ? onReservationClick(reservation)
                        : onFreeSlotClick(lane, minutes)
                    }
                    style={{
                      backgroundColor: reservation ? (reservation.mine ? "red" : "gray") : "white",
                      color: reservation ? "white" : "black",
                      cursor: reservation && !reservation.mine ? "not-allowed" : "pointer",
                      minWidth: "120px",
                      height: "35px",
                    }}
                  >
                    {reservation?.name}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </>
  );
}

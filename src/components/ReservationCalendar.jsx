import { format } from "date-fns";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";

export default function ReservationCalendar({ value, onChange, reservations }) {
  const reservedDates = new Set(reservations.map((r) => r.date));

  return (
    <div style={{ display: "flex", justifyContent: "center", marginBottom: "20px" }}>
      <Calendar
        value={value}
        onChange={onChange}
        tileClassName={({ date, view }) =>
          view === "month" && reservedDates.has(format(date, "yyyy-MM-dd"))
            ? "reserved-day"
            : null
        }
      />
    </div>
  );
}

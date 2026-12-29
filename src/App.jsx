import { useCallback, useState } from "react";
import { format } from "date-fns";
import { clearSession, getSession, saveSession } from "./api";
import AuthPanel from "./components/AuthPanel";
import DaySchedule from "./components/DaySchedule";
import ReservationCalendar from "./components/ReservationCalendar";
import ReservationModal from "./components/ReservationModal";
import UserBar from "./components/UserBar";
import useReservations from "./hooks/useReservations";
import SchedulePreview from "./components/SchedulePreview";
import Notification from "./components/Notification";
// po komponentach, żeby nasze style nadpisywały style kalendarza
import "./App.css";

function App() {
  const [user, setUser] = useState(() => getSession()?.user ?? null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  // dane klikniętego wolnego pola; null = okno zamknięte
  const [draft, setDraft] = useState(null);

  const endSession = useCallback(() => {
    clearSession();
    setUser(null);
    setDraft(null);
  }, []);


  // const { reservations, addReservation, deleteReservation, clearReservations } =
  //   useReservations(user, endSession);
  const {
  reservations,
  addReservation,
  deleteReservation,
  clearReservations,
  message,
  closeMessage,
} = useReservations(user, endSession);

  function handleLogin(session) {
    saveSession(session);
    setUser(session.user);
  }

  function logout() {
    clearReservations();
    closeMessage();
    endSession();
  }

  function openReservationForm(lane, start) {
    setDraft({ date: format(selectedDate, "yyyy-MM-dd"), lane, start });
  }

  async function saveReservation(reservation) {
    if (await addReservation(reservation)) setDraft(null);
  }

  // if (!user) {
  //   return <AuthPanel onLogin={handleLogin} />;
  // }

  if (!user) {
    return (
      <>
        <Notification message={message} onClose={closeMessage} />
        <AuthPanel onLogin={handleLogin} />
      </>
    );
  }

  return (
    <div style={{ padding: "20px" }}>
      <Notification message={message} onClose={closeMessage} />
      <UserBar name={user.name} onLogout={logout} />

<div className="calendar-row">
      <ReservationCalendar
        value={selectedDate}
        onChange={setSelectedDate}
        reservations={reservations}
      />

      <SchedulePreview day={selectedDate} reservations={reservations} />
</div>

      <DaySchedule
        day={selectedDate}
        reservations={reservations}
        onFreeSlotClick={openReservationForm}
        onReservationClick={deleteReservation}
      />

      {draft && (
        <ReservationModal
          {...draft}
          defaultName={user.name}
          onSave={saveReservation}
          onClose={() => setDraft(null)}
        />
      )}
    </div>
  );
}

export default App;

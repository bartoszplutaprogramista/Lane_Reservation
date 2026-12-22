import { useCallback, useEffect, useState } from "react";
import { format } from "date-fns";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import "./App.css";
import { api, clearSession, getSession, saveSession } from "./api";
import AuthPanel from "./components/AuthPanel";

function App() {
  const [selectedDate, setSelectedDate] = useState(
    new Date()
  );

  const [reservations, setReservations] = useState([]);

  const [user, setUser] = useState(
    () => getSession()?.user ?? null
  );

  const logout = useCallback(() => {
    clearSession();
    setUser(null);
    setReservations([]);
    setShowForm(false);
  }, []);

  const handleError = useCallback((error) => {
    alert(error.message);
    if (error.status === 401) logout();
  }, [logout]);

  const loadReservations = useCallback(() => {
    return api("/reservations")
      .then(setReservations)
      .catch(handleError);
  }, [handleError]);

  // Automatyczny odczyt z bazy po zalogowaniu i po odświeżeniu strony
  useEffect(() => {
    if (user) loadReservations();
  }, [user, loadReservations]);

  function handleLogin(session) {
    saveSession(session);
    setUser(session.user);
  }

  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    date: "",
    lane: "",
    start: 0,
    duration: 60,
    name: "",
  });

  const lanes = [1, 2, 3, 4, 5, 6];

  const timeSlots = [];

  for (
    let minutes = 6 * 60;
    minutes < 24 * 60;
    minutes += 10
  ) {
    timeSlots.push(minutes);
  }

  function formatTime(totalMinutes) {
    const hour = Math.floor(
      totalMinutes / 60
    );

    const minute = totalMinutes % 60;

    return `${String(hour).padStart(
      2,
      "0"
    )}:${String(minute).padStart(
      2,
      "0"
    )}`;
  }

  function openReservationForm(
    day,
    lane,
    startMinutes
  ) {
    setFormData({
      date: format(day, "yyyy-MM-dd"),
      lane,
      start: startMinutes,
      duration: 60,
      name: user.name,
    });

    setShowForm(true);
  }

  function saveReservation() {
    const newStart = formData.start;
    const newEnd = formData.start + formData.duration;

    // Sprawdzenie, czy nowa rezerwacja
    // koliduje z istniejącą
    const conflict = reservations.some((reservation) => {
      return (
        reservation.date === formData.date &&
        reservation.lane === formData.lane &&
        newStart < reservation.end &&
        newEnd > reservation.start
      );
    });

    // Jeżeli występuje konflikt
    if (conflict) {
      alert(
        "Ten tor jest już zarezerwowany w wybranych godzinach!"
      );

      return;
    }

    // Sprawdzenie nazwy rezerwującego
    if (!formData.name.trim()) {
      alert("Podaj imię i nazwisko lub nazwę firmy!");
      return;
    }

    // Sprawdzenie godzin otwarcia
    if (newStart < 360 || newEnd > 1440) {
      alert("Rezerwacja musi mieścić się między 06:00 a 24:00!");
      return;
    }

    // Utworzenie rezerwacji
    const newReservation = {
      date: formData.date,
      lane: formData.lane,
      start: newStart,
      end: newEnd,
      name: formData.name.trim(),
    };

    // Zapisanie rezerwacji
    setReservations((prev) => [
      ...prev,
      newReservation,
    ]);
>>>>>>> 6f837c9c7bb9b4176288227848f6d28f6538e47c

    // Jeżeli występuje konflikt
    if (conflict) {
      alert(
        "Ten tor jest już zarezerwowany w wybranych godzinach!"
      );

      return;
    }

    // Sprawdzenie nazwy rezerwującego
    if (!formData.name.trim()) {
      alert("Podaj imię i nazwisko lub nazwę firmy!");
      return;
    }

    // Sprawdzenie godzin otwarcia
    if (newStart < 360 || newEnd > 1440) {
      alert("Rezerwacja musi mieścić się między 06:00 a 24:00!");
      return;
    }

    // Zapis w bazie danych
    try {
      const saved = await api("/reservations", {
        method: "POST",
        body: {
          date: formData.date,
          lane: formData.lane,
          start: newStart,
          end: newEnd,
          name: formData.name.trim(),
        },
      });

      setReservations((prev) => [...prev, saved]);
      setShowForm(false);
    } catch (error) {
      handleError(error);
      // ktoś inny mógł w międzyczasie zająć tor
      if (error.status === 409) loadReservations();
    }
  }

  // function saveReservation() {
  //   const newReservation = {
  //     date: formData.date,
  //     lane: formData.lane,
  //     start: formData.start,
  //     end:
  //       formData.start +
  //       formData.duration,
  //     name: formData.name,
  //   };

  //   setReservations((prev) => [
  //     ...prev,
  //     newReservation,
  //   ]);

  //   setShowForm(false);
  // }

  function getReservation(
    day,
    lane,
    minutes
  ) {
    const currentDate = format(day, "yyyy-MM-dd");

    return reservations.find(
      (reservation) =>
        reservation.date ===
        currentDate &&
        reservation.lane === lane &&
        minutes >=
        reservation.start &&
        minutes < reservation.end
    );
  }

  function hasReservation(date) {
    const currentDate = format(date, "yyyy-MM-dd");

    return reservations.some(
      (reservation) =>
        reservation.date ===
        currentDate
    );
  }
  async function deleteReservation(reservationToDelete) {
    if (!reservationToDelete.mine) {
      alert("To rezerwacja innego użytkownika.");
      return;
    }

    const confirmDelete = window.confirm(
      `Czy usunąć rezerwację ${reservationToDelete.name}?`
    );

    if (!confirmDelete) return;

    try {
      await api(`/reservations/${reservationToDelete.id}`, {
        method: "DELETE",
      });

      setReservations((prev) =>
        prev.filter(
          (reservation) => reservation.id !== reservationToDelete.id
        )
      );
    } catch (error) {
      handleError(error);
    }
  }

  if (!user) {
    return <AuthPanel onLogin={handleLogin} />;
  }

  return (
    <div style={{ padding: "20px" }}>
      <p style={{ marginBottom: "12px" }}>
        Zalogowany: {user.name}{" "}
        <button onClick={logout}>Wyloguj</button>
      </p>

      <div
        style={{
          display: "flex",
          justifyContent: "center",
          marginBottom: "20px",
        }}
      >
        <Calendar
          onChange={setSelectedDate}
          value={selectedDate}
          tileClassName={({
            date,
            view,
          }) => {
            if (
              view === "month" &&
              hasReservation(date)
            ) {
              return "reserved-day";
            }

            return null;
          }}
        />
      </div>

      <h2>Grafik dnia</h2>

      <table
        border="1"
        style={{
          borderCollapse: "collapse",
          textAlign: "center",
          margin: "0 auto",
        }}
      >
        <thead>
          <tr>
            <th>Godzina</th>

            {lanes.map((lane) => (
              <th key={lane}>
                {selectedDate.toLocaleDateString(
                  "pl-PL",
                  {
                    weekday: "long",
                    day: "numeric",
                    month: "numeric",
                    year: "numeric",
                  }
                )}

                <br />

                Tor {lane}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {timeSlots.map(
            (minutes) => (
              <tr key={minutes}>
                <td>
                  {formatTime(
                    minutes
                  )}
                </td>

                {lanes.map(
                  (lane) => {
                    const reservation =
                      getReservation(
                        selectedDate,
                        lane,
                        minutes
                      );

                    return (
                      <td
                        key={`${lane}-${minutes}`}
                        onClick={() => {
                          if (reservation) {
                            deleteReservation(reservation);
                          } else {
                            openReservationForm(
                              selectedDate,
                              lane,
                              minutes
                            );
                          }
                        }}

                        style={{
                          backgroundColor:
                            reservation
                              ? reservation.mine ? "red" : "gray"
                              : "white",

                          color:
                            reservation
                              ? "white"
                              : "black",

                          cursor:
                            reservation && !reservation.mine
                              ? "not-allowed"
                              : "pointer",

                          minWidth:
                            "120px",

                          height:
                            "35px",
                        }}
                      >
                        {reservation
                          ? reservation.name
                          : ""}
                      </td>
                    );
                  }
                )}
              </tr>
            )
          )}
        </tbody>
      </table>

      {showForm && (
        <div className="modal">
          <div className="modal-content">
            <h3>
              Nowa rezerwacja
            </h3>

            <p>
              Data:
              {" "}
              {formData.date}
            </p>

            <p>
              Tor:
              {" "}
              {formData.lane}
            </p>

            <p>
              Start:
              {" "}
              {formatTime(
                formData.start
              )}
            </p>

            <input
              type="text"
              placeholder="Imię i nazwisko lub nazwa Firmy"
              value={
                formData.name
              }
              onChange={(e) =>
                setFormData({
                  ...formData,
                  name:
                    e.target
                      .value,
                })
              }
            />

            <br />
            <br />

            <select
              value={
                formData.duration
              }
              onChange={(e) =>
                setFormData({
                  ...formData,
                  duration:
                    Number(
                      e.target
                        .value
                    ),
                })
              }
            >
              <option value={30}>
                30 min
              </option>

              <option value={40}>
                40 min
              </option>

              <option value={50}>
                50 min
              </option>

              <option value={60}>
                60 min
              </option>

              <option value={70}>
                70 min
              </option>

              <option value={80}>
                80 min
              </option>

              <option value={90}>
                90 min
              </option>

              <option value={100}>
                100 min
              </option>
              <option value={110}>
                110 min
              </option>
              <option value={120}>
                120 min
              </option>
            </select>

            <br />
            <br />

            <button
              onClick={
                saveReservation
              }
            >
              Zarezerwuj
            </button>

            <button
              style={{
                marginLeft:
                  "10px",
              }}
              onClick={() =>
                setShowForm(
                  false
                )
              }
            >
              Anuluj
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
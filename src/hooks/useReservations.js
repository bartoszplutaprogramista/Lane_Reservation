import { useCallback, useEffect, useState } from "react";
import { api } from "../api";
import { CLOSING, OPENING } from "../utils/time";

export default function useReservations(user, onSessionExpired) {
  const [reservations, setReservations] = useState([]);

  const [message, setMessage] = useState("");
  const closeMessage = useCallback(() => setMessage(""), []);

  const clearReservations = useCallback(() => setReservations([]), []);

  const handleError = useCallback(
    (error) => {
      alert(error.message);
      if (error.status === 401) {
        clearReservations();
        onSessionExpired();
      }
    },
    [clearReservations, onSessionExpired]
  );

  const loadReservations = useCallback(() => {
    return api("/reservations").then(setReservations).catch(handleError);
  }, [handleError]);

  // Automatyczny odczyt z bazy po zalogowaniu i po odświeżeniu strony
  useEffect(() => {
    if (user) loadReservations();
  }, [user, loadReservations]);

  // Zwraca true, jeśli rezerwacja została zapisana w bazie
  async function addReservation({ date, lane, start, end, name }) {
    const conflict = reservations.some(
      (r) => r.date === date && r.lane === lane && start < r.end && end > r.start
    );

    if (conflict) {
      setMessage("Ten tor jest już zarezerwowany w wybranych godzinach!");
      return false;
    }

    if (!name) {
      setMessage("Podaj imię i nazwisko lub nazwę firmy!");
      return false;
    }

    if (start < OPENING || end > CLOSING) {
      setMessage("Rezerwacja musi mieścić się między 06:00 a 24:00!");
      return false;
    }

    try {
      const saved = await api("/reservations", {
        method: "POST",
        body: { date, lane, start, end, name },
      });
      // Dodajemy dopiero to, co potwierdził serwer (z polami id i mine)
      setReservations((prev) => [...prev, saved]);
      return true;
    } catch (error) {
      handleError(error);
      // ktoś inny mógł w międzyczasie zająć tor
      if (error.status === 409) loadReservations();
      return false;
    }
  }

  async function deleteReservation(reservation) {
    if (!reservation.mine) {
      alert("To rezerwacja innego użytkownika.");
      return;
    }

    if (!window.confirm(`Czy usunąć rezerwację ${reservation.name}?`)) return;

    try {
      await api(`/reservations/${reservation.id}`, { method: "DELETE" });
      setReservations((prev) => prev.filter((r) => r.id !== reservation.id));
    } catch (error) {
      handleError(error);
    }
  }

  // return { reservations, addReservation, deleteReservation, clearReservations };
  return {
  reservations,
  addReservation,
  deleteReservation,
  clearReservations,
  message,
  closeMessage,
};
}

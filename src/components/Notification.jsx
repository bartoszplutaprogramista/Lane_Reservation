import { useEffect } from "react";

export default function Notification({ message, onClose }) {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [message, onClose]);

  if (!message) return null;

  return (
    <div
      role="alert"
      className="alert alert-warning alert-dismissible shadow position-fixed top-0 start-50 translate-middle-x mt-3"
      style={{ zIndex: 2000, width: "min(420px, calc(100% - 32px))" }}
    >
      {message}
      <button type="button" className="btn-close" aria-label="Zamknij" onClick={onClose} />
    </div>
  );
}
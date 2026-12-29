export default function UserBar({ name, onLogout }) {
  return (
    <p style={{ marginBottom: "12px" }}>
      Zalogowany: {name} <button className="btn btn-outline-danger btn-sm ms-2" onClick={onLogout}>Wyloguj</button>
    </p>
  );
}

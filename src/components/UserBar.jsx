export default function UserBar({ name, onLogout }) {
  return (
    <p style={{ marginBottom: "12px" }}>
      Zalogowany: {name} <button onClick={onLogout}>Wyloguj</button>
    </p>
  );
}

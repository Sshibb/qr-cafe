export default function Navbar({ user, onLogout }) {
  return (
    <nav className="navbar">
      <div className="navbar-left">
        <h1>☕ Кафе</h1>
      </div>
      <div className="navbar-right">
        <span className="user-info">
          {user.role === 'customer' ? '👤' : '👨‍💼'} {user.name}
        </span>
        <button className="btn-logout" onClick={onLogout}>
          Выход
        </button>
      </div>
    </nav>
  );
}

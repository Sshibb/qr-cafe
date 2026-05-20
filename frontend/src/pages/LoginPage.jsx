import { useState } from 'react';
import { authAPI } from '../api';
import '../styles/Auth.css';

export default function LoginPage({ onLoginSuccess }) {
  const [email, setEmail] = useState('customer@cafe.com');
  const [password, setPassword] = useState('customer123');
  const [role, setRole] = useState('customer');
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      let result;
      if (isLogin) {
        result = await authAPI.login(email, password);
      } else {
        result = await authAPI.register(email, password, name, role);
      }

      localStorage.setItem('token', result.data.token);
      localStorage.setItem('user', JSON.stringify(result.data));
      onLoginSuccess(result.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>☕ Кафе Меню</h1>
        
        <div className="auth-tabs">
          <button
            className={`tab ${isLogin ? 'active' : ''}`}
            onClick={() => setIsLogin(true)}
          >
            Вход
          </button>
          <button
            className={`tab ${!isLogin ? 'active' : ''}`}
            onClick={() => setIsLogin(false)}
          >
            Регистрация
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Пароль</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {!isLogin && (
            <>
              <div className="form-group">
                <label>Имя</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Роль</label>
                <select value={role} onChange={(e) => setRole(e.target.value)}>
                  <option value="customer">Покупатель</option>
                  <option value="seller">Продавец</option>
                </select>
              </div>
            </>
          )}

          {error && <div className="error-message">{error}</div>}

          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Загрузка...' : isLogin ? 'Войти' : 'Зарегистрироваться'}
          </button>
        </form>

        {isLogin && (
          <div className="demo-info">
            <p><strong>Demo аккаунты:</strong></p>
            <p>👤 Покупатель: customer@cafe.com / customer123</p>
            <p>👨‍💼 Продавец: seller@cafe.com / seller123</p>
          </div>
        )}
      </div>
    </div>
  );
}

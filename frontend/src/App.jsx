import { useState, useEffect } from 'react';
import LoginPage from './pages/LoginPage';
import CustomerPage from './pages/CustomerPage';
import SellerPage from './pages/SellerPage';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const handleLoginSuccess = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  if (loading) {
    return <div className="loading">Загрузка...</div>;
  }

  if (!user) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  if (user.role === 'seller') {
    return <SellerPage user={user} onLogout={handleLogout} />;
  }

  return <CustomerPage user={user} onLogout={handleLogout} />;
}

export default App;

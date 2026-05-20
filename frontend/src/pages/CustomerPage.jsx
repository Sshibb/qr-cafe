import { useState, useEffect } from 'react';
import { menuAPI, orderAPI, bonusesAPI } from '../api';
import Navbar from '../components/Navbar';
import MenuList from '../components/MenuList';
import Cart from '../components/Cart';
import '../styles/Customer.css';

export default function CustomerPage({ user, onLogout }) {
  const [menu, setMenu] = useState([]);
  const [cart, setCart] = useState([]);
  const [bonuses, setBonuses] = useState(user.bonuses);
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState('menu');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadMenu();
    loadBonuses();
    loadOrders();
  }, []);

  const loadMenu = async () => {
    try {
      const result = await menuAPI.getAll();
      setMenu(result.data);
    } catch (err) {
      setError('Ошибка загрузки меню');
    }
  };

  const loadBonuses = async () => {
    try {
      const result = await bonusesAPI.getBalance();
      setBonuses(result.data.bonuses);
    } catch (err) {
      console.error('Ошибка загрузки бонусов');
    }
  };

  const loadOrders = async () => {
    try {
      const result = await orderAPI.getCustomerHistory();
      setOrders(result.data);
    } catch (err) {
      console.error('Ошибка загрузки заказов');
    }
  };

  const addToCart = (item) => {
    const existing = cart.find(c => c.id === item.id);
    if (existing) {
      setCart(cart.map(c =>
        c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c
      ));
    } else {
      setCart([...cart, { ...item, quantity: 1 }]);
    }
  };

  const removeFromCart = (itemId) => {
    setCart(cart.filter(c => c.id !== itemId));
  };

  const updateCartQuantity = (itemId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
    } else {
      setCart(cart.map(c =>
        c.id === itemId ? { ...c, quantity } : c
      ));
    }
  };

  const calculateTotal = () => {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

  const handleCheckout = async (bonusesUsed) => {
    if (cart.length === 0) {
      setError('Корзина пуста');
      return;
    }

    setLoading(true);
    try {
      const cartItems = cart.map(({ id, quantity }) => ({ id, quantity }));
      const result = await orderAPI.create(cartItems, bonusesUsed);
      
      setCart([]);
      await loadBonuses();
      await loadOrders();
      
      alert(`Заказ создан! ID: ${result.data.id}\nВы заработали ${result.data.bonuses_earned} бонусов`);
      setActiveTab('orders');
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка при создании заказа');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="customer-page">
      <Navbar user={user} onLogout={onLogout} />
      
      <div className="customer-container">
        <div className="tabs">
          <button
            className={`tab-button ${activeTab === 'menu' ? 'active' : ''}`}
            onClick={() => setActiveTab('menu')}
          >
            📋 Меню
          </button>
          <button
            className={`tab-button ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            📦 Мои заказы ({orders.length})
          </button>
          <button
            className={`tab-button ${activeTab === 'bonuses' ? 'active' : ''}`}
            onClick={() => setActiveTab('bonuses')}
          >
            🎁 Бонусы: {bonuses}
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}

        <div className="content">
          {activeTab === 'menu' && (
            <div className="menu-section">
              <div className="menu-main">
                <MenuList menu={menu} onAddToCart={addToCart} />
              </div>
              <div className="cart-sidebar">
                <Cart
                  cart={cart}
                  bonuses={bonuses}
                  onRemove={removeFromCart}
                  onUpdateQuantity={updateCartQuantity}
                  onCheckout={handleCheckout}
                  loading={loading}
                />
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="orders-section">
              <h2>Ваши заказы</h2>
              {orders.length === 0 ? (
                <p className="no-data">У вас нет заказов</p>
              ) : (
                <div className="orders-list">
                  {orders.map(order => (
                    <div key={order.id} className="order-card">
                      <div className="order-header">
                        <span className="order-id">Заказ #{order.id}</span>
                        <span className={`order-status ${order.status}`}>
                          {order.status === 'pending' && '⏳ В ожидании'}
                          {order.status === 'ready' && '✅ Готов'}
                          {order.status === 'completed' && '🎉 Завершен'}
                        </span>
                      </div>
                      <div className="order-details">
                        <p>Сумма: <strong>{order.total_price}₽</strong></p>
                        <p>Бонусов использовано: <strong>{order.bonuses_used}</strong></p>
                        <p>Дата: {new Date(order.created_at).toLocaleString('ru')}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'bonuses' && (
            <div className="bonuses-section">
              <h2>🎁 Ваши бонусы: {bonuses}</h2>
              <p>1 бонус = 1 рубль скидки</p>
              <p>За каждую покупку вы получаете 10% от суммы в виде бонусов</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

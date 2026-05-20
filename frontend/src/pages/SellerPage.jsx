import { useState, useEffect } from 'react';
import { orderAPI, menuAPI } from '../api';
import Navbar from '../components/Navbar';
import '../styles/Seller.css';

export default function SellerPage({ user, onLogout }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('orders');
  const [showMenuForm, setShowMenuForm] = useState(false);
  const [menu, setMenu] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: 'Other',
  });

  useEffect(() => {
    loadOrders();
    loadMenu();
  }, []);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const result = await orderAPI.getSellerAll();
      setOrders(result.data);
    } catch (err) {
      setError('Ошибка загрузки заказов');
    } finally {
      setLoading(false);
    }
  };

  const loadMenu = async () => {
    try {
      const result = await menuAPI.getAll();
      setMenu(result.data);
    } catch (err) {
      console.error('Ошибка загрузки меню');
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      await orderAPI.updateStatus(orderId, status);
      loadOrders();
    } catch (err) {
      setError('Ошибка обновления статуса');
    }
  };

  const handleAddMenuItem = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.price) {
      setError('Заполните все обязательные поля');
      return;
    }

    try {
      await menuAPI.create({
        ...formData,
        price: parseFloat(formData.price),
      });
      setFormData({ name: '', description: '', price: '', category: 'Other' });
      setShowMenuForm(false);
      loadMenu();
      alert('Товар добавлен в меню!');
    } catch (err) {
      setError('Ошибка при добавлении товара');
    }
  };

  const handleDeleteMenuItem = async (id) => {
    if (confirm('Удалить этот товар?')) {
      try {
        await menuAPI.delete(id);
        loadMenu();
      } catch (err) {
        setError('Ошибка при удалении товара');
      }
    }
  };

  return (
    <div className="seller-page">
      <Navbar user={user} onLogout={onLogout} />

      <div className="seller-container">
        <div className="tabs">
          <button
            className={`tab-button ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            📦 Заказы ({orders.length})
          </button>
          <button
            className={`tab-button ${activeTab === 'menu' ? 'active' : ''}`}
            onClick={() => setActiveTab('menu')}
          >
            🍕 Управление меню
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}

        <div className="content">
          {activeTab === 'orders' && (
            <div className="orders-section">
              <h2>Входящие заказы</h2>
              {loading ? (
                <p>Загрузка...</p>
              ) : orders.length === 0 ? (
                <p className="no-data">Нет заказов</p>
              ) : (
                <div className="orders-table">
                  {orders.map(order => (
                    <div key={order.id} className="order-card-seller">
                      <div className="order-info">
                        <h3>Заказ #{order.id}</h3>
                        <p><strong>Клиент:</strong> ID {order.user_id}</p>
                        <p><strong>Сумма:</strong> {order.total_price}₽</p>
                        <p><strong>Бонусов использовано:</strong> {order.bonuses_used}</p>
                        <p><strong>Товары:</strong></p>
                        <ul className="items-list">
                          {order.items?.map((item, idx) => (
                            <li key={idx}>
                              {item.name} x{item.quantity}
                            </li>
                          ))}
                        </ul>
                        <p><strong>Дата:</strong> {new Date(order.created_at).toLocaleString('ru')}</p>
                      </div>
                      
                      <div className="order-actions">
                        <div className="status-group">
                          <p><strong>Статус:</strong></p>
                          <select
                            value={order.status}
                            onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                            className={`status-select ${order.status}`}
                          >
                            <option value="pending">⏳ В ожидании</option>
                            <option value="ready">✅ Готов к отправке</option>
                            <option value="completed">🎉 Завершен</option>
                            <option value="cancelled">❌ Отменен</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'menu' && (
            <div className="menu-section">
              <div className="menu-header">
                <h2>Управление меню</h2>
                <button
                  className="btn-primary"
                  onClick={() => setShowMenuForm(!showMenuForm)}
                >
                  {showMenuForm ? '✕ Отмена' : '+ Добавить товар'}
                </button>
              </div>

              {showMenuForm && (
                <form onSubmit={handleAddMenuItem} className="menu-form">
                  <div className="form-group">
                    <label>Название *</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Описание</label>
                    <textarea
                      value={formData.description}
                      onChange={(e) =>
                        setFormData({ ...formData, description: e.target.value })
                      }
                    />
                  </div>

                  <div className="form-group">
                    <label>Цена *</label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.price}
                      onChange={(e) =>
                        setFormData({ ...formData, price: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Категория</label>
                    <select
                      value={formData.category}
                      onChange={(e) =>
                        setFormData({ ...formData, category: e.target.value })
                      }
                    >
                      <option value="Напитки">Напитки</option>
                      <option value="Выпечка">Выпечка</option>
                      <option value="Сэндвичи">Сэндвичи</option>
                      <option value="Салаты">Салаты</option>
                      <option value="Other">Другое</option>
                    </select>
                  </div>

                  <button type="submit" className="btn-primary">
                    Добавить
                  </button>
                </form>
              )}

              <div className="menu-list">
                <h3>Текущее меню ({menu.length})</h3>
                {menu.length === 0 ? (
                  <p className="no-data">Меню пусто</p>
                ) : (
                  <div className="menu-items">
                    {menu.map(item => (
                      <div key={item.id} className="menu-item-card">
                        <div className="item-info">
                          <h4>{item.name}</h4>
                          <p className="description">{item.description}</p>
                          <p className="category">{item.category}</p>
                          <p className="price">{item.price}₽</p>
                        </div>
                        <button
                          className="btn-delete"
                          onClick={() => handleDeleteMenuItem(item.id)}
                        >
                          🗑️ Удалить
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

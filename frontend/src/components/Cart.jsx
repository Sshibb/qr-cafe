import { useState } from 'react';

export default function Cart({ cart, bonuses, onRemove, onUpdateQuantity, onCheckout, loading }) {
  const [bonusesUsed, setBonusesUsed] = useState(0);

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const finalTotal = Math.max(0, total - bonusesUsed);

  const handleBonusChange = (e) => {
    const value = Math.min(parseInt(e.target.value) || 0, bonuses, total);
    setBonusesUsed(value);
  };

  return (
    <div className="cart">
      <h3>🛒 Корзина</h3>
      
      {cart.length === 0 ? (
        <p className="empty-cart">Корзина пуста</p>
      ) : (
        <>
          <div className="cart-items">
            {cart.map(item => (
              <div key={item.id} className="cart-item">
                <div className="item-info">
                  <h5>{item.name}</h5>
                  <p className="item-price">{item.price}₽</p>
                </div>
                <div className="item-controls">
                  <button onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}>
                    −
                  </button>
                  <span>{item.quantity}</span>
                  <button onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}>
                    +
                  </button>
                </div>
                <span className="item-subtotal">
                  {item.price * item.quantity}₽
                </span>
                <button
                  className="btn-remove"
                  onClick={() => onRemove(item.id)}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          <div className="cart-summary">
            <div className="summary-line">
              <span>Сумма:</span>
              <strong>{total}₽</strong>
            </div>

            {bonuses > 0 && (
              <div className="bonus-section">
                <label>Использовать бонусы:</label>
                <div className="bonus-input">
                  <input
                    type="number"
                    min="0"
                    max={Math.min(bonuses, total)}
                    value={bonusesUsed}
                    onChange={handleBonusChange}
                  />
                  <span className="bonus-available">/ {bonuses} доступно</span>
                </div>
                <p className="bonus-discount">Скидка: -{bonusesUsed}₽</p>
              </div>
            )}

            <div className="summary-line total">
              <span>Итого:</span>
              <strong>{finalTotal}₽</strong>
            </div>

            <button
              className="btn-checkout"
              onClick={() => onCheckout(bonusesUsed)}
              disabled={loading || cart.length === 0}
            >
              {loading ? 'Оформление...' : 'Оформить заказ'}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

const express = require('express');
const db = require('../database');
const { verifyToken, verifyRole } = require('../middleware/auth');

const router = express.Router();

// Create order (customer)
router.post('/', verifyToken, verifyRole('customer'), (req, res) => {
  const { items, bonusesUsed } = req.body;
  const userId = req.user.id;

  if (!items || items.length === 0) {
    return res.status(400).json({ error: 'Order must contain items' });
  }

  let totalPrice = 0;
  const itemIds = items.map(item => item.id);

  // Get prices from database
  const placeholders = itemIds.map(() => '?').join(',');
  db.all(`SELECT id, price FROM menu_items WHERE id IN (${placeholders})`, itemIds, (err, menuItems) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    const menuMap = {};
    menuItems.forEach(item => {
      menuMap[item.id] = item.price;
    });

    items.forEach(item => {
      if (menuMap[item.id]) {
        totalPrice += menuMap[item.id] * item.quantity;
      }
    });

    const bonusUsed = bonusesUsed || 0;
    const finalPrice = Math.max(0, totalPrice - bonusUsed);

    // Check user has enough bonuses
    db.get('SELECT bonuses FROM users WHERE id = ?', [userId], (err, user) => {
      if (err || !user) {
        return res.status(500).json({ error: 'Database error' });
      }

      if (user.bonuses < bonusUsed) {
        return res.status(400).json({ error: 'Not enough bonuses' });
      }

      const itemsJson = JSON.stringify(items);

      db.run(
        'INSERT INTO orders (user_id, total_price, bonuses_used, items_json, status) VALUES (?, ?, ?, ?, ?)',
        [userId, finalPrice, bonusUsed, itemsJson, 'pending'],
        function(err) {
          if (err) {
            return res.status(500).json({ error: 'Database error' });
          }

          const orderId = this.lastID;

          // Update user bonuses
          const bonusesToAdd = Math.floor(totalPrice * 0.1); // 10% cashback
          const newBonusBalance = user.bonuses - bonusUsed + bonusesToAdd;

          db.run('UPDATE users SET bonuses = ? WHERE id = ?', [newBonusBalance, userId], (err) => {
            if (err) {
              console.error('Error updating bonuses:', err);
            }

            // Log bonus transaction
            if (bonusesToAdd > 0) {
              db.run(
                'INSERT INTO bonuses_history (user_id, amount, reason, order_id) VALUES (?, ?, ?, ?)',
                [userId, bonusesToAdd, 'purchase', orderId]
              );
            }

            if (bonusUsed > 0) {
              db.run(
                'INSERT INTO bonuses_history (user_id, amount, reason, order_id) VALUES (?, ?, ?, ?)',
                [userId, -bonusUsed, 'used_for_purchase', orderId]
              );
            }
          });

          res.json({
            id: orderId,
            user_id: userId,
            total_price: finalPrice,
            bonuses_used: bonusUsed,
            bonuses_earned: bonusesToAdd,
            status: 'pending',
            items: items
          });
        }
      );
    });
  });
});

// Get orders for customer
router.get('/customer/history', verifyToken, verifyRole('customer'), (req, res) => {
  const userId = req.user.id;

  db.all('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC', [userId], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    const orders = rows.map(order => ({
      ...order,
      items: JSON.parse(order.items_json)
    }));

    res.json(orders);
  });
});

// Get all orders for seller
router.get('/seller/all', verifyToken, verifyRole('seller'), (req, res) => {
  db.all('SELECT * FROM orders ORDER BY created_at DESC', (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    const orders = rows.map(order => ({
      ...order,
      items: JSON.parse(order.items_json)
    }));

    res.json(orders);
  });
});

// Update order status (seller only)
router.put('/:id/status', verifyToken, verifyRole('seller'), (req, res) => {
  const { status } = req.body;
  const orderId = req.params.id;

  const validStatuses = ['pending', 'ready', 'completed', 'cancelled'];

  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  db.run('UPDATE orders SET status = ? WHERE id = ?', [status, orderId], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    res.json({ success: true, message: 'Order status updated' });
  });
});

// Get order details
router.get('/:id', verifyToken, (req, res) => {
  const orderId = req.params.id;

  db.get('SELECT * FROM orders WHERE id = ?', [orderId], (err, order) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Check permissions
    if (req.user.role === 'customer' && order.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    order.items = JSON.parse(order.items_json);
    res.json(order);
  });
});

module.exports = router;

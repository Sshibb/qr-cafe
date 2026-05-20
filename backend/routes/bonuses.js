const express = require('express');
const db = require('../database');
const { verifyToken, verifyRole } = require('../middleware/auth');

const router = express.Router();

// Get user bonus balance
router.get('/balance', verifyToken, (req, res) => {
  const userId = req.user.id;

  db.get('SELECT bonuses FROM users WHERE id = ?', [userId], (err, row) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    if (!row) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ bonuses: row.bonuses });
  });
});

// Get bonus history
router.get('/history', verifyToken, (req, res) => {
  const userId = req.user.id;

  db.all(
    'SELECT * FROM bonuses_history WHERE user_id = ? ORDER BY created_at DESC',
    [userId],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      res.json(rows);
    }
  );
});

// Add bonuses (admin/system only)
router.post('/add', verifyToken, verifyRole('seller'), (req, res) => {
  const { userId, amount, reason } = req.body;

  if (!userId || !amount || !reason) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  db.get('SELECT bonuses FROM users WHERE id = ?', [userId], (err, user) => {
    if (err || !user) {
      return res.status(500).json({ error: 'Database error' });
    }

    const newBalance = user.bonuses + amount;

    db.run('UPDATE users SET bonuses = ? WHERE id = ?', [newBalance, userId], (err) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      db.run(
        'INSERT INTO bonuses_history (user_id, amount, reason) VALUES (?, ?, ?)',
        [userId, amount, reason],
        (err) => {
          if (err) {
            return res.status(500).json({ error: 'Database error' });
          }

          res.json({ success: true, newBalance });
        }
      );
    });
  });
});

module.exports = router;

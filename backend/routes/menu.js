const express = require('express');
const db = require('../database');
const { verifyToken, verifyRole } = require('../middleware/auth');

const router = express.Router();

// Get all menu items
router.get('/', (req, res) => {
  db.all('SELECT * FROM menu_items WHERE available = 1 ORDER BY category', (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(rows);
  });
});

// Get menu item by ID
router.get('/:id', (req, res) => {
  db.get('SELECT * FROM menu_items WHERE id = ?', [req.params.id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    if (!row) {
      return res.status(404).json({ error: 'Menu item not found' });
    }
    res.json(row);
  });
});

// Create menu item (seller only)
router.post('/', verifyToken, verifyRole('seller'), (req, res) => {
  const { name, description, price, category, available } = req.body;

  if (!name || price === undefined) {
    return res.status(400).json({ error: 'Name and price required' });
  }

  db.run(
    'INSERT INTO menu_items (name, description, price, category, available) VALUES (?, ?, ?, ?, ?)',
    [name, description || '', price, category || 'Other', available !== false ? 1 : 0],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json({ id: this.lastID, name, description, price, category, available });
    }
  );
});

// Update menu item (seller only)
router.put('/:id', verifyToken, verifyRole('seller'), (req, res) => {
  const { name, description, price, category, available } = req.body;
  const id = req.params.id;

  let updates = [];
  let values = [];

  if (name !== undefined) {
    updates.push('name = ?');
    values.push(name);
  }
  if (description !== undefined) {
    updates.push('description = ?');
    values.push(description);
  }
  if (price !== undefined) {
    updates.push('price = ?');
    values.push(price);
  }
  if (category !== undefined) {
    updates.push('category = ?');
    values.push(category);
  }
  if (available !== undefined) {
    updates.push('available = ?');
    values.push(available ? 1 : 0);
  }

  if (updates.length === 0) {
    return res.status(400).json({ error: 'No fields to update' });
  }

  values.push(id);

  db.run(`UPDATE menu_items SET ${updates.join(', ')} WHERE id = ?`, values, function(err) {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json({ success: true, message: 'Menu item updated' });
  });
});

// Delete menu item (seller only)
router.delete('/:id', verifyToken, verifyRole('seller'), (req, res) => {
  db.run('DELETE FROM menu_items WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json({ success: true, message: 'Menu item deleted' });
  });
});

module.exports = router;

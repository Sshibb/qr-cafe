const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.join(__dirname, '../cafe.db');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Database connection error:', err);
  } else {
    console.log('Connected to SQLite database');
    initDB();
  }
});

function initDB() {
  db.serialize(() => {
    // Users table
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        name TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'customer',
        bonuses INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Menu items table
    db.run(`
      CREATE TABLE IF NOT EXISTS menu_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT,
        price REAL NOT NULL,
        category TEXT,
        available INTEGER DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Orders table
    db.run(`
      CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        total_price REAL NOT NULL,
        bonuses_used INTEGER DEFAULT 0,
        status TEXT DEFAULT 'pending',
        items_json TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
      )
    `);

    // Bonuses history
    db.run(`
      CREATE TABLE IF NOT EXISTS bonuses_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        amount INTEGER NOT NULL,
        reason TEXT NOT NULL,
        order_id INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id),
        FOREIGN KEY (order_id) REFERENCES orders(id)
      )
    `, () => {
      seedDemoData();
    });
  });
}

function seedDemoData() {
  // Check if demo data already exists
  db.get('SELECT COUNT(*) as count FROM users', (err, row) => {
    if (err) {
      console.error('Error checking users:', err);
      return;
    }

    if (row.count === 0) {
      console.log('Seeding demo data...');

      const hashedPasswordCustomer = bcrypt.hashSync('customer123', 10);
      const hashedPasswordSeller = bcrypt.hashSync('seller123', 10);

      // Insert demo users
      db.run(
        'INSERT INTO users (email, password, name, role, bonuses) VALUES (?, ?, ?, ?, ?)',
        ['customer@cafe.com', hashedPasswordCustomer, 'Иван Покупатель', 'customer', 100]
      );

      db.run(
        'INSERT INTO users (email, password, name, role) VALUES (?, ?, ?, ?)',
        ['seller@cafe.com', hashedPasswordSeller, 'Мария Продавец', 'seller']
      );

      // Insert demo menu items
      const menuItems = [
        ['Капучино', 'Классический кофе с молочной пеной', 250, 'Напитки', 1],
        ['Эспрессо', 'Крепкий черный кофе', 180, 'Напитки', 1],
        ['Латте', 'Кофе с молоком и ванилью', 280, 'Напитки', 1],
        ['Матча латте', 'Зеленый чай матча с молоком', 300, 'Напитки', 1],
        ['Круассан', 'Хрустящий французский круассан', 150, 'Выпечка', 1],
        ['Шоколадный пирог', 'Нежный пирог с шоколадом', 200, 'Выпечка', 1],
        ['Чизкейк', 'Классический чизкейк с черникой', 280, 'Выпечка', 1],
        ['Панини Прошутто', 'Горячий сэндвич с ветчиной и сыром', 320, 'Сэндвичи', 1],
        ['Панини Овощное', 'Сэндвич с овощами гриль', 280, 'Сэндвичи', 1],
        ['Салат Цезарь', 'Классический салат с курицей', 350, 'Салаты', 1],
      ];

      const stmt = db.prepare(
        'INSERT INTO menu_items (name, description, price, category, available) VALUES (?, ?, ?, ?, ?)'
      );

      menuItems.forEach(item => {
        stmt.run(item);
      });

      stmt.finalize();
      console.log('Demo data seeded successfully');
    }
  });
}

db.configure('busyTimeout', 10000);

module.exports = db;

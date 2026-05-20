# ☕ Café Web Application

Полнофункциональное веб-приложение для кафе с системой заказов, управлением меню и системой бонусов.

## 🚀 Запуск приложения

### Способ 1: Запуск обоих серверов одновременно
```bash
npm run dev
```

Это запустит:
- Backend на `http://localhost:5000`
- Frontend на `http://localhost:3000`

### Способ 2: Запуск отдельно

**Backend:**
```bash
npm run dev:backend
```

**Frontend (в отдельном терминале):**
```bash
npm run dev:frontend
```

## 📋 Demo аккаунты

### Покупатель
- **Email:** customer@cafe.com
- **Пароль:** customer123
- **Стартовые бонусы:** 100

### Продавец
- **Email:** seller@cafe.com
- **Пароль:** seller123

## 🎯 Функциональность

### 👤 Для покупателей

- ✅ Просмотр полного меню (категории: Напитки, Выпечка, Сэндвичи, Салаты)
- ✅ Добавление товаров в корзину
- ✅ Использование бонусов как скидка (1 бонус = 1 рубль)
- ✅ Оформление заказа на самовывоз
- ✅ Просмотр истории заказов
- ✅ Получение бонусов за каждую покупку (10% кэшбек)
- ✅ Отслеживание статуса заказа (В ожидании → Готов → Завершен)

### 👨‍💼 Для продавцов

- ✅ Просмотр всех входящих заказов
- ✅ Изменение статуса заказа в реальном времени
- ✅ Добавление новых товаров в меню
- ✅ Удаление товаров из меню
- ✅ Просмотр деталей заказа (товары, сумма, использованные бонусы)

## 💾 База данных

Приложение использует **SQLite** с автоматическим созданием таблиц:

- **users** - информация о пользователях и их бонусы
- **menu_items** - товары в меню
- **orders** - заказы (статус, сумма, использованные бонусы)
- **bonuses_history** - история всех транзакций бонусов

**Демо меню** автоматически загружается при первом запуске:
- Напитки (Капучино, Эспрессо, Латте, Матча латте)
- Выпечка (Круассан, Шоколадный пирог, Чизкейк)
- Сэндвичи (Панини с ветчиной, Панини овощное)
- Салаты (Салат Цезарь)

## 🏗️ Структура проекта

```
Cafe/
├── backend/
│   ├── server.js              # Main Express server
│   ├── database.js            # SQLite connection & init
│   ├── .env                   # Backend config
│   ├── middleware/
│   │   └── auth.js            # JWT auth middleware
│   └── routes/
│       ├── auth.js            # Login/Register
│       ├── menu.js            # Menu CRUD
│       ├── orders.js          # Orders management
│       └── bonuses.js         # Bonuses system
├── frontend/
│   ├── src/
│   │   ├── App.jsx            # Main component with routing
│   │   ├── api.js             # Axios API client
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx  # Auth page
│   │   │   ├── CustomerPage.jsx
│   │   │   └── SellerPage.jsx
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── MenuList.jsx
│   │   │   └── Cart.jsx
│   │   └── styles/
│   │       ├── Common.css
│   │       ├── Auth.css
│   │       ├── Customer.css
│   │       └── Seller.css
│   └── package.json
├── package.json               # Root scripts
└── README.md
```

## 🔐 Безопасность

- Пароли хешируются с bcryptjs (10 раундов)
- JWT токены для аутентификации (30 дней)
- CORS настроен для безопасности
- Role-based access control (customer/seller)

## 💰 Система бонусов

1. **Получение:**
   - При регистрации: 50 бонусов
   - За каждую покупку: 10% от суммы в бонусах

2. **Использование:**
   - 1 бонус = 1 рубль скидки
   - Можно использовать при оформлении заказа
   - Максимум скидка = сумма заказа

3. **История:**
   - Все операции записываются в bonuses_history
   - Можно просмотреть историю в личном кабинете

## 🛠️ Технологический стек

- **Frontend:** React 19 + Vite + Axios
- **Backend:** Express.js + Node.js
- **Database:** SQLite3
- **Authentication:** JWT + bcryptjs
- **Styling:** CSS3 с responsive design

## 📱 Ответственный дизайн

Приложение полностью адаптировано под:
- Desktop (1920px+)
- Tablet (768px - 1024px)
- Mobile (< 768px)

## 🚦 API Endpoints

### Auth
- `POST /api/auth/register` - Регистрация
- `POST /api/auth/login` - Вход
- `GET /api/auth/me` - Информация о текущем пользователе

### Menu
- `GET /api/menu` - Все товары
- `GET /api/menu/:id` - Товар по ID
- `POST /api/menu` - Добавить товар (seller only)
- `PUT /api/menu/:id` - Обновить товар (seller only)
- `DELETE /api/menu/:id` - Удалить товар (seller only)

### Orders
- `POST /api/orders` - Создать заказ
- `GET /api/orders/customer/history` - История заказов покупателя
- `GET /api/orders/seller/all` - Все заказы (seller)
- `PUT /api/orders/:id/status` - Обновить статус (seller)

### Bonuses
- `GET /api/bonuses/balance` - Текущий баланс бонусов
- `GET /api/bonuses/history` - История бонусов
- `POST /api/bonuses/add` - Добавить бонусы (seller)

## 📝 Лицензия

ISC

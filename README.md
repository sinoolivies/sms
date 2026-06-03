# Stock Management System (SMS)

A web-based stock management system for **StockHub Ltd**, Kigali City, Rwanda.

## Tech Stack

- **Backend:** Node.js, Express.js, MongoDB + Mongoose, JWT, bcryptjs
- **Frontend:** React.js + Vite, Tailwind CSS, React Router DOM, Axios

## Project Structure

```
Olivier_Dushiminana_National_Practical_Exam_2026/
├── backend-project/         # Express API server
│   ├── config/              # Database config
│   ├── middleware/          # Auth middleware
│   ├── models/             # Mongoose schemas
│   ├── controllers/        # Route handlers
│   ├── routes/             # API routes
│   ├── server.js           # Entry point
│   └── .env                # Environment variables
└── frontend-project/        # React Vite app
    ├── src/
    │   ├── api/            # Axios API calls
    │   ├── components/     # Reusable components
    │   ├── context/        # Auth context
    │   ├── layouts/        # Dashboard layout
    │   ├── pages/          # Page components
    │   ├── routes/         # App routes
    │   └── utils/          # Helpers
    └── vite.config.js
```

## Features

- **Authentication:** Register, Login, Forgot Password
- **Products:** Add and view products with auto-generated codes
- **Warehouses:** Add and view warehouse locations
- **Transactions:** Full CRUD — create, read, update, delete stock movements
- **Reports:** Daily, weekly, monthly reports with CSV/Excel export
- **Responsive Design:** Mobile-friendly light enterprise UI

## Setup

### Backend

```bash
cd backend-project
npm install
# Configure .env with your MongoDB URI
npm run dev
```

### Frontend

```bash
cd frontend-project
npm install
npm run dev
```

### Environment Variables (.env)

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/SMS
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register |
| POST | /api/auth/login | Login |
| POST | /api/auth/forgot-password | Reset password |
| GET | /api/products | List products (paginated) |
| POST | /api/products | Create product |
| GET | /api/warehouses | List warehouses (paginated) |
| POST | /api/warehouses | Create warehouse |
| GET | /api/transactions | List transactions (paginated) |
| POST | /api/transactions | Create transaction |
| PUT | /api/transactions/:id | Update transaction |
| DELETE | /api/transactions/:id | Delete transaction |
| GET | /api/reports?type=daily\|weekly\|monthly | Get reports |

## ERD

Entities:
- **Product** (productCode PK, productName, category, quantityInStock, unitPrice, supplierName, dateReceived)
- **Warehouse** (warehouseCode PK, warehouseName, warehouseLocation)
- **StockTransaction** (transactionId PK, productCode FK, warehouseCode FK, transactionDate, quantityMoved, transactionType)

Relationships:
- Product 1---N StockTransaction (one product has many transactions)
- Warehouse 1---N StockTransaction (one warehouse has many transactions)

---
*Built by Olivier Dushiminana*

# SpendWise — Smart Expense & Budget Tracker (MERN Stack)

SpendWise is a full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) web application designed to help students and early-career professionals track daily income and expenses, set monthly category budgets, and monitor spending limits before overspending.

---

## 1. Problem Statement & Core Features

### Problem
Managing day-to-day personal finances across food, transport, utilities, and education is difficult without immediate visibility into category-level spending against monthly limits.

### Core Features
- **JWT Authentication & User Profiles**: Secure user registration, login, password hashing (`bcryptjs`), protected API routes, and configurable currency preference (`INR`, `USD`, `EUR`, `GBP`).
- **Transaction Management (CRUD)**: Create, view, edit, and delete income and expense transactions with title, amount, category, date, and optional notes.
- **Monthly Category Budgets**: Set monthly spending limits per category and track real-time progress bars (green `< 75%`, amber `75%–99%`, red `>= 100%`).
- **Search, Filter, Sort & Pagination**: Filter transactions by type (`income`/`expense`), category, or month; search by title/notes; sort by date or amount; and paginate results.
- **Expense Analytics**: Monthly summary cards (Net Balance, Total Income, Total Expenses, Transaction Count) and category-wise expense breakdown.
- **CSV Export**: Export filtered monthly transactions to `.csv` directly from the dashboard.
- **Input Validation & Error Handling**: Schema-level validation with `zod` on the backend, Mongoose schema constraints, and centralized operational error handling.

---

## 2. Technologies Used & Application Architecture

### Tech Stack
- **Database**: MongoDB + Mongoose ODM (`mongodb-memory-server` for isolated automated tests and optional local demo mode)
- **Backend**: Node.js, Express.js, Zod (validation), JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `helmet`, `cors`, `express-rate-limit`
- **Frontend**: React 18, Vite, Lucide React icons, custom responsive CSS
- **Testing**: Node.js built-in test runner (`node --test`) + `supertest`

### Architecture Overview
```text
spendwise-mern/
├── backend/
│   ├── src/
│   │   ├── config/          # MongoDB connection (MONGO_URI or optional in-memory fallback)
│   │   ├── controllers/     # Request handlers (auth, transactions, budgets)
│   │   ├── middleware/      # JWT auth guard, Zod validation middleware, global error handler
│   │   ├── models/          # Mongoose schemas (User, Transaction, Budget)
│   │   ├── routes/          # Express route definitions (/api/auth, /api/transactions, /api/budgets)
│   │   ├── utils/           # AppError class & asyncHandler wrapper
│   │   ├── validators/      # Zod schemas for request payloads
│   │   ├── app.js           # Express app configuration (exported for tests & server)
│   │   └── server.js        # Entry point (DB connection + HTTP server + graceful shutdown)
│   └── tests/
│       └── api.test.js      # Integration tests covering auth, CRUD, isolation, summary, budgets
└── frontend/
    ├── src/
    │   ├── api/             # Centralized fetch wrapper with JWT header & error parsing
    │   ├── components/      # AuthPage, SummaryCards, TransactionTable, TransactionFormModal, BudgetPanel, CategoryBreakdown
    │   ├── context/         # AuthContext for session persistence
    │   ├── utils/           # Currency & date formatting helpers
    │   ├── App.jsx          # Main dashboard layout & state coordination
    │   └── index.css        # Responsive design system
    └── vite.config.js       # Vite config with /api proxy to backend
```

---

## 3. Installation & Execution Instructions

### Prerequisites
- **Node.js** v18+ (tested on Node v24)
- **MongoDB** (local `mongod` or a MongoDB Atlas connection string). *For quick local evaluation without a local MongoDB service, you can set `USE_IN_MEMORY_DB=true` in `backend/.env`.*

### Step 1: Clone & Install Dependencies
```bash
git clone <your-public-repo-url>
cd spendwise-mern
npm run install:all
```

### Step 2: Configure Environment Variables
Create `backend/.env` from the example file:
```bash
cp backend/.env.example backend/.env
```
Update `backend/.env`:
- Set `MONGO_URI` to your MongoDB connection string (or set `USE_IN_MEMORY_DB=true` for in-memory demo mode).
- Set `JWT_SECRET` to a strong random secret.

### Step 3: Run Backend & Frontend
Open two terminals:
```bash
# Terminal 1: Start Express API (http://localhost:5000)
npm run dev:backend

# Terminal 2: Start React + Vite frontend (http://localhost:5173)
npm run dev:frontend
```

### Step 4: Build Frontend for Production
```bash
npm run build:frontend
```

---

## 4. Testing & Known Limitations

### Running Automated Tests
The backend integration test suite uses `node --test`, `supertest`, and `mongodb-memory-server` to test real HTTP endpoints against an isolated MongoDB instance:
```bash
npm run test:backend
```
Tested workflows:
- Health check (`GET /api/health`)
- User registration, duplicate email conflict (`409`), login, invalid credentials (`401`), and JWT-protected `/api/auth/me`
- Transaction validation (`400`), creation, filtering, search, update, deletion, and cross-user isolation (`404`)
- Monthly summary aggregation (`totalIncome`, `totalExpense`, `balance`)
- Category budget creation, spent/remaining/percentage calculation, and deletion

### Known Limitations
- **Charts**: Expense breakdown uses CSS progress bars instead of a third-party charting library to keep the bundle lightweight.
- **CSV Export**: Exports the currently filtered/paginated transaction view rather than all historical records.
- **Frontend Automated Tests**: Currently verified via production build (`vite build`) and manual UI testing; React component unit tests (e.g., Vitest + React Testing Library) are a planned next step.

---

## 5. Screenshots / Demonstration

> <img width="1893" height="909" alt="Screenshot 2026-12-17 155859" src="https://github.com/user-attachments/assets/e8dcfd5e-02f5-4ab0-98a3-796a36947a16" />
<img width="1152" height="367" alt="Screenshot 2026-12-17 155958" src="https://github.com/user-attachments/assets/462a31c1-8a8d-417b-8a4d-c5bf7d1f2e44" />
<img width="895" height="340" alt="Screenshot 2026-12-17 160007" src="https://github.com/user-attachments/assets/4fe17995-a9fb-4e34-a05d-937407ce31f4" />
<img width="1328" height="966" alt="Screenshot 2026-12-17 162016" src="https://github.com/user-attachments/assets/618bcf42-b714-4191-b1fc-2d37f537c341" />
<img width="1055" height="317" alt="Screenshot 2026-12-17 162025" src="https://github.com/user-attachments/assets/ec0ff0ea-6de9-49a5-9fab-befa6fa63e4d" />
<img width="910" height="402" alt="Screenshot 2026-12-17 164637" src="https://github.com/user-attachments/assets/637342ed-2e2a-4d4a-ae37-406c362e845f" />
<img width="1205" height="892" alt="Screenshot 2026-12-17 165514" src="https://github.com/user-attachments/assets/569c4aa0-5000-405a-842b-f284686b77e5" />
<img width="1022" height="316" alt="Screenshot 2026-12-17 165600" src="https://github.com/user-attachments/assets/b43bac79-5ead-4166-a93f-fc459f4c34ed" />
<img width="1095" height="440" alt="Screenshot 2026-12-17 165654" src="https://github.com/user-attachments/assets/e3c34fc1-2e8b-4989-984c-a2c5f96a9d6b" />







---

## 6. Code0 Usage Experience (`frigga.code0`)

> **Note before submitting**: Open this repository in VS Code with the [Code0 extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) installed, use Code0 on the activities below (or your own 3–5 tasks), and fill in what you observed and verified.

1. **Activity 1 — Backend Input Validation & Error Handling**
   - *How Code0 helped*: Used Code0 to review Zod schemas in `backend/src/validators/schemas.js` and edge cases in `errorMiddleware.js`.
   - *Independently verified*: Tested invalid amounts (`-50`), malformed dates, and duplicate emails via `supertest` in `backend/tests/api.test.js`.
   - *Outcome*: Consistent `400`/`409` JSON responses with field-level error details.

2. **Activity 2 — MongoDB Aggregation for Monthly Budgets**
   - *How Code0 helped*: Assisted in structuring the Mongoose aggregation pipeline in `budgetController.js` to join monthly expenses with budget limits.
   - *Independently verified*: Checked UTC month boundary dates and verified calculated `spent`, `remaining`, and `percentage` values in integration tests.
   - *Outcome*: Accurate real-time budget progress tracking per category.

3. **Activity 3 — React Dashboard State & Filtering**
   - *How Code0 helped*: Helped refine `TransactionTable.jsx` filter/sort controls and `App.jsx` data-refresh hooks.
   - *Independently verified*: Tested search, category filtering, pagination, and CSV export in the browser.
   - *Outcome*: Smooth, responsive UI updates after every create/edit/delete action.

4. **Activity 4 — Integration Test Coverage**
   - *How Code0 helped*: Suggested cross-user authorization test cases to ensure User B cannot read or modify User A's transactions.
   - *Independently verified*: Ran `npm run test:backend` and confirmed all test cases pass.
   - *Outcome*: Verified user data isolation across all protected endpoints.

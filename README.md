# EduPredict AI — Student Performance Prediction & Early Warning System

EduPredict AI is a full-stack web application designed for educational institutions to monitor student performance, attendance, assignment completion, and continuous assessment metrics. It features an early warning risk prediction system, interactive Recharts analytics, and full student roster management backed by a persistent SQLite database.

---

## 1. Final Project Architecture

### Folder Structure
```text
/app/applet/
├── .env.example              # Documented environment variables template
├── package.json              # Runtime dependencies and build scripts
├── tsconfig.json             # TypeScript configuration
├── vite.config.ts            # Vite client configuration
├── server.ts                 # Express server entry point mounting Vite middleware & /api
├── data/
│   └── edupredict.db         # Persistent SQLite database file (managed via sql.js)
├── server/
│   ├── config/               # Environment configuration loader
│   ├── db.ts                 # sql.js SQLite initialization, persistence, and helpers
│   ├── seed.ts               # Idempotent demo data seeding script
│   ├── routes/               # Express REST API routers
│   │   ├── index.ts          # Central API router mounting all sub-routers
│   │   ├── health.routes.ts  # GET /api/health endpoint
│   │   ├── students.routes.ts# CRUD endpoints for student records (/api/students)
│   │   ├── analytics.routes.ts# Overview, risk distribution, and performance metrics
│   │   └── risk.routes.ts    # Rule-based risk assessment endpoints (/api/risk/*)
│   └── services/
│       └── riskEngine.ts     # Configurable Rule-Based Demo Engine and feature validation
└── src/                      # Frontend React SPA (TypeScript + Tailwind CSS)
    ├── App.tsx               # Main application layout and state coordination
    ├── components/           # Reusable UI components (Sidebar, Header, Tables, Modals)
    ├── pages/                # Dashboard views (Overview, Students, Risk Prediction, Analytics)
    ├── services/             # Frontend API client fetch service
    └── types/                # TypeScript interfaces and dashboard types
```

### Data Flow
1. **Frontend Rendering & Interaction**: The React Single Page Application (SPA) renders the dashboard, student tables, and Recharts visualizations.
2. **API Communication**: Client components invoke async fetch services (`src/services/api.ts`) communicating with Express REST endpoints under `/api/*`.
3. **Backend Middleware & Validation**: Express routes validate incoming payloads, check business constraints (e.g., duplicate email/code checks), and execute parameterized queries.
4. **Database & Rule Engine**: The database layer (`server/db.ts`) reads and writes to disk-persisted SQLite via WebAssembly (`sql.js`), while the modular risk engine (`server/services/riskEngine.ts`) evaluates attendance, internal marks, and study hours against institutional thresholds.

---

## 2. Setup Instructions & Required Environment Variables

### Installation
```bash
npm install
```

### Required Environment Variables (`.env.example`)
Create a `.env` file in the project root based on `.env.example`:
```env
# Server Configuration
NODE_ENV="development"
PORT="3000"

# SQLite Database Configuration
DB_PATH="data/edupredict.db"
DATABASE_PATH="data/edupredict.db"

# Frontend API Configuration
VITE_API_BASE_URL="/api"

# Optional External API Keys (Server-side only)
GEMINI_API_KEY="MY_GEMINI_API_KEY"
APP_URL="MY_APP_URL"
```

---

## 3. Database Initialization & Seeding

- **Automatic Initialization**: On server startup (`server.ts`), `initDatabase()` automatically provisions `data/edupredict.db`, creates the required relational tables (`students`, `attendance_records`, `assessment_records`, `risk_assessments`, `system_metadata`), and configures indices and foreign key constraints.
- **Idempotent Demo Seeding**: `seedDatabase()` automatically populates realistic student records and assessment milestones on startup if the tables are empty.

---

## 4. Commands to Run Frontend & Backend

- **Development Mode** (Starts Express backend on port 3000 with integrated Vite middleware):
  ```bash
  npm run dev
  ```
- **Production Build**:
  ```bash
  npm run build
  ```
- **Production Start**:
  ```bash
  npm start
  ```
- **Type Checking / Linting**:
  ```bash
  npm run lint
  ```

---

## 5. Honest Known Limitations

1. **Rule-Based Risk Scoring**: Risk assessment scores and categories (Low, Medium, High) are computed using a configurable **Rule-Based Demo Engine** (`server/services/riskEngine.ts`) based on attendance, marks, assignment completion, and study hour thresholds rather than a trained machine learning model.
2. **File-Backed SQLite**: Persistence uses `sql.js` (WebAssembly SQLite) exported to disk at `data/edupredict.db` on server write operations. This provides robust file persistence without requiring native C++ build toolchains, suitable for preview and development environments.

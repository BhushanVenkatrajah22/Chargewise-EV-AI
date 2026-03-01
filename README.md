# ⚡ EV Chargewise AI

> Real-time Electric Vehicle monitoring, analytics, and OBD-II intelligence platform.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React + Vite + Tailwind CSS + Framer Motion + Recharts |
| Backend | FastAPI + WebSocket + SQLAlchemy |
| Database | PostgreSQL |
| Bluetooth | Bleak (BLE) + python-obd |
| Auth | JWT (python-jose) |
| Deploy | Docker + docker-compose |

---

## Quick Start (Development)

### Prerequisites
- Node.js 20+, Python 3.11+, PostgreSQL (or Docker)

### 1. Clone & Configure
```bash
# Copy env files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

### 2. Start Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 3. Start Frontend
```bash
cd frontend
npm install
npm run dev
# → http://localhost:5173
```

---

## Docker Deployment

```bash
docker-compose up --build
```

| Service | URL |
|---|---|
| Frontend | http://localhost:80 |
| Backend API | http://localhost:8000 |
| API Docs | http://localhost:8000/docs |
| WebSocket | ws://localhost:8000/ws/stream |

---

## Project Structure

```
Chargewise EV AI/
├── frontend/              # React + Vite app
│   ├── src/
│   │   ├── pages/         # Landing, Dashboard, Bluetooth, History, Profile
│   │   ├── components/    # Sidebar, TopBar, GaugeWidget, MetricCard, RealtimeChart
│   │   ├── store/         # Zustand stores (auth, vehicle, bluetooth)
│   │   └── services/      # WebSocket client hook
│   └── Dockerfile
├── backend/
│   └── app/
│       ├── api/           # REST routes (auth, bluetooth, sessions, analytics)
│       ├── models/        # SQLAlchemy models
│       ├── schemas/       # Pydantic schemas
│       ├── services/      # auth, bluetooth, OBD polling, analytics
│       ├── websocket/     # WS manager + OBD stream endpoint
│       ├── database/      # DB engine + session
│       └── main.py        # FastAPI entry point
│   └── Dockerfile
└── docker-compose.yml
```

---

## Features

- 🔋 **Live OBD-II Data** — Speed, voltage, RPM, throttle, SOC, efficiency
- 📡 **WebSocket Streaming** — Sub-second real-time updates to dashboard
- 🤖 **AI Analytics** — Range prediction, discharge rate, efficiency score, anomaly detection
- 📊 **Real-Time Charts** — Recharts area charts for speed, voltage, efficiency
- 🛡️ **JWT Auth** — Secure login/register with protected routes
- 📱 **Responsive UI** — Works on all screen sizes
- 🌙 **Dark/Light Mode** — Toggle on TopBar
- 📥 **CSV Export** — Download session data
- 🔵 **Demo Mode** — Smooth simulated OBD data when no device is connected

---

## OBD-II Bluetooth Setup

1. Pair your OBD-II device via system Bluetooth
2. Open the app → Navigate to **Connect** page
3. Click **Scan Devices** to discover devices
4. Click **Connect** next to your OBD device
5. The dashboard will automatically receive live data

> **Note**: For demo purposes, the app runs in simulation mode if no OBD device is connected.

---

## Environment Variables

### Backend (`backend/.env`)
| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `SECRET_KEY` | JWT signing secret (change in prod!) |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Token lifetime (default: 1440) |
| `FRONTEND_ORIGIN` | CORS allowed origin |
| `OBD_SIMULATE` | `true` for demo simulation mode |

### Frontend (`frontend/.env`)
| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend REST API base URL |
| `VITE_WS_URL` | Backend WebSocket URL |

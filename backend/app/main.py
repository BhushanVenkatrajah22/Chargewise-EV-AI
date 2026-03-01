import logging
import os
from contextlib import asynccontextmanager

from fastapi import FastAPI, WebSocket
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from app.database.database import engine, Base
from app.api import auth, bluetooth, sessions, analytics
from app.websocket.obd_stream import obd_stream_endpoint

load_dotenv()

# Configure structured logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """App startup and shutdown events."""
    logger.info("EV Chargewise AI Backend starting up...")
    # Create all database tables
    Base.metadata.create_all(bind=engine)
    logger.info("Database tables initialized")
    yield
    logger.info("EV Chargewise AI Backend shutting down...")


app = FastAPI(
    title="EV Chargewise AI API",
    description="Real-time EV monitoring platform with OBD-II integration, analytics, and WebSocket streaming.",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS middleware — allow frontend origin
FRONTEND_ORIGIN = os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_ORIGIN, "http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register REST API routers
app.include_router(auth.router, prefix="/api/v1")
app.include_router(bluetooth.router, prefix="/api/v1")
app.include_router(sessions.router, prefix="/api/v1")
app.include_router(analytics.router, prefix="/api/v1")


@app.websocket("/ws/stream")
async def websocket_stream(websocket: WebSocket):
    """WebSocket endpoint for real-time OBD data streaming."""
    await obd_stream_endpoint(websocket)


@app.get("/health")
def health_check():
    """Service health check endpoint."""
    return {"status": "healthy", "service": "EV Chargewise AI", "version": "1.0.0"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)

import logging
import csv
import io
from typing import List
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.session import DriveSession
from app.models.obd_record import OBDRecord
from app.schemas.obd import SessionCreate, SessionResponse

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/sessions", tags=["Sessions"])


@router.post("/", response_model=SessionResponse, status_code=201)
def create_session(data: SessionCreate, db: Session = Depends(get_db)):
    """Start a new drive session."""
    session = DriveSession(
        user_id=data.user_id,
        device_name=data.device_name,
        device_address=data.device_address,
    )
    db.add(session)
    db.commit()
    db.refresh(session)
    return session


@router.get("/", response_model=List[SessionResponse])
def list_sessions(user_id: int, db: Session = Depends(get_db)):
    """List all drive sessions for a user."""
    sessions = db.query(DriveSession).filter(DriveSession.user_id == user_id).order_by(
        DriveSession.start_time.desc()
    ).all()
    return sessions


@router.get("/{session_id}", response_model=SessionResponse)
def get_session(session_id: int, db: Session = Depends(get_db)):
    """Get a specific drive session by ID."""
    session = db.query(DriveSession).filter(DriveSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    return session


@router.put("/{session_id}/end")
def end_session(session_id: int, db: Session = Depends(get_db)):
    """Mark a drive session as ended."""
    session = db.query(DriveSession).filter(DriveSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    session.end_time = datetime.utcnow()
    db.commit()
    return {"status": "ended", "session_id": session_id}


@router.get("/{session_id}/export")
def export_session_csv(session_id: int, db: Session = Depends(get_db)):
    """Export all OBD records for a session as CSV."""
    records = db.query(OBDRecord).filter(OBDRecord.session_id == session_id).all()
    if not records:
        raise HTTPException(status_code=404, detail="No records found for this session")

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow([
        "timestamp", "speed", "voltage", "rpm", "throttle",
        "soc", "coolant_temp", "efficiency", "estimated_range"
    ])
    for r in records:
        writer.writerow([
            r.timestamp.isoformat(), r.speed, r.voltage, r.rpm, r.throttle,
            r.soc, r.coolant_temp, r.efficiency, r.estimated_range
        ])

    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename=session_{session_id}.csv"}
    )

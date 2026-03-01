from datetime import datetime
from sqlalchemy import Column, Integer, Float, DateTime, ForeignKey, String
from sqlalchemy.orm import relationship
from app.database.database import Base


class DriveSession(Base):
    __tablename__ = "drive_sessions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    start_time = Column(DateTime, default=datetime.utcnow)
    end_time = Column(DateTime, nullable=True)
    device_name = Column(String, nullable=True)
    device_address = Column(String, nullable=True)
    total_distance_km = Column(Float, default=0.0)
    avg_efficiency = Column(Float, default=0.0)
    notes = Column(String, nullable=True)

    user = relationship("User", backref="sessions")
    obd_records = relationship("OBDRecord", back_populates="session")

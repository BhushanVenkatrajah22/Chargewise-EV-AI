from datetime import datetime
from sqlalchemy import Column, Integer, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database.database import Base


class OBDRecord(Base):
    __tablename__ = "obd_records"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(Integer, ForeignKey("drive_sessions.id"), nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)

    # Core OBD metrics
    speed = Column(Float, default=0.0)          # km/h
    voltage = Column(Float, default=0.0)         # Volts
    rpm = Column(Float, default=0.0)             # RPM
    throttle = Column(Float, default=0.0)        # Percentage
    soc = Column(Float, nullable=True)           # State of Charge %
    coolant_temp = Column(Float, nullable=True)  # Celsius
    fuel_level = Column(Float, nullable=True)    # Percentage

    # Derived analytics
    efficiency = Column(Float, default=0.0)      # km/kWh
    estimated_range = Column(Float, default=0.0) # km

    session = relationship("DriveSession", back_populates="obd_records")

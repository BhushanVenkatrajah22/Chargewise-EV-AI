from typing import Optional
from pydantic import BaseModel
from datetime import datetime


class OBDData(BaseModel):
    """Real-time OBD data payload from WebSocket."""
    speed: float = 0.0
    voltage: float = 0.0
    rpm: float = 0.0
    throttle: float = 0.0
    soc: Optional[float] = None
    coolant_temp: Optional[float] = None
    fuel_level: Optional[float] = None
    efficiency: float = 0.0
    estimated_range: float = 0.0
    timestamp: str = ""


class OBDRecordCreate(BaseModel):
    session_id: int
    speed: float
    voltage: float
    rpm: float
    throttle: float
    soc: Optional[float] = None
    coolant_temp: Optional[float] = None
    fuel_level: Optional[float] = None
    efficiency: float = 0.0
    estimated_range: float = 0.0


class OBDRecordResponse(BaseModel):
    id: int
    session_id: int
    timestamp: datetime
    speed: float
    voltage: float
    rpm: float
    throttle: float
    soc: Optional[float]
    efficiency: float
    estimated_range: float

    class Config:
        from_attributes = True


class SessionCreate(BaseModel):
    user_id: int
    device_name: Optional[str] = None
    device_address: Optional[str] = None


class SessionResponse(BaseModel):
    id: int
    user_id: int
    start_time: datetime
    end_time: Optional[datetime]
    device_name: Optional[str]
    total_distance_km: float
    avg_efficiency: float

    class Config:
        from_attributes = True


class BluetoothDevice(BaseModel):
    name: str
    address: str
    rssi: Optional[int] = None


class AnalyticsResponse(BaseModel):
    range_prediction: float
    discharge_rate: float
    efficiency_score: float
    anomaly_detected: bool
    anomaly_detail: Optional[str] = None
    driving_score: float

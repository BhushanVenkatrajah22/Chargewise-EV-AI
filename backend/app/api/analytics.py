import logging
from fastapi import APIRouter
from app.schemas.obd import AnalyticsResponse
from app.services import obd_service, analytics_service

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get("/current", response_model=AnalyticsResponse)
def get_current_analytics():
    """
    Get analytics computed from the most recent OBD data window.
    Uses last 60 seconds of records from the in-memory buffer.
    """
    current = obd_service.get_current_data()
    if not current:
        return AnalyticsResponse(
            range_prediction=0.0,
            discharge_rate=0.0,
            efficiency_score=50.0,
            anomaly_detected=False,
            anomaly_detail=None,
            driving_score=75.0,
        )
    return analytics_service.run_analytics([current])


@router.get("/health")
def analytics_health():
    """Health check for analytics module."""
    data = obd_service.get_current_data()
    return {
        "status": "ok",
        "has_data": data is not None,
        "last_record": data.timestamp if data else None,
    }

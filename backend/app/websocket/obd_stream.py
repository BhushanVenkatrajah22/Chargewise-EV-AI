import logging
import asyncio
from collections import deque
from fastapi import WebSocket, WebSocketDisconnect
from app.websocket.manager import manager
from app.services import obd_service
from app.services import analytics_service
from app.schemas.obd import OBDData

logger = logging.getLogger(__name__)

# Keep a rolling window of recent records for analytics
_recent_records: deque = deque(maxlen=60)
_polling_task = None


async def obd_stream_endpoint(websocket: WebSocket):
    """
    WebSocket endpoint that:
    1. Accepts the connection
    2. Starts OBD polling (simulation) if not already running
    3. Streams live OBD + analytics data every second
    4. Handles disconnection gracefully
    """
    await manager.connect(websocket)
    global _polling_task

    # Start background polling if not already running
    if _polling_task is None or _polling_task.done():
        _polling_task = asyncio.create_task(
            obd_service.start_obd_polling(
                data_callback=_on_obd_data,
                interval=1.0,
                simulate=True,
            )
        )

    try:
        while True:
            # Keep connection alive; disconnection handled by manager
            await asyncio.sleep(1)
            # Check if client is still alive
            try:
                await websocket.send_json({"ping": True})
            except Exception:
                break
    except WebSocketDisconnect:
        logger.info("Client disconnected from OBD stream")
    finally:
        manager.disconnect(websocket)
        # Stop polling if no clients remain
        if not manager.active_connections:
            obd_service.stop_obd_polling()
            _polling_task = None


async def _on_obd_data(data: OBDData):
    """Callback invoked by obd_service each polling cycle."""
    _recent_records.append(data)

    # Compute analytics from the rolling window
    records_list = list(_recent_records)
    analytics = analytics_service.run_analytics(records_list)

    # Build the broadcast payload
    payload = {
        "type": "obd_data",
        "data": data.model_dump(),
        "analytics": analytics.model_dump(),
    }
    await manager.broadcast(payload)

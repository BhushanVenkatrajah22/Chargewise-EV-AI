import logging
from typing import List
from fastapi import APIRouter, HTTPException
from app.schemas.obd import BluetoothDevice
from app.services import bluetooth_service

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/bluetooth", tags=["Bluetooth"])


@router.get("/scan", response_model=List[BluetoothDevice])
async def scan_devices(duration: float = 5.0):
    """Scan for nearby Bluetooth LE devices."""
    try:
        devices = await bluetooth_service.scan_bluetooth_devices(scan_duration=duration)
        return devices
    except Exception as e:
        logger.error(f"Scan failed: {e}")
        raise HTTPException(status_code=500, detail=f"Bluetooth scan failed: {str(e)}")


@router.post("/connect")
async def connect_device(address: str, name: str = "OBD Device"):
    """Connect to a Bluetooth device by MAC address."""
    success = await bluetooth_service.connect_device(address, name)
    if not success:
        raise HTTPException(status_code=400, detail="Failed to connect to device")
    return {"status": "connected", "address": address, "name": name}


@router.post("/disconnect")
async def disconnect():
    """Disconnect from the current Bluetooth device."""
    await bluetooth_service.disconnect_device()
    return {"status": "disconnected"}


@router.get("/status")
def connection_status():
    """Get current Bluetooth connection status."""
    device = bluetooth_service.get_connected_device()
    return {
        "connected": bluetooth_service.is_connected(),
        "device": device.model_dump() if device else None,
    }

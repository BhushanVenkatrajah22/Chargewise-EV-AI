import logging
import asyncio
from typing import List, Optional
from bleak import BleakScanner, BleakClient
from app.schemas.obd import BluetoothDevice

logger = logging.getLogger(__name__)

# Global BLE client instance
_ble_client: Optional[BleakClient] = None
_connected_device: Optional[BluetoothDevice] = None


async def scan_bluetooth_devices(scan_duration: float = 5.0) -> List[BluetoothDevice]:
    """
    Scan for nearby Bluetooth LE devices.
    Returns list of discovered devices.
    """
    logger.info(f"Scanning Bluetooth devices for {scan_duration}s...")
    devices = []
    try:
        discovered = await BleakScanner.discover(timeout=scan_duration)
        for d in discovered:
            devices.append(BluetoothDevice(
                name=d.name or "Unknown Device",
                address=d.address,
                rssi=getattr(d, 'rssi', None),
            ))
        logger.info(f"Found {len(devices)} Bluetooth devices")
    except Exception as e:
        logger.error(f"Bluetooth scan error: {e}")
    return devices


async def connect_device(address: str, name: str = "OBD Device") -> bool:
    """
    Connect to a Bluetooth LE device by address.
    Attempts connection with retry logic.
    """
    global _ble_client, _connected_device
    max_retries = 3
    for attempt in range(max_retries):
        try:
            logger.info(f"Connecting to {address} (attempt {attempt + 1})...")
            client = BleakClient(address, timeout=15.0)
            await client.connect()
            if client.is_connected:
                _ble_client = client
                _connected_device = BluetoothDevice(name=name, address=address)
                logger.info(f"Successfully connected to {address}")
                return True
        except Exception as e:
            logger.warning(f"Connection attempt {attempt + 1} failed: {e}")
            await asyncio.sleep(2)
    logger.error(f"Failed to connect to {address} after {max_retries} attempts")
    return False


async def disconnect_device() -> bool:
    """Disconnect from the currently connected Bluetooth device."""
    global _ble_client, _connected_device
    if _ble_client and _ble_client.is_connected:
        try:
            await _ble_client.disconnect()
            logger.info("Bluetooth device disconnected")
        except Exception as e:
            logger.error(f"Disconnect error: {e}")
    _ble_client = None
    _connected_device = None
    return True


def get_connected_device() -> Optional[BluetoothDevice]:
    """Return the currently connected device info, or None."""
    return _connected_device


def is_connected() -> bool:
    """Check if a Bluetooth device is currently connected."""
    return _ble_client is not None and _ble_client.is_connected

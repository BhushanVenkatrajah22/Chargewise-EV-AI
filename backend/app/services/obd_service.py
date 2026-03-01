import logging
import asyncio
import random
import math
from datetime import datetime
from typing import Optional, Callable
from app.schemas.obd import OBDData

logger = logging.getLogger(__name__)

# Global OBD state
_polling_active = False
_current_data: Optional[OBDData] = None


def _simulate_obd_data(prev: Optional[OBDData] = None) -> OBDData:
    """
    Generate simulated OBD data for demo/testing when no real device is connected.
    Produces smooth, realistic-looking values using sine waves and noise.
    """
    t = datetime.utcnow().timestamp()

    # Simulate speed: 0-120 km/h with smooth variation
    speed = max(0, 60 + 40 * math.sin(t / 30) + random.uniform(-5, 5))

    # Simulate voltage: 320-400V for EV battery pack
    voltage = 360 + 20 * math.sin(t / 60) + random.uniform(-2, 2)

    # Simulate RPM: correlated with speed
    rpm = speed * 80 + random.uniform(-200, 200)

    # Throttle position
    throttle = max(0, min(100, 30 + 20 * math.sin(t / 15) + random.uniform(-5, 5)))

    # State of charge decreases slowly over time
    soc = max(10, 85 - (t % 3600) / 120 + random.uniform(-1, 1))

    # Efficiency: km/kWh
    efficiency = max(1, 5.5 + 1.5 * math.sin(t / 45) + random.uniform(-0.3, 0.3))

    # Estimated range based on SOC and efficiency
    estimated_range = (soc / 100) * 75 * efficiency / 5.5

    return OBDData(
        speed=round(speed, 1),
        voltage=round(voltage, 1),
        rpm=round(rpm),
        throttle=round(throttle, 1),
        soc=round(soc, 1),
        coolant_temp=round(65 + 10 * math.sin(t / 120) + random.uniform(-2, 2), 1),
        fuel_level=None,  # EV, no fuel
        efficiency=round(efficiency, 2),
        estimated_range=round(estimated_range, 1),
        timestamp=datetime.utcnow().isoformat(),
    )


async def start_obd_polling(
    data_callback: Callable[[OBDData], None],
    interval: float = 1.0,
    simulate: bool = True
):
    """
    Start the OBD data polling loop.
    If simulate=True, generates mock data. Otherwise, reads from real OBD device.
    Calls data_callback with each new OBDData record.
    """
    global _polling_active, _current_data
    _polling_active = True
    logger.info(f"OBD polling started (simulate={simulate})")

    prev_data = None
    while _polling_active:
        try:
            if simulate:
                data = _simulate_obd_data(prev_data)
            else:
                data = await _read_real_obd_data()

            _current_data = data
            prev_data = data
            await data_callback(data)
        except Exception as e:
            logger.error(f"OBD polling error: {e}")
        await asyncio.sleep(interval)

    logger.info("OBD polling stopped")


async def _read_real_obd_data() -> OBDData:
    """
    Read data from a real OBD-II device via python-obd.
    Falls back to simulation if commands fail.
    """
    try:
        import obd
        connection = obd.Async()

        speed = 0.0
        rpm = 0.0
        throttle = 0.0
        voltage = 0.0
        coolant = None

        if connection.status() == obd.utils.OBDStatus.CAR_CONNECTED:
            speed_cmd = connection.query(obd.commands.SPEED)
            rpm_cmd = connection.query(obd.commands.RPM)
            throttle_cmd = connection.query(obd.commands.THROTTLE_POS)
            voltage_cmd = connection.query(obd.commands.ELM_VOLTAGE)
            coolant_cmd = connection.query(obd.commands.COOLANT_TEMP)

            if not speed_cmd.is_null():
                speed = speed_cmd.value.magnitude
            if not rpm_cmd.is_null():
                rpm = rpm_cmd.value.magnitude
            if not throttle_cmd.is_null():
                throttle = throttle_cmd.value.magnitude
            if not voltage_cmd.is_null():
                voltage = float(str(voltage_cmd.value).replace('V', '').strip())
            if not coolant_cmd.is_null():
                coolant = coolant_cmd.value.magnitude

        data = OBDData(
            speed=round(speed, 1),
            voltage=round(voltage, 1),
            rpm=round(rpm),
            throttle=round(throttle, 1),
            soc=None,
            coolant_temp=coolant,
            efficiency=0.0,
            estimated_range=0.0,
            timestamp=datetime.utcnow().isoformat(),
        )
        return data
    except Exception as e:
        logger.warning(f"Real OBD read failed, using simulation: {e}")
        return _simulate_obd_data()


def stop_obd_polling():
    """Stop the OBD polling loop."""
    global _polling_active
    _polling_active = False
    logger.info("OBD polling stop requested")


def get_current_data() -> Optional[OBDData]:
    """Return the most recently polled OBD data."""
    return _current_data

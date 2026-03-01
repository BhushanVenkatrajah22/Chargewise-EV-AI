import logging
from typing import List, Optional
from app.schemas.obd import OBDData, AnalyticsResponse

logger = logging.getLogger(__name__)

# Voltage thresholds for anomaly detection
VOLTAGE_CRITICAL_LOW = 300.0    # Volts
VOLTAGE_CRITICAL_HIGH = 420.0   # Volts
VOLTAGE_DROP_THRESHOLD = 15.0   # Sudden drop in Volts

# Efficiency reference for a typical EV
REFERENCE_EFFICIENCY = 5.5  # km/kWh


def calculate_range_prediction(soc: float, efficiency: float, battery_capacity_kwh: float = 75.0) -> float:
    """
    Predict remaining range based on:
    - Current state of charge (%)
    - Recent driving efficiency (km/kWh)
    - Battery capacity (kWh)
    """
    if soc is None or soc <= 0:
        return 0.0
    available_energy = (soc / 100.0) * battery_capacity_kwh
    predicted_range = available_energy * efficiency
    return round(predicted_range, 1)


def calculate_discharge_rate(records: List[OBDData]) -> float:
    """
    Calculate battery discharge rate (% per hour) from recent records.
    Uses linear regression over SOC values vs time.
    """
    if len(records) < 2:
        return 0.0

    valid = [(i, r.soc) for i, r in enumerate(records) if r.soc is not None]
    if len(valid) < 2:
        return 0.0

    # Simple linear regression
    n = len(valid)
    sum_x = sum(x for x, _ in valid)
    sum_y = sum(y for _, y in valid)
    sum_xy = sum(x * y for x, y in valid)
    sum_x2 = sum(x ** 2 for x, _ in valid)

    denominator = n * sum_x2 - sum_x ** 2
    if denominator == 0:
        return 0.0

    slope = (n * sum_xy - sum_x * sum_y) / denominator
    # Records are ~1 second apart, convert slope to per-hour
    discharge_rate_per_hour = abs(slope) * 3600
    return round(discharge_rate_per_hour, 2)


def detect_voltage_anomaly(records: List[OBDData]) -> tuple[bool, Optional[str]]:
    """
    Detect abnormal voltage conditions:
    - Critically low voltage
    - Critically high voltage
    - Sudden voltage drop
    """
    if not records:
        return False, None

    latest = records[-1]

    # Check absolute limits
    if latest.voltage < VOLTAGE_CRITICAL_LOW:
        return True, f"Critical low voltage: {latest.voltage}V (threshold: {VOLTAGE_CRITICAL_LOW}V)"

    if latest.voltage > VOLTAGE_CRITICAL_HIGH:
        return True, f"Critical high voltage: {latest.voltage}V (threshold: {VOLTAGE_CRITICAL_HIGH}V)"

    # Check sudden drop
    if len(records) >= 5:
        prev_avg = sum(r.voltage for r in records[-6:-1]) / 5
        drop = prev_avg - latest.voltage
        if drop > VOLTAGE_DROP_THRESHOLD:
            return True, f"Sudden voltage drop detected: {drop:.1f}V drop in 5 seconds"

    return False, None


def calculate_efficiency_score(records: List[OBDData]) -> float:
    """
    Calculate a driving efficiency score (0-100) based on:
    - Average driving efficiency vs reference
    - Smooth acceleration (low throttle variation)
    - Speed consistency
    """
    if not records:
        return 50.0

    # Efficiency component
    avg_efficiency = sum(r.efficiency for r in records) / len(records)
    efficiency_ratio = min(avg_efficiency / REFERENCE_EFFICIENCY, 1.5)
    efficiency_score = min(efficiency_ratio * 60, 60.0)

    # Throttle smoothness component
    throttle_values = [r.throttle for r in records]
    if len(throttle_values) > 1:
        throttle_variance = sum(
            abs(throttle_values[i] - throttle_values[i - 1])
            for i in range(1, len(throttle_values))
        ) / len(throttle_values)
        smoothness_score = max(0, 20 - throttle_variance * 0.5)
    else:
        smoothness_score = 10.0

    # Speed consistency component
    speeds = [r.speed for r in records]
    avg_speed = sum(speeds) / len(speeds) if speeds else 0
    if avg_speed > 0:
        speed_std = (sum((s - avg_speed) ** 2 for s in speeds) / len(speeds)) ** 0.5
        consistency_score = max(0, 20 - speed_std * 0.2)
    else:
        consistency_score = 10.0

    total = efficiency_score + smoothness_score + consistency_score
    return round(min(total, 100.0), 1)


def calculate_driving_score(records: List[OBDData]) -> float:
    """Overall driving score combining efficiency, safety, and smoothness."""
    if not records:
        return 75.0
    efficiency_score = calculate_efficiency_score(records)
    anomaly, _ = detect_voltage_anomaly(records)
    penalty = 15.0 if anomaly else 0.0
    return round(max(0, efficiency_score - penalty), 1)


def run_analytics(records: List[OBDData]) -> AnalyticsResponse:
    """
    Run all analytics on a list of recent OBD records.
    Returns a comprehensive AnalyticsResponse.
    """
    if not records:
        return AnalyticsResponse(
            range_prediction=0.0,
            discharge_rate=0.0,
            efficiency_score=50.0,
            anomaly_detected=False,
            anomaly_detail=None,
            driving_score=75.0,
        )

    latest = records[-1]
    soc = latest.soc or 80.0
    efficiency = latest.efficiency if latest.efficiency > 0 else REFERENCE_EFFICIENCY

    range_pred = calculate_range_prediction(soc, efficiency)
    discharge_rate = calculate_discharge_rate(records)
    efficiency_score = calculate_efficiency_score(records)
    anomaly_detected, anomaly_detail = detect_voltage_anomaly(records)
    driving_score = calculate_driving_score(records)

    return AnalyticsResponse(
        range_prediction=range_pred,
        discharge_rate=discharge_rate,
        efficiency_score=efficiency_score,
        anomaly_detected=anomaly_detected,
        anomaly_detail=anomaly_detail,
        driving_score=driving_score,
    )

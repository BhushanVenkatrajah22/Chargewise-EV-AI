import { useEffect, useRef, useCallback } from 'react';
import { useVehicleStore } from '../store/vehicleStore';

const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8000/ws/stream';
const SIM_INTERVAL_MS = 1000;

// ─── Simulation helpers ───────────────────────────────────────────────────────
function sin(t, period, amp, offset = 0) {
    return offset + amp * Math.sin((t / period) * Math.PI * 2);
}
function noise(range) {
    return (Math.random() - 0.5) * range;
}

function generateSimData(t) {
    const speed = Math.max(0, sin(t, 40, 50, 65) + noise(6));
    const voltage = sin(t, 70, 20, 360) + noise(2);
    const rpm = Math.max(0, speed * 75 + noise(150));
    const throttle = Math.max(0, Math.min(100, sin(t, 18, 25, 30) + noise(5)));
    const soc = Math.max(10, 85 - (t % 7200) / 180 + noise(0.8));
    const efficiency = Math.max(1.5, sin(t, 55, 1.5, 5.5) + noise(0.2));
    const estimated_range = (soc / 100) * 75 * (efficiency / 5.5);
    const coolant_temp = sin(t, 130, 8, 68) + noise(1.5);

    return {
        speed: Math.round(speed * 10) / 10,
        voltage: Math.round(voltage * 10) / 10,
        rpm: Math.round(rpm),
        throttle: Math.round(throttle * 10) / 10,
        soc: Math.round(soc * 10) / 10,
        efficiency: Math.round(efficiency * 100) / 100,
        estimated_range: Math.round(estimated_range * 10) / 10,
        coolant_temp: Math.round(coolant_temp * 10) / 10,
        timestamp: new Date().toISOString(),
    };
}

function generateSimAnalytics(data) {
    const soc = data.soc ?? 80;
    const eff = data.efficiency ?? 5.5;
    return {
        range_prediction: Math.round((soc / 100) * 75 * (eff / 5.5) * 10) / 10,
        discharge_rate: Math.round(soc / 480 * 100) / 100,
        efficiency_score: Math.round(Math.min(100, (eff / 6.5) * 85)),
        anomaly_detected: data.voltage < 320 || data.voltage > 410,
        anomaly_detail: data.voltage < 320 ? `Low voltage: ${data.voltage}V` : null,
        driving_score: Math.round(Math.min(100, 60 + eff * 5)),
    };
}
// ─────────────────────────────────────────────────────────────────────────────

export function useOBDWebSocket() {
    const wsRef = useRef(null);
    const reconnectTimer = useRef(null);
    const simTimer = useRef(null);
    const liveDataActive = useRef(false);   // true once real WS data arrives
    const startTime = useRef(Date.now() / 1000);
    const updateData = useVehicleStore((s) => s.updateData);

    /** Start the local simulation loop */
    const startSimulation = useCallback(() => {
        if (simTimer.current) return;
        simTimer.current = setInterval(() => {
            // Yield to real data when WS is live
            if (liveDataActive.current) return;
            const t = Date.now() / 1000 - startTime.current;
            const data = generateSimData(t);
            updateData(data, generateSimAnalytics(data));
        }, SIM_INTERVAL_MS);
    }, [updateData]);

    /** Connect to the backend WebSocket */
    const connect = useCallback(() => {
        if (wsRef.current?.readyState === WebSocket.OPEN) return;

        const ws = new WebSocket(WS_URL);

        ws.onopen = () => {
            console.log('[WS] Connected to live OBD stream');
        };

        ws.onmessage = (event) => {
            try {
                const msg = JSON.parse(event.data);
                if (msg.type === 'obd_data' && msg.data) {
                    liveDataActive.current = true;   // real data → pause sim
                    updateData(msg.data, msg.analytics);
                }
            } catch (_) { /* ignore pings */ }
        };

        ws.onclose = () => {
            liveDataActive.current = false;      // lost connection → resume sim
            reconnectTimer.current = setTimeout(connect, 5000);
        };

        ws.onerror = () => {
            ws.close();
        };

        wsRef.current = ws;
    }, [updateData]);

    const disconnect = useCallback(() => {
        clearTimeout(reconnectTimer.current);
        clearInterval(simTimer.current);
        simTimer.current = null;
        wsRef.current?.close();
        wsRef.current = null;
    }, []);

    useEffect(() => {
        // Simulation starts immediately — guarantees data on screen from the first render
        startSimulation();
        // Attempt WS connection in parallel (may fail if backend is down)
        connect();
        return () => disconnect();
    }, [startSimulation, connect, disconnect]);

    return { connect, disconnect };
}


import { create } from 'zustand';

const MAX_HISTORY = 60;

export const useVehicleStore = create((set, get) => ({
    // Current live data
    speed: 0,
    voltage: 0,
    rpm: 0,
    throttle: 0,
    soc: null,
    coolantTemp: null,
    efficiency: 0,
    estimatedRange: 0,
    lastUpdate: null,

    // Analytics
    analytics: {
        rangePrediction: 0,
        dischargeRate: 0,
        efficiencyScore: 50,
        anomalyDetected: false,
        anomalyDetail: null,
        drivingScore: 75,
    },

    // History for graphs (rolling 60-point arrays)
    speedHistory: [],
    voltageHistory: [],
    efficiencyHistory: [],

    updateData: (data, analytics) => {
        const now = new Date().toLocaleTimeString();
        set((state) => ({
            speed: data.speed ?? state.speed,
            voltage: data.voltage ?? state.voltage,
            rpm: data.rpm ?? state.rpm,
            throttle: data.throttle ?? state.throttle,
            soc: data.soc ?? state.soc,
            coolantTemp: data.coolant_temp ?? state.coolantTemp,
            efficiency: data.efficiency ?? state.efficiency,
            estimatedRange: data.estimated_range ?? state.estimatedRange,
            lastUpdate: now,
            analytics: analytics || state.analytics,

            speedHistory: [
                ...state.speedHistory.slice(-MAX_HISTORY + 1),
                { time: now, value: data.speed ?? 0 },
            ],
            voltageHistory: [
                ...state.voltageHistory.slice(-MAX_HISTORY + 1),
                { time: now, value: data.voltage ?? 0 },
            ],
            efficiencyHistory: [
                ...state.efficiencyHistory.slice(-MAX_HISTORY + 1),
                { time: now, value: data.efficiency ?? 0 },
            ],
        }));
    },

    reset: () => set({
        speed: 0, voltage: 0, rpm: 0, throttle: 0,
        soc: null, efficiency: 0, estimatedRange: 0,
        speedHistory: [], voltageHistory: [], efficiencyHistory: [],
    }),
}));

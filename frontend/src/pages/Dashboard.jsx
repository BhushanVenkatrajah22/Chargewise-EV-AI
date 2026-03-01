import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';
import GaugeWidget from '../components/GaugeWidget';
import MetricCard from '../components/MetricCard';
import RealtimeChart from '../components/RealtimeChart';
import { useVehicleStore } from '../store/vehicleStore';
import { useBluetoothStore } from '../store/bluetoothStore';
import { useOBDWebSocket } from '../services/websocket';
import { motion } from 'framer-motion';

function AnalyticsBanner({ analytics }) {
    if (!analytics?.anomalyDetected) return null;
    return (
        <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
                padding: '10px 16px',
                borderRadius: 8,
                background: 'rgba(255, 69, 69, 0.12)',
                border: '1px solid var(--danger)',
                color: 'var(--danger)',
                fontSize: 13,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                marginBottom: 16,
            }}
        >
            ⚠️ Anomaly Detected: {analytics.anomalyDetail}
        </motion.div>
    );
}

export default function Dashboard() {
    useOBDWebSocket();

    const { speed, voltage, rpm, throttle, soc, efficiency, estimatedRange, coolantTemp,
        speedHistory, voltageHistory, efficiencyHistory, analytics } = useVehicleStore();
    const btStatus = useBluetoothStore((s) => s.status);

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-primary)' }}>
            <Sidebar />

            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <TopBar />

                <main style={{ flex: 1, overflowY: 'auto', padding: '24px' }} className="grid-bg">
                    <AnalyticsBanner analytics={analytics} />

                    {/* Top Row - Gauge + Key Metrics */}
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'minmax(200px, 260px) repeat(3, 1fr)',
                        gap: 16,
                        marginBottom: 16,
                    }}>
                        <GaugeWidget value={speed} max={200} label="Speed" unit="km/h" />

                        <MetricCard
                            label="Battery SOC"
                            value={soc !== null ? `${soc?.toFixed(1)}` : '--'}
                            unit="%"
                            icon="🔋"
                            color={soc > 50 ? 'var(--neon-green)' : soc > 20 ? 'var(--warning)' : 'var(--danger)'}
                            subtext={`Est. Range: ${estimatedRange?.toFixed(0)} km`}
                        />
                        <MetricCard
                            label="Voltage"
                            value={voltage?.toFixed(1)}
                            unit="V"
                            icon="⚡"
                            color="var(--neon-blue)"
                            subtext={analytics?.anomalyDetected ? '⚠ Anomaly' : 'Normal'}
                        />
                        <MetricCard
                            label="Motor RPM"
                            value={Math.round(rpm)}
                            unit="RPM"
                            icon="🔄"
                            color="var(--neon-purple)"
                        />
                    </div>

                    {/* Second Row - More metrics */}
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(4, 1fr)',
                        gap: 16,
                        marginBottom: 16,
                    }}>
                        <MetricCard
                            label="Efficiency"
                            value={efficiency?.toFixed(2)}
                            unit="km/kWh"
                            icon="📈"
                            color="var(--neon-green)"
                        />
                        <MetricCard
                            label="Throttle"
                            value={throttle?.toFixed(1)}
                            unit="%"
                            icon="🎮"
                            color="var(--accent-yellow)"
                        />
                        <MetricCard
                            label="Coolant Temp"
                            value={coolantTemp !== null ? coolantTemp?.toFixed(1) : '--'}
                            unit="°C"
                            icon="🌡️"
                            color="var(--neon-blue)"
                        />
                        <MetricCard
                            label="Driving Score"
                            value={analytics?.drivingScore?.toFixed(0) ?? '--'}
                            unit="/ 100"
                            icon="🏆"
                            color={analytics?.drivingScore > 70 ? 'var(--neon-green)' : 'var(--warning)'}
                            subtext={`Efficiency: ${analytics?.efficiencyScore?.toFixed(0)}%`}
                        />
                    </div>

                    {/* Analytics Cards */}
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(3, 1fr)',
                        gap: 16,
                        marginBottom: 16,
                    }}>
                        <motion.div className="glass-card" style={{ padding: 20 }}
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
                            <div style={{ color: 'var(--text-dim)', fontSize: 11, letterSpacing: '0.08em', marginBottom: 8 }}>RANGE PREDICTION</div>
                            <div className="font-orbitron" style={{ fontSize: 30, color: 'var(--neon-green)', fontWeight: 700 }}>
                                {analytics?.rangePrediction?.toFixed(0) ?? '--'} km
                            </div>
                            <div style={{ color: 'var(--text-secondary)', fontSize: 12, marginTop: 4 }}>AI-predicted remaining range</div>
                        </motion.div>
                        <motion.div className="glass-card" style={{ padding: 20 }}
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
                            <div style={{ color: 'var(--text-dim)', fontSize: 11, letterSpacing: '0.08em', marginBottom: 8 }}>DISCHARGE RATE</div>
                            <div className="font-orbitron" style={{ fontSize: 30, color: 'var(--neon-blue)', fontWeight: 700 }}>
                                {analytics?.dischargeRate?.toFixed(2) ?? '--'}%/h
                            </div>
                            <div style={{ color: 'var(--text-secondary)', fontSize: 12, marginTop: 4 }}>Battery drain per hour</div>
                        </motion.div>
                        <motion.div className="glass-card" style={{ padding: 20 }}
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
                            <div style={{ color: 'var(--text-dim)', fontSize: 11, letterSpacing: '0.08em', marginBottom: 8 }}>CONNECTION</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 4 }}>
                                <span className={`status-dot ${btStatus === 'connected' ? 'status-connected' : btStatus === 'disconnected' ? '' : 'status-connecting'}`}
                                    style={{ background: btStatus === 'disconnected' ? 'var(--warning)' : undefined }} />
                                <span className="font-orbitron" style={{ fontSize: 14, color: 'var(--neon-blue)', fontWeight: 700, textTransform: 'uppercase' }}>
                                    {btStatus === 'connected' ? 'OBD Live' : 'Simulation'}
                                </span>
                            </div>
                            <div style={{ color: 'var(--text-secondary)', fontSize: 12, marginTop: 8 }}>
                                {btStatus === 'connected' ? 'Real OBD-II data streaming' : 'Simulated data active'}
                            </div>
                        </motion.div>
                    </div>

                    {/* Charts Row */}
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(3, 1fr)',
                        gap: 16,
                    }}>
                        <RealtimeChart data={speedHistory} label="Live Speed" color="#00c8ff" unit="km/h" />
                        <RealtimeChart data={voltageHistory} label="Battery Voltage" color="#8b5cf6" unit="V" />
                        <RealtimeChart data={efficiencyHistory} label="Efficiency Trend" color="#00ff88" unit="km/kWh" />
                    </div>
                </main>
            </div>
        </div>
    );
}

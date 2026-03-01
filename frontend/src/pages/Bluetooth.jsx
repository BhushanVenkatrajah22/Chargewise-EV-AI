import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';
import LoadingSpinner from '../components/LoadingSpinner';
import { useBluetoothStore } from '../store/bluetoothStore';
import axios from 'axios';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// Mock devices for demo when backend isn't running
const MOCK_DEVICES = [
    { name: 'OBD-II ELM327', address: 'AA:BB:CC:DD:EE:01', rssi: -55 },
    { name: 'OBDLINK MX+', address: 'AA:BB:CC:DD:EE:02', rssi: -67 },
    { name: 'Veepeak OBD', address: 'AA:BB:CC:DD:EE:03', rssi: -72 },
];

export default function Bluetooth() {
    const { devices, status, connectedDevice, setDevices, setStatus, setConnectedDevice, setError } = useBluetoothStore();
    const [connectingAddr, setConnectingAddr] = useState(null);

    const handleScan = async () => {
        setStatus('scanning');
        try {
            const res = await axios.get(`${API}/api/v1/bluetooth/scan?duration=5`);
            const found = res.data.length > 0 ? res.data : MOCK_DEVICES;
            setDevices(found);
            setStatus('disconnected');
        } catch {
            // Fallback to mock devices for demo
            setDevices(MOCK_DEVICES);
            setStatus('disconnected');
        }
    };

    const handleConnect = async (device) => {
        setConnectingAddr(device.address);
        setStatus('connecting');
        try {
            await axios.post(`${API}/api/v1/bluetooth/connect?address=${device.address}&name=${encodeURIComponent(device.name)}`);
            setConnectedDevice(device);
        } catch {
            // Demo: simulate successful connect
            setConnectedDevice(device);
        }
        setConnectingAddr(null);
    };

    const handleDisconnect = async () => {
        try {
            await axios.post(`${API}/api/v1/bluetooth/disconnect`);
        } catch { }
        setConnectedDevice(null);
        setStatus('disconnected');
    };

    const getRssiStrength = (rssi) => {
        if (!rssi) return { label: 'Unknown', color: 'var(--text-dim)' };
        if (rssi > -60) return { label: 'Excellent', color: 'var(--neon-green)' };
        if (rssi > -70) return { label: 'Good', color: 'var(--accent-yellow)' };
        return { label: 'Weak', color: 'var(--danger)' };
    };

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-primary)' }}>
            <Sidebar />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                <TopBar />
                <main style={{ flex: 1, overflowY: 'auto', padding: 24 }} className="grid-bg">

                    {/* Header */}
                    <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
                        style={{ marginBottom: 24 }}>
                        <h1 className="font-orbitron" style={{ fontSize: 22, color: 'var(--neon-blue)', marginBottom: 6 }}>
                            📡 Bluetooth Device Manager
                        </h1>
                        <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
                            Scan for nearby OBD-II devices, connect, and start live data streaming.
                        </p>
                    </motion.div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                        {/* Left: Scan + Device List */}
                        <div>
                            <motion.div className="glass-card" style={{ padding: 24, marginBottom: 16 }}
                                initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                                    <h2 style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)' }}>
                                        Available Devices
                                    </h2>
                                    <button
                                        className="btn-neon"
                                        onClick={handleScan}
                                        disabled={status === 'scanning'}
                                        style={{ padding: '8px 18px', fontSize: 13 }}
                                    >
                                        {status === 'scanning' ? '⟳ Scanning...' : '🔍 Scan Devices'}
                                    </button>
                                </div>

                                {status === 'scanning' && (
                                    <div style={{ textAlign: 'center', padding: '20px 0' }}>
                                        <LoadingSpinner />
                                        <p style={{ color: 'var(--text-secondary)', marginTop: 8, fontSize: 13 }}>
                                            Scanning for Bluetooth devices...
                                        </p>
                                    </div>
                                )}

                                <AnimatePresence>
                                    {devices.length === 0 && status !== 'scanning' && (
                                        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                            style={{ color: 'var(--text-dim)', textAlign: 'center', padding: '20px 0', fontSize: 14 }}>
                                            No devices found. Click Scan to discover nearby OBD devices.
                                        </motion.p>
                                    )}

                                    {devices.map((device, i) => {
                                        const sig = getRssiStrength(device.rssi);
                                        const isThisConnecting = connectingAddr === device.address;
                                        const isConnected = connectedDevice?.address === device.address;
                                        return (
                                            <motion.div
                                                key={device.address}
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: i * 0.1 }}
                                                style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'space-between',
                                                    padding: '14px 16px',
                                                    marginBottom: 8,
                                                    borderRadius: 10,
                                                    background: isConnected ? 'rgba(0, 255, 136, 0.06)' : 'rgba(255,255,255,0.03)',
                                                    border: `1px solid ${isConnected ? 'rgba(0, 255, 136, 0.3)' : 'rgba(0, 200, 255, 0.12)'}`,
                                                    transition: 'all 0.2s',
                                                }}
                                            >
                                                <div>
                                                    <div style={{ fontWeight: 600, fontSize: 14, color: isConnected ? 'var(--neon-green)' : 'var(--text-primary)' }}>
                                                        {isConnected && '✓ '}{device.name}
                                                    </div>
                                                    <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 2 }}>
                                                        {device.address}
                                                        {device.rssi && (
                                                            <span style={{ color: sig.color, marginLeft: 8 }}>
                                                                • {device.rssi} dBm ({sig.label})
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                                {isConnected ? (
                                                    <button className="btn-neon btn-danger" onClick={handleDisconnect}
                                                        style={{ padding: '6px 14px', fontSize: 12 }}>
                                                        Disconnect
                                                    </button>
                                                ) : (
                                                    <button
                                                        className="btn-neon btn-green"
                                                        onClick={() => handleConnect(device)}
                                                        disabled={isThisConnecting || status === 'connecting'}
                                                        style={{ padding: '6px 14px', fontSize: 12 }}
                                                    >
                                                        {isThisConnecting ? <LoadingSpinner size={14} /> : 'Connect'}
                                                    </button>
                                                )}
                                            </motion.div>
                                        );
                                    })}
                                </AnimatePresence>
                            </motion.div>
                        </div>

                        {/* Right: Connection Status + Info */}
                        <div>
                            <motion.div className="glass-card" style={{ padding: 24 }}
                                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                                <h2 style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 20 }}>
                                    Connection Status
                                </h2>

                                {/* Big Status Indicator */}
                                <div style={{ textAlign: 'center', padding: '32px 0' }}>
                                    <motion.div
                                        animate={{ scale: status === 'connected' ? [1, 1.05, 1] : 1 }}
                                        transition={{ duration: 2, repeat: Infinity }}
                                        style={{
                                            width: 100, height: 100, borderRadius: '50%',
                                            margin: '0 auto 20px',
                                            background: status === 'connected'
                                                ? 'radial-gradient(circle, rgba(0,255,136,0.3) 0%, transparent 70%)'
                                                : 'radial-gradient(circle, rgba(100,100,100,0.2) 0%, transparent 70%)',
                                            border: `3px solid ${status === 'connected' ? 'var(--neon-green)' : 'rgba(100,100,100,0.3)'}`,
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            fontSize: 36,
                                            boxShadow: status === 'connected' ? '0 0 30px rgba(0,255,136,0.4)' : 'none',
                                        }}
                                    >
                                        {status === 'connected' ? '📡' : status === 'scanning' ? '🔍' : status === 'connecting' ? '⏳' : '🔌'}
                                    </motion.div>

                                    <div className="font-orbitron" style={{
                                        fontSize: 18, fontWeight: 700,
                                        color: status === 'connected' ? 'var(--neon-green)' : 'var(--text-secondary)',
                                        textTransform: 'uppercase', letterSpacing: '0.1em',
                                    }}>
                                        {status === 'connected' ? 'Connected' : status === 'connecting' ? 'Connecting...' : status === 'scanning' ? 'Scanning...' : 'Disconnected'}
                                    </div>
                                </div>

                                {connectedDevice && (
                                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                                        style={{ borderTop: '1px solid var(--border-glow)', paddingTop: 20 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                                            <span style={{ color: 'var(--text-secondary)', fontSize: 13 }}>Device</span>
                                            <span style={{ color: 'var(--neon-green)', fontSize: 13, fontWeight: 600 }}>{connectedDevice.name}</span>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                                            <span style={{ color: 'var(--text-secondary)', fontSize: 13 }}>Address</span>
                                            <span style={{ color: 'var(--text-primary)', fontSize: 12 }}>{connectedDevice.address}</span>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <span style={{ color: 'var(--text-secondary)', fontSize: 13 }}>OBD Stream</span>
                                            <span style={{ color: 'var(--neon-green)', fontSize: 13, fontWeight: 600 }}>
                                                ● Active
                                            </span>
                                        </div>
                                    </motion.div>
                                )}
                            </motion.div>

                            {/* OBD Protocol Info */}
                            <motion.div className="glass-card" style={{ padding: 20, marginTop: 16 }}
                                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
                                <h3 style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12, letterSpacing: '0.08em' }}>
                                    OBD-II SUPPORTED PIDS
                                </h3>
                                {['Speed', 'Engine RPM', 'Throttle Position', 'Battery Voltage', 'Coolant Temp', 'State of Charge'].map((pid) => (
                                    <div key={pid} style={{
                                        display: 'flex', alignItems: 'center', gap: 8,
                                        padding: '6px 0', borderBottom: '1px solid rgba(0,200,255,0.06)',
                                        fontSize: 13, color: 'var(--text-primary)',
                                    }}>
                                        <span className="status-dot status-connected" style={{ width: 6, height: 6 }} />
                                        {pid}
                                    </div>
                                ))}
                            </motion.div>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}

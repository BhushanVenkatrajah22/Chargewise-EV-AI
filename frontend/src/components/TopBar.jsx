import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useVehicleStore } from '../store/vehicleStore';
import { useBluetoothStore } from '../store/bluetoothStore';

export default function TopBar() {
    const [theme, setTheme] = useState('dark');
    const lastUpdate = useVehicleStore((s) => s.lastUpdate);
    const btStatus = useBluetoothStore((s) => s.status);
    const connectedDevice = useBluetoothStore((s) => s.connectedDevice);

    const toggleTheme = () => {
        const next = theme === 'dark' ? 'light' : 'dark';
        setTheme(next);
        document.documentElement.setAttribute('data-theme', next === 'light' ? 'light' : '');
    };

    const statusConfig = {
        connected: { color: 'var(--neon-green)', label: connectedDevice?.name || 'OBD Connected', cls: 'status-connected' },
        connecting: { color: 'var(--warning)', label: 'Connecting...', cls: 'status-connecting' },
        scanning: { color: 'var(--warning)', label: 'Scanning...', cls: 'status-connecting' },
        disconnected: { color: '#666', label: 'Simulation Mode', cls: 'status-disconnected' },
        failed: { color: 'var(--danger)', label: 'Connection Failed', cls: 'status-disconnected' },
    };

    const cfg = statusConfig[btStatus] || statusConfig.disconnected;

    return (
        <motion.header
            initial={{ y: -40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.4 }}
            style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0 24px',
                height: 64,
                background: 'var(--bg-card)',
                backdropFilter: 'blur(20px)',
                borderBottom: '1px solid var(--border-glow)',
                position: 'sticky',
                top: 0,
                zIndex: 50,
            }}
        >
            {/* Left: Page Title */}
            <div>
                <div className="font-orbitron" style={{ fontSize: 14, color: 'var(--neon-blue)', letterSpacing: '0.1em' }}>
                    EV CHARGEWISE AI
                </div>
                {lastUpdate && (
                    <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>
                        Last update: {lastUpdate}
                    </div>
                )}
            </div>

            {/* Right: Status + Theme Toggle */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                {/* BT Status */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span className={`status-dot ${cfg.cls}`} />
                    <span style={{ fontSize: 13, color: cfg.color, fontWeight: 500 }}>{cfg.label}</span>
                </div>

                {/* Theme Toggle */}
                <button
                    onClick={toggleTheme}
                    title="Toggle theme"
                    style={{
                        background: 'var(--bg-glass)',
                        border: '1px solid var(--border-glow)',
                        borderRadius: 8,
                        padding: '6px 12px',
                        color: 'var(--text-secondary)',
                        cursor: 'pointer',
                        fontSize: 16,
                        transition: 'all 0.2s',
                    }}
                >
                    {theme === 'dark' ? '☀️' : '🌙'}
                </button>

                {/* Profile Avatar */}
                <div
                    style={{
                        width: 36,
                        height: 36,
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, var(--neon-blue), var(--neon-purple))',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 14,
                        fontWeight: 700,
                        color: '#fff',
                        cursor: 'pointer',
                        boxShadow: '0 0 12px rgba(0, 200, 255, 0.4)',
                    }}
                >
                    EV
                </div>
            </div>
        </motion.header>
    );
}

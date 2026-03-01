import { useState } from 'react';
import { motion } from 'framer-motion';
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';

// Simulated session history
const MOCK_SESSIONS = [
    { id: 1, date: '2026-03-01', start: '09:15', end: '10:42', device: 'OBD-II ELM327', distance: 43.2, efficiency: 5.8, score: 87 },
    { id: 2, date: '2026-02-28', start: '17:05', end: '18:15', device: 'OBD-II ELM327', distance: 28.7, efficiency: 5.2, score: 74 },
    { id: 3, date: '2026-02-27', start: '07:30', end: '08:05', device: 'OBDLINK MX+', distance: 15.4, efficiency: 6.1, score: 91 },
    { id: 4, date: '2026-02-25', start: '13:20', end: '14:55', device: 'OBD-II ELM327', distance: 62.0, efficiency: 4.9, score: 68 },
];

const MOCK_LOGS = [
    { ts: '2026-03-01 20:11:55', level: 'INFO', msg: 'OBD stream started (simulation mode)' },
    { ts: '2026-03-01 20:11:00', level: 'INFO', msg: 'WebSocket client connected' },
    { ts: '2026-03-01 09:15:00', level: 'INFO', msg: 'Drive session #1 started' },
    { ts: '2026-03-01 09:14:48', level: 'INFO', msg: 'Bluetooth connected: OBD-II ELM327' },
    { ts: '2026-02-28 22:04:10', level: 'WARN', msg: 'Voltage anomaly detected: 298.2V (below threshold)' },
    { ts: '2026-02-28 22:04:10', level: 'INFO', msg: 'Auto-reconnect triggered' },
];

const levelColor = { INFO: 'var(--neon-blue)', WARN: 'var(--warning)', ERROR: 'var(--danger)' };

export default function History() {
    const [activeTab, setActiveTab] = useState('sessions');

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-primary)' }}>
            <Sidebar />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                <TopBar />
                <main style={{ flex: 1, overflowY: 'auto', padding: 24 }} className="grid-bg">

                    <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 24 }}>
                        <h1 className="font-orbitron" style={{ fontSize: 22, color: 'var(--neon-blue)', marginBottom: 6 }}>
                            📊 Session History
                        </h1>
                        <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
                            View past drive sessions and system logs.
                        </p>
                    </motion.div>

                    {/* Tabs */}
                    <div style={{ display: 'flex', gap: 4, marginBottom: 20 }}>
                        {[{ key: 'sessions', label: '🚗 Drive Sessions' }, { key: 'logs', label: '📋 System Logs' }].map((tab) => (
                            <button
                                key={tab.key}
                                onClick={() => setActiveTab(tab.key)}
                                style={{
                                    padding: '10px 20px', borderRadius: 8, border: 'none', cursor: 'pointer',
                                    background: activeTab === tab.key ? 'rgba(0, 200, 255, 0.15)' : 'transparent',
                                    color: activeTab === tab.key ? 'var(--neon-blue)' : 'var(--text-secondary)',
                                    fontSize: 13, fontWeight: activeTab === tab.key ? 600 : 400,
                                    borderBottom: activeTab === tab.key ? '2px solid var(--neon-blue)' : '2px solid transparent',
                                    transition: 'all 0.2s',
                                }}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {activeTab === 'sessions' && (
                        <motion.div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ borderBottom: '1px solid var(--border-glow)' }}>
                                        {['Date', 'Start', 'End', 'Device', 'Distance', 'Efficiency', 'Score', 'Actions'].map((h) => (
                                            <th key={h} style={{
                                                padding: '14px 16px', textAlign: 'left', fontSize: 11,
                                                color: 'var(--text-dim)', letterSpacing: '0.08em', textTransform: 'uppercase',
                                            }}>{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {MOCK_SESSIONS.map((s, i) => (
                                        <motion.tr
                                            key={s.id}
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: i * 0.05 }}
                                            style={{
                                                borderBottom: '1px solid rgba(0,200,255,0.06)',
                                                transition: 'background 0.2s',
                                            }}
                                            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(0,200,255,0.04)'}
                                            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                                        >
                                            <td style={{ padding: '12px 16px', fontSize: 13, color: 'var(--text-primary)' }}>{s.date}</td>
                                            <td style={{ padding: '12px 16px', fontSize: 13, color: 'var(--text-secondary)' }}>{s.start}</td>
                                            <td style={{ padding: '12px 16px', fontSize: 13, color: 'var(--text-secondary)' }}>{s.end}</td>
                                            <td style={{ padding: '12px 16px', fontSize: 12, color: 'var(--neon-blue)' }}>{s.device}</td>
                                            <td style={{ padding: '12px 16px', fontSize: 13, color: 'var(--text-primary)', fontFamily: 'Orbitron, monospace' }}>
                                                {s.distance} km
                                            </td>
                                            <td style={{ padding: '12px 16px', fontSize: 13, color: 'var(--neon-green)', fontFamily: 'Orbitron, monospace' }}>
                                                {s.efficiency} km/kWh
                                            </td>
                                            <td style={{ padding: '12px 16px' }}>
                                                <span style={{
                                                    padding: '3px 10px', borderRadius: 12, fontSize: 12, fontWeight: 600,
                                                    background: s.score >= 80 ? 'rgba(0,255,136,0.15)' : s.score >= 60 ? 'rgba(251,191,36,0.15)' : 'rgba(255,69,69,0.15)',
                                                    color: s.score >= 80 ? 'var(--neon-green)' : s.score >= 60 ? 'var(--warning)' : 'var(--danger)',
                                                }}>
                                                    {s.score}
                                                </span>
                                            </td>
                                            <td style={{ padding: '12px 16px' }}>
                                                <button
                                                    className="btn-neon"
                                                    style={{ padding: '5px 12px', fontSize: 11 }}
                                                    onClick={() => alert(`Exporting session #${s.id} as CSV...`)}
                                                >
                                                    ↓ CSV
                                                </button>
                                            </td>
                                        </motion.tr>
                                    ))}
                                </tbody>
                            </table>
                        </motion.div>
                    )}

                    {activeTab === 'logs' && (
                        <motion.div className="glass-card" style={{ padding: 20 }}
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                            <div style={{
                                fontFamily: 'monospace', fontSize: 12,
                                background: 'rgba(0,0,0,0.3)', borderRadius: 8,
                                padding: 16, maxHeight: 480, overflowY: 'auto',
                            }}>
                                {MOCK_LOGS.map((log, i) => (
                                    <motion.div
                                        key={i}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: i * 0.05 }}
                                        style={{ display: 'flex', gap: 12, padding: '5px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}
                                    >
                                        <span style={{ color: 'var(--text-dim)', whiteSpace: 'nowrap' }}>{log.ts}</span>
                                        <span style={{ color: levelColor[log.level] || 'var(--text-secondary)', fontWeight: 700, minWidth: 36 }}>
                                            [{log.level}]
                                        </span>
                                        <span style={{ color: 'var(--text-primary)' }}>{log.msg}</span>
                                    </motion.div>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </main>
            </div>
        </div>
    );
}

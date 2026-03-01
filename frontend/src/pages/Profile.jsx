import { useState } from 'react';
import { motion } from 'framer-motion';
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';

export default function Profile() {
    const [editing, setEditing] = useState(false);
    const [profile, setProfile] = useState({
        fullName: 'EV Enthusiast',
        email: 'ev@chargewise.ai',
        username: 'evdriver',
        vehicle: 'Tesla Model 3',
        batteryCapacity: '75',
    });
    const [form, setForm] = useState({ ...profile });

    const handleSave = () => {
        setProfile({ ...form });
        setEditing(false);
    };

    const inputStyle = {
        background: 'rgba(255,255,255,0.05)',
        border: '1px solid var(--border-glow)',
        borderRadius: 8,
        padding: '10px 14px',
        color: 'var(--text-primary)',
        fontSize: 14,
        width: '100%',
        outline: 'none',
        transition: 'border-color 0.2s',
    };

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-primary)' }}>
            <Sidebar />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                <TopBar />
                <main style={{ flex: 1, overflowY: 'auto', padding: 24 }} className="grid-bg">

                    <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 28 }}>
                        <h1 className="font-orbitron" style={{ fontSize: 22, color: 'var(--neon-blue)', marginBottom: 6 }}>
                            👤 User Profile
                        </h1>
                        <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
                            Manage your account and EV configuration.
                        </p>
                    </motion.div>

                    <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 24 }}>

                        {/* Left: Avatar Card */}
                        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                            className="glass-card" style={{ padding: 28, textAlign: 'center', alignSelf: 'start' }}>
                            <div style={{
                                width: 90, height: 90, borderRadius: '50%',
                                background: 'linear-gradient(135deg, var(--neon-blue), var(--neon-purple))',
                                margin: '0 auto 16px',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: 36,
                                boxShadow: '0 0 30px rgba(0,200,255,0.4)',
                            }}>
                                ⚡
                            </div>
                            <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>
                                {profile.fullName}
                            </div>
                            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 4 }}>@{profile.username}</div>
                            <div style={{ fontSize: 12, color: 'var(--neon-blue)', marginTop: 8 }}>{profile.email}</div>

                            <div style={{ marginTop: 24, borderTop: '1px solid var(--border-glow)', paddingTop: 20 }}>
                                <div style={{ fontSize: 12, color: 'var(--text-dim)', marginBottom: 8 }}>VEHICLE</div>
                                <div style={{ fontSize: 14, color: 'var(--neon-green)', fontWeight: 600 }}>{profile.vehicle}</div>
                                <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
                                    {profile.batteryCapacity} kWh Battery
                                </div>
                            </div>

                            {/* Stats */}
                            <div style={{ marginTop: 20, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                {[
                                    { label: 'Sessions', value: '4' },
                                    { label: 'Total km', value: '149.3' },
                                    { label: 'Avg Score', value: '80' },
                                    { label: 'kWh Saved', value: '12.4' },
                                ].map((s) => (
                                    <div key={s.label} style={{ background: 'rgba(0,200,255,0.06)', borderRadius: 8, padding: '10px 4px', textAlign: 'center' }}>
                                        <div className="font-orbitron" style={{ fontSize: 16, fontWeight: 700, color: 'var(--neon-blue)' }}>{s.value}</div>
                                        <div style={{ fontSize: 10, color: 'var(--text-dim)', marginTop: 2 }}>{s.label}</div>
                                    </div>
                                ))}
                            </div>
                        </motion.div>

                        {/* Right: Edit Form */}
                        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                            className="glass-card" style={{ padding: 28 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                                <h2 style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)' }}>Account Details</h2>
                                <button
                                    className={`btn-neon ${editing ? 'btn-danger' : ''}`}
                                    onClick={() => editing ? setEditing(false) : setEditing(true)}
                                    style={{ padding: '8px 18px', fontSize: 13 }}
                                >
                                    {editing ? '✕ Cancel' : '✏️ Edit Profile'}
                                </button>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                                {[
                                    { label: 'Full Name', key: 'fullName', type: 'text' },
                                    { label: 'Username', key: 'username', type: 'text' },
                                    { label: 'Email', key: 'email', type: 'email' },
                                    { label: 'Vehicle Model', key: 'vehicle', type: 'text' },
                                    { label: 'Battery Capacity (kWh)', key: 'batteryCapacity', type: 'number' },
                                ].map((field) => (
                                    <div key={field.key} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                        <label style={{ fontSize: 11, color: 'var(--text-dim)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                                            {field.label}
                                        </label>
                                        {editing ? (
                                            <input
                                                type={field.type}
                                                value={form[field.key]}
                                                onChange={(e) => setForm((f) => ({ ...f, [field.key]: e.target.value }))}
                                                style={inputStyle}
                                            />
                                        ) : (
                                            <div style={{
                                                fontSize: 14, color: 'var(--text-primary)', padding: '10px 14px',
                                                background: 'rgba(255,255,255,0.03)', borderRadius: 8, border: '1px solid rgba(0,200,255,0.08)'
                                            }}>
                                                {profile[field.key]}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>

                            {editing && (
                                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                                    style={{ marginTop: 24, display: 'flex', gap: 12 }}>
                                    <button className="btn-neon btn-green" onClick={handleSave} style={{ padding: '10px 28px', fontSize: 14 }}>
                                        ✓ Save Changes
                                    </button>
                                    <button className="btn-neon" onClick={() => { setForm({ ...profile }); setEditing(false); }}
                                        style={{ padding: '10px 20px', fontSize: 14 }}>
                                        Reset
                                    </button>
                                </motion.div>
                            )}
                        </motion.div>
                    </div>
                </main>
            </div>
        </div>
    );
}

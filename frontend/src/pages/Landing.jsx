import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

// Animated SVG background particles
function CircuitBackground() {
    return (
        <svg
            style={{
                position: 'absolute', inset: 0, width: '100%', height: '100%',
                opacity: 0.15, pointerEvents: 'none',
            }}
            viewBox="0 0 1200 800"
            preserveAspectRatio="xMidYMid slice"
        >
            {/* Grid lines */}
            <defs>
                <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
                    <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#00c8ff" strokeWidth="0.5" />
                </pattern>
                <radialGradient id="vignette" cx="50%" cy="50%">
                    <stop offset="0%" stopColor="transparent" />
                    <stop offset="100%" stopColor="#020818" />
                </radialGradient>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
            <rect width="100%" height="100%" fill="url(#vignette)" />

            {/* Animated circuit paths */}
            <motion.path
                d="M 100 400 L 300 400 L 300 200 L 600 200 L 600 400 L 900 400 L 900 600"
                stroke="#00c8ff" strokeWidth="1.5" fill="none"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 3, ease: 'easeInOut', repeat: Infinity, repeatType: 'loop', repeatDelay: 1 }}
            />
            <motion.path
                d="M 200 100 L 200 300 L 500 300 L 500 500 L 800 500 L 800 700"
                stroke="#00ff88" strokeWidth="1" fill="none"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 0.6 }}
                transition={{ duration: 2.5, delay: 0.5, ease: 'easeInOut', repeat: Infinity, repeatType: 'loop', repeatDelay: 2 }}
            />

            {/* EV Battery icon SVG */}
            <motion.g
                transform="translate(580, 350)"
                animate={{ y: [0, -12, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            >
                <rect x="-60" y="-40" width="120" height="80" rx="10" stroke="#00c8ff" strokeWidth="2" fill="none" />
                <rect x="60" y="-15" width="12" height="30" rx="4" stroke="#00c8ff" strokeWidth="2" fill="none" />
                <motion.rect
                    x="-50" y="-30" rx="4"
                    height="60"
                    fill="url(#battGrad)"
                    initial={{ width: 0 }}
                    animate={{ width: 80 }}
                    transition={{ duration: 2, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
                />
                <defs>
                    <linearGradient id="battGrad" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#00c8ff" stopOpacity="0.4" />
                        <stop offset="100%" stopColor="#00ff88" stopOpacity="0.6" />
                    </linearGradient>
                </defs>
                <text x="0" y="8" textAnchor="middle" fill="#00c8ff" fontSize="24" fontWeight="bold">⚡</text>
            </motion.g>

            {/* Floating nodes */}
            {[
                [150, 200], [450, 150], [750, 250], [300, 600], [950, 400], [100, 550], [680, 620],
            ].map(([x, y], i) => (
                <motion.circle
                    key={i}
                    cx={x} cy={y} r="5"
                    fill="#00c8ff"
                    animate={{ opacity: [0.2, 1, 0.2], scale: [1, 1.4, 1] }}
                    transition={{ duration: 2 + i * 0.3, repeat: Infinity, delay: i * 0.2 }}
                />
            ))}
        </svg>
    );
}

export default function Landing() {
    const navigate = useNavigate();

    return (
        <div
            style={{
                minHeight: '100vh',
                background: 'linear-gradient(135deg, #020818 0%, #030f2a 50%, #020818 100%)',
                position: 'relative',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
            }}
        >
            <CircuitBackground />

            {/* Top Nav */}
            <nav style={{
                position: 'fixed', top: 0, left: 0, right: 0,
                padding: '20px 48px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                zIndex: 100,
                background: 'rgba(2, 8, 24, 0.8)',
                backdropFilter: 'blur(10px)',
                borderBottom: '1px solid rgba(0, 200, 255, 0.1)',
            }}>
                <div className="font-orbitron neon-text" style={{ fontSize: 16, fontWeight: 900, letterSpacing: '0.15em' }}>
                    ⚡ CHARGEWISE
                </div>
                <div style={{ display: 'flex', gap: 12 }}>
                    <button className="btn-neon" onClick={() => navigate('/dashboard')} style={{ padding: '8px 20px', fontSize: 13 }}>
                        Dashboard
                    </button>
                </div>
            </nav>

            {/* Hero Content */}
            <div style={{ textAlign: 'center', zIndex: 10, padding: '0 24px', maxWidth: 800 }}>

                {/* Badge */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '6px 16px',
                        borderRadius: 20,
                        border: '1px solid rgba(0, 255, 136, 0.4)',
                        background: 'rgba(0, 255, 136, 0.08)',
                        marginBottom: 32,
                    }}
                >
                    <span className="status-dot status-connected" style={{ width: 8, height: 8 }} />
                    <span style={{ color: 'var(--neon-green)', fontSize: 12, fontWeight: 600, letterSpacing: '0.1em' }}>
                        REAL-TIME EV MONITORING
                    </span>
                </motion.div>

                {/* Headline */}
                <motion.h1
                    className="font-orbitron"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.1 }}
                    style={{ fontSize: 'clamp(32px, 6vw, 72px)', fontWeight: 900, lineHeight: 1.1, marginBottom: 24 }}
                >
                    <span className="neon-text">Smart EV</span>
                    <br />
                    <span style={{ color: 'var(--text-primary)' }}>Intelligence</span>
                    <br />
                    <span style={{
                        background: 'linear-gradient(90deg, var(--neon-blue), var(--neon-green))',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        backgroundClip: 'text',
                    }}>Platform</span>
                </motion.h1>

                {/* Description */}
                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.3 }}
                    style={{
                        color: 'var(--text-secondary)',
                        fontSize: 'clamp(14px, 1.8vw, 18px)',
                        lineHeight: 1.7,
                        marginBottom: 48,
                        maxWidth: 600,
                        margin: '0 auto 48px',
                    }}
                >
                    Connect your EV to real-time OBD-II analytics. Monitor battery health, predict range,
                    detect anomalies, and optimize your driving — all in one futuristic dashboard.
                </motion.p>

                {/* CTA Buttons */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.5 }}
                    style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}
                >
                    <button
                        className="btn-neon btn-green"
                        onClick={() => navigate('/bluetooth')}
                        style={{ padding: '16px 36px', fontSize: 15, fontWeight: 700, letterSpacing: '0.05em' }}
                    >
                        ⚡ Connect Vehicle
                    </button>
                    <button
                        className="btn-neon"
                        onClick={() => navigate('/dashboard')}
                        style={{ padding: '16px 36px', fontSize: 15 }}
                    >
                        View Dashboard →
                    </button>
                </motion.div>

                {/* Stats Row */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.8, delay: 0.9 }}
                    style={{
                        display: 'flex',
                        gap: 48,
                        justifyContent: 'center',
                        marginTop: 80,
                        flexWrap: 'wrap',
                    }}
                >
                    {[
                        { value: 'Real-Time', label: 'OBD Streaming', color: 'var(--neon-blue)' },
                        { value: 'AI', label: 'Analytics Engine', color: 'var(--neon-green)' },
                        { value: '360°', label: 'EV Monitoring', color: 'var(--neon-purple)' },
                    ].map((stat) => (
                        <div key={stat.label} style={{ textAlign: 'center' }}>
                            <div className="font-orbitron" style={{ fontSize: 28, fontWeight: 900, color: stat.color }}>
                                {stat.value}
                            </div>
                            <div style={{ color: 'var(--text-dim)', fontSize: 12, marginTop: 4 }}>{stat.label}</div>
                        </div>
                    ))}
                </motion.div>
            </div>

            {/* Scroll hint */}
            <motion.div
                animate={{ y: [0, 8, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                style={{
                    position: 'absolute', bottom: 32,
                    color: 'var(--text-dim)', fontSize: 12,
                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
                }}
            >
                <span>↓ Scroll Down</span>
            </motion.div>
        </div>
    );
}

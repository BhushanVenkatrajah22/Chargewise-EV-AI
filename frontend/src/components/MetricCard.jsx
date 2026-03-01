import { motion } from 'framer-motion';

export default function MetricCard({ label, value, unit, icon, color = 'var(--neon-blue)', subtext = null, trend = null }) {
    return (
        <motion.div
            className="glass-card glass-card-hover"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            style={{ padding: '20px 22px', position: 'relative', overflow: 'hidden' }}
        >
            {/* Background glow */}
            <div style={{
                position: 'absolute', top: -30, right: -30,
                width: 100, height: 100, borderRadius: '50%',
                background: `radial-gradient(circle, ${color}22 0%, transparent 70%)`,
                pointerEvents: 'none',
            }} />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <div style={{ color: 'var(--text-dim)', fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>
                        {label}
                    </div>
                    <motion.div
                        key={value}
                        initial={{ opacity: 0.5, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                        style={{ fontFamily: 'Orbitron, monospace', fontSize: 28, fontWeight: 700, color, lineHeight: 1 }}
                    >
                        {value ?? '--'}
                    </motion.div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: 12, marginTop: 4 }}>{unit}</div>
                    {subtext && (
                        <div style={{ color: 'var(--text-dim)', fontSize: 11, marginTop: 6 }}>{subtext}</div>
                    )}
                </div>
                <div style={{ fontSize: 28, opacity: 0.7 }}>{icon}</div>
            </div>

            {/* Trend indicator */}
            {trend !== null && (
                <div style={{
                    marginTop: 12,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: 11,
                    color: trend >= 0 ? 'var(--neon-green)' : 'var(--danger)',
                }}>
                    <span>{trend >= 0 ? '↑' : '↓'}</span>
                    <span>{Math.abs(trend).toFixed(1)}% vs avg</span>
                </div>
            )}
        </motion.div>
    );
}

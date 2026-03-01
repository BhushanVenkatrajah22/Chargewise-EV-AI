import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';

const navItems = [
    { to: '/dashboard', icon: '⚡', label: 'Dashboard' },
    { to: '/bluetooth', icon: '📡', label: 'Connect' },
    { to: '/history', icon: '📊', label: 'History' },
    { to: '/profile', icon: '👤', label: 'Profile' },
];

export default function Sidebar() {
    return (
        <motion.aside
            initial={{ x: -80, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="flex flex-col"
            style={{
                width: 220,
                minHeight: '100vh',
                background: 'var(--bg-card)',
                backdropFilter: 'blur(20px)',
                borderRight: '1px solid var(--border-glow)',
                padding: '24px 0',
                flexShrink: 0,
            }}
        >
            {/* Logo */}
            <div style={{ padding: '0 20px 32px' }}>
                <div className="font-orbitron neon-text" style={{ fontSize: 13, letterSpacing: '0.15em', fontWeight: 700 }}>
                    ⚡ CHARGEWISE
                </div>
                <div style={{ color: 'var(--text-dim)', fontSize: 10, marginTop: 4, letterSpacing: '0.1em' }}>
                    EV INTELLIGENCE
                </div>
            </div>

            {/* Nav Items */}
            <nav style={{ flex: 1 }}>
                {navItems.map((item) => (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        style={({ isActive }) => ({
                            display: 'flex',
                            alignItems: 'center',
                            gap: 12,
                            padding: '12px 20px',
                            color: isActive ? 'var(--neon-blue)' : 'var(--text-secondary)',
                            textDecoration: 'none',
                            fontSize: 14,
                            fontWeight: isActive ? 600 : 400,
                            borderLeft: isActive ? '2px solid var(--neon-blue)' : '2px solid transparent',
                            background: isActive ? 'rgba(0, 200, 255, 0.08)' : 'transparent',
                            transition: 'all 0.2s ease',
                        })}
                    >
                        {({ isActive }) => (
                            <>
                                <span style={{ fontSize: 18 }}>{item.icon}</span>
                                <span>{item.label}</span>
                                {isActive && (
                                    <motion.div
                                        layoutId="nav-indicator"
                                        style={{
                                            marginLeft: 'auto',
                                            width: 6,
                                            height: 6,
                                            borderRadius: '50%',
                                            background: 'var(--neon-blue)',
                                            boxShadow: '0 0 8px var(--neon-blue)',
                                        }}
                                    />
                                )}
                            </>
                        )}
                    </NavLink>
                ))}
            </nav>

            {/* Footer */}
            <div style={{ padding: '16px 20px', color: 'var(--text-dim)', fontSize: 11 }}>
                v1.0.0 • EV Chargewise AI
            </div>
        </motion.aside>
    );
}

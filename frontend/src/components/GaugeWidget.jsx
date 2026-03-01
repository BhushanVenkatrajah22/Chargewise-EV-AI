import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

export default function GaugeWidget({ value = 0, max = 200, label = 'Speed', unit = 'km/h', color = 'var(--neon-blue)' }) {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const W = canvas.width;
        const H = canvas.height;
        const cx = W / 2;
        const cy = H * 0.62;
        const radius = W * 0.38;

        ctx.clearRect(0, 0, W, H);

        // Background arc
        ctx.beginPath();
        ctx.arc(cx, cy, radius, Math.PI * 0.75, Math.PI * 2.25);
        ctx.strokeStyle = 'rgba(255,255,255,0.06)';
        ctx.lineWidth = 14;
        ctx.lineCap = 'round';
        ctx.stroke();

        // Value arc
        const pct = Math.min(value / max, 1);
        const endAngle = Math.PI * 0.75 + pct * Math.PI * 1.5;
        const gradient = ctx.createLinearGradient(0, 0, W, H);
        gradient.addColorStop(0, '#00c8ff');
        gradient.addColorStop(1, '#00ff88');

        ctx.beginPath();
        ctx.arc(cx, cy, radius, Math.PI * 0.75, endAngle);
        ctx.strokeStyle = gradient;
        ctx.lineWidth = 14;
        ctx.lineCap = 'round';
        ctx.shadowColor = color;
        ctx.shadowBlur = 20;
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Tick marks
        for (let i = 0; i <= 10; i++) {
            const angle = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5;
            const innerR = radius - 20;
            const outerR = radius - 8;
            ctx.beginPath();
            ctx.moveTo(cx + innerR * Math.cos(angle), cy + innerR * Math.sin(angle));
            ctx.lineTo(cx + outerR * Math.cos(angle), cy + outerR * Math.sin(angle));
            ctx.strokeStyle = 'rgba(255,255,255,0.2)';
            ctx.lineWidth = i % 5 === 0 ? 2 : 1;
            ctx.stroke();
        }

        // Needle
        const needleAngle = Math.PI * 0.75 + pct * Math.PI * 1.5;
        const nLen = radius - 22;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + nLen * Math.cos(needleAngle), cy + nLen * Math.sin(needleAngle));
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.shadowColor = '#fff';
        ctx.shadowBlur = 8;
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Center dot
        ctx.beginPath();
        ctx.arc(cx, cy, 6, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 15;
        ctx.fill();
        ctx.shadowBlur = 0;
    }, [value, max, color]);

    return (
        <motion.div
            className="glass-card glass-card-hover"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            style={{ padding: 20, textAlign: 'center' }}
        >
            <canvas ref={canvasRef} width={200} height={160} style={{ width: '100%', maxWidth: 200 }} />
            <motion.div
                key={value}
                initial={{ scale: 1.2 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.2 }}
                style={{ fontSize: 32, fontWeight: 800, color, fontFamily: 'Orbitron, monospace', marginTop: -8 }}
            >
                {Math.round(value)}
            </motion.div>
            <div style={{ color: 'var(--text-secondary)', fontSize: 12, marginTop: 2 }}>
                {unit} · {label}
            </div>
        </motion.div>
    );
}

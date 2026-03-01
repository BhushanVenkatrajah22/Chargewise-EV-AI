import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { motion } from 'framer-motion';

export default function RealtimeChart({ data = [], dataKey = 'value', label = 'Value', color = '#00c8ff', unit = '' }) {
    return (
        <motion.div
            className="glass-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            style={{ padding: '20px 16px' }}
        >
            <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)', letterSpacing: '0.05em' }}>
                    {label}
                </div>
                {data.length > 0 && (
                    <div style={{ fontFamily: 'Orbitron, monospace', fontSize: 16, color, fontWeight: 700 }}>
                        {data[data.length - 1]?.value?.toFixed(1)} {unit}
                    </div>
                )}
            </div>
            <ResponsiveContainer width="100%" height={140}>
                <AreaChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
                    <defs>
                        <linearGradient id={`grad-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                            <stop offset="95%" stopColor={color} stopOpacity={0.02} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,200,255,0.06)" />
                    <XAxis dataKey="time" tick={false} axisLine={false} tickLine={false} />
                    <YAxis
                        tick={{ fill: 'rgba(148,163,184,0.6)', fontSize: 10 }}
                        axisLine={false}
                        tickLine={false}
                        width={36}
                    />
                    <Tooltip
                        contentStyle={{
                            background: 'rgba(6, 20, 50, 0.9)',
                            border: '1px solid rgba(0, 200, 255, 0.3)',
                            borderRadius: 8,
                            fontSize: 12,
                            color: '#e2e8f0',
                        }}
                        formatter={(v) => [`${v?.toFixed(1)} ${unit}`, label]}
                        labelFormatter={() => ''}
                    />
                    <Area
                        type="monotone"
                        dataKey="value"
                        stroke={color}
                        strokeWidth={2}
                        fill={`url(#grad-${dataKey})`}
                        dot={false}
                        isAnimationActive={false}
                    />
                </AreaChart>
            </ResponsiveContainer>
        </motion.div>
    );
}

export default function LoadingSpinner({ size = 32, color = 'var(--neon-blue)' }) {
    return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 16 }}>
            <div
                className="spinner"
                style={{
                    width: size,
                    height: size,
                    borderColor: `${color}33`,
                    borderTopColor: color,
                }}
            />
        </div>
    );
}

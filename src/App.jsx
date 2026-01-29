import { useEffect, useRef, useState } from "react";
import "./App.css";

const MAX_DISTANCE = 100;

function App() {
    const [distance, setDistance] = useState(0);
    const [status, setStatus] = useState("UNKNOWN");
    const [muted, setMuted] = useState(false);
    const audioCtxRef = useRef(null);


    useEffect(() => {
        const fetchDistance = async () => {
            try {
                const res = await fetch("/distance");
                const data = await res.json();
                const d = Number(data.distance ?? 0);
                setDistance(d);

                if (d <= 0) setStatus("NO DATA");
                else if (d < 10) setStatus("DANGER");
                else if (d < 30) setStatus("CAUTION");
                else setStatus("SAFE");
            } catch {
                setStatus("OFFLINE");
            }
        };

        fetchDistance();
        const interval = setInterval(fetchDistance, 1000);
        return () => clearInterval(interval);
    }, []);

    // 🔔 Beep only in DANGER (and not muted)
    useEffect(() => {
        if (status === "DANGER" && !muted) {
            if (!audioCtxRef.current) {
                audioCtxRef.current = new (window.AudioContext ||
                    window.webkitAudioContext)();
            }
            const ctx = audioCtxRef.current;
            const osc = ctx.createOscillator();
            osc.type = "sine";
            osc.frequency.value = 900;
            osc.connect(ctx.destination);
            osc.start();
            setTimeout(() => osc.stop(), 200);
        }
    }, [status, muted]);

    const statusColor =
        status === "DANGER"
            ? "#ef4444"
            : status === "CAUTION"
                ? "#f59e0b"
                : status === "SAFE"
                    ? "#22c55e"
                    : "#94a3b8";

    const percentage = Math.min(distance / MAX_DISTANCE, 1);
    const radius = 90;
    const circumference = 2 * Math.PI * radius;
    const dashOffset = circumference * (1 - percentage);

    return (
        <div className="container">
            <h1>🚗 AutoPark-Guard</h1>

            <div className="card">
                {/* 🔵 Circular Gauge */}
                <svg width="220" height="220" className="gauge">
                    <circle
                        cx="110"
                        cy="110"
                        r={radius}
                        stroke="#020617"
                        strokeWidth="16"
                        fill="none"
                    />
                    <circle
                        cx="110"
                        cy="110"
                        r={radius}
                        stroke={statusColor}
                        strokeWidth="16"
                        fill="none"
                        strokeDasharray={circumference}
                        strokeDashoffset={dashOffset}
                        strokeLinecap="round"
                        transform="rotate(-90 110 110)"
                    />
                    <text x="110" y="120" textAnchor="middle" className="gauge-value">
                        {distance.toFixed(1)} cm
                    </text>
                </svg>

                {/* Status */}
                <div className="status-pill" style={{ background: statusColor }}>
                    {status}
                </div>

                {/* 🔕 Mute Button */}
                <button className="mute-btn" onClick={() => setMuted(!muted)}>
                    {muted ? "🔕 Unmute Alert" : "🔔 Mute Alert"}
                </button>
            </div>
        </div>
    );
}

export default App;

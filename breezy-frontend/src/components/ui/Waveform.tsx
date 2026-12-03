import { useEffect, useRef, useState } from "react";
import { hashString, seededRandom } from "../../utils/seed";

const BAR = 3; // bar width in px
const GAP = 2; // space between bars in px

// Fake peaks from a name, until the server stores real ones.
export function placeholderPeaks(name: string, count = 200): number[] {
    const random = seededRandom(hashString(name));
    let value = 0.5;
    return Array.from({ length: count }, () => {
        value = Math.min(1, Math.max(0.15, value + (random() - 0.5) * 0.35));
        return value;
    });
}

// Squeeze or stretch peaks to the number of bars that fit.
function resample(peaks: number[], count: number): number[] {
    if (peaks.length === 0) return [];
    const step = peaks.length / count;
    return Array.from({ length: count }, (_, i) => {
        const start = Math.floor(i * step);
        const end = Math.max(start + 1, Math.floor((i + 1) * step));
        return Math.max(...peaks.slice(start, end));
    });
}

interface WaveformProps {
    peaks: number[];
    progress?: number;               // 0..1, how much has played
    color?: string;                  // played part
    height?: number;
    onSeek?: (position: number) => void; // 0..1, where the user clicked
}

function Waveform({ peaks, progress = 0, color = "var(--accent)", height = 40, onSeek }: WaveformProps) {
    const ref = useRef<HTMLDivElement>(null);
    const [width, setWidth] = useState(0);

    useEffect(() => {
        if (!ref.current) return;
        const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
        observer.observe(ref.current);
        return () => observer.disconnect();
    }, []);

    const count = Math.max(1, Math.floor((width + GAP) / (BAR + GAP)));
    const bars = resample(peaks, count);

    function handleClick(e: React.MouseEvent<HTMLDivElement>) {
        if (!onSeek || !ref.current) return;
        const box = ref.current.getBoundingClientRect();
        onSeek((e.clientX - box.left) / box.width);
    }

    return (
        <div
            ref={ref}
            onClick={handleClick}
            style={{ width: "100%", height, cursor: onSeek ? "pointer" : "default" }}
        >
            {width > 0 && (
                <svg width={width} height={height} aria-hidden="true" style={{ display: "block" }}>
                    {bars.map((peak, i) => {
                        const barHeight = Math.max(2, peak * height);
                        const played = i / count < progress;
                        return (
                            <rect
                                key={i}
                                x={i * (BAR + GAP)}
                                y={(height - barHeight) / 2}
                                width={BAR}
                                height={barHeight}
                                rx={1.5}
                                style={{ fill: played ? color : "var(--muted)", opacity: played ? 1 : 0.45 }}
                            />
                        );
                    })}
                </svg>
            )}
        </div>
    );
}

export default Waveform;
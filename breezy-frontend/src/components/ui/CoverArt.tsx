import { useId } from "react";
import { hashString, seededRandom } from "../../utils/seed";

const COLORS = ["--blue", "--violet", "--coral", "--teal", "--amber"];

// Main color of a cover, so pages can tint rows or charts with it.
export function coverColor(name: string): string {
    return `var(${COLORS[hashString(name) % COLORS.length]})`;
}

interface CoverArtProps {
    name: string;
    size?: number;
}

function CoverArt({ name, size = 48 }: CoverArtProps) {
    const gradientId = useId();
    const hash = hashString(name);
    const random = seededRandom(hash);

    const main = COLORS[hash % COLORS.length];
    const second = COLORS[(hash % COLORS.length + 1 + (hash >>> 4) % 4) % COLORS.length];
    const pattern = (hash >>> 8) % 3;
    const small = size < 40; // tiny covers get fewer details

    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 100 100"
            style={{ borderRadius: size * 0.2, flexShrink: 0, display: "block" }}
            aria-hidden="true"
        >
            <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" style={{ stopColor: `var(${main})` }} />
                    <stop offset="1" style={{ stopColor: `var(${second})` }} />
                </linearGradient>
            </defs>

            <rect width="100" height="100" fill={`url(#${gradientId})`} />

            {/* Pattern 0: rings */}
            {pattern === 0 &&
                Array.from({ length: small ? 2 : 4 }, (_, i) => (
                    <circle
                        key={i}
                        cx={20 + random() * 60}
                        cy={20 + random() * 60}
                        r={15 + random() * 35}
                        fill="none"
                        stroke="white"
                        strokeOpacity={0.25 + random() * 0.3}
                        strokeWidth={small ? 6 : 3}
                    />
                ))}

            {pattern === 1 && (() => {
                const count = small ? 5 : 11;
                const width = 100 / count;
                return Array.from({ length: count }, (_, i) => {
                    const height = 15 + random() * 60;
                    return (
                        <rect
                            key={i}
                            x={i * width + width * 0.25}
                            y={50 - height / 2}
                            width={width * 0.5}
                            height={height}
                            rx={width * 0.25}
                            fill="white"
                            fillOpacity={0.35 + random() * 0.4}
                        />
                    );
                });
            })()}

            {/* Pattern 2: diagonal stripes */}
            {pattern === 2 &&
                Array.from({ length: small ? 3 : 6 }, (_, i) => (
                    <line
                        key={i}
                        x1={-20 + i * 25 + random() * 10}
                        y1="120"
                        x2={60 + i * 25 + random() * 10}
                        y2="-20"
                        stroke="white"
                        strokeOpacity={0.15 + random() * 0.3}
                        strokeWidth={small ? 10 : 4 + random() * 8}
                    />
                ))}
        </svg>
    );
}

export default CoverArt;
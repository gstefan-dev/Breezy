import { ReactNode } from "react";

type Tone = "blue" | "violet" | "teal" | "amber" | "coral" | "neutral";

interface BadgeProps {
    tone?: Tone;
    children: ReactNode;
}

function Badge({ tone = "neutral", children }: BadgeProps) {
    return <span className={`badge badge-${tone}`}>{children}</span>;
}

export default Badge;
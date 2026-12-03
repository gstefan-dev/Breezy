import { useRef } from "react";

interface Tab {
    id: string;
    label: string;
    count?: number;   // small number after the label, e.g. "Samples 24"
}

interface TabsProps {
    tabs: Tab[];
    active: string;
    onChange: (id: string) => void;
}

function Tabs({ tabs, active, onChange }: TabsProps) {
    const refs = useRef<(HTMLButtonElement | null)[]>([]);

    // Arrow keys move between tabs, like in any desktop app
    function handleKey(e: React.KeyboardEvent, index: number) {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        const step = e.key === "ArrowRight" ? 1 : -1;
        const next = (index + step + tabs.length) % tabs.length;
        onChange(tabs[next].id);
        refs.current[next]?.focus();
    }

    return (
        <div className="tabs" role="tablist">
            {tabs.map((tab, i) => {
                const selected = tab.id === active;
                return (
                    <button
                        key={tab.id}
                        ref={(el) => { refs.current[i] = el; }}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        tabIndex={selected ? 0 : -1}
                        className={`tab ${selected ? "active" : ""}`}
                        onClick={() => onChange(tab.id)}
                        onKeyDown={(e) => handleKey(e, i)}
                    >
                        {tab.label}
                        {tab.count !== undefined && <span className="tab-count">{tab.count}</span>}
                    </button>
                );
            })}
        </div>
    );
}

export default Tabs;
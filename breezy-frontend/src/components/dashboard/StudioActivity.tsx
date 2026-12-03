import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { API_BASE_URL } from "../../config/api";
import { ActivityDay } from "../../types/dashboard";

type Kind = "versions" | "samples" | "packFiles";
type Filter = "all" | Kind;

const WEEKS = 53;
const COLOR: Record<Kind, string> = { versions: "var(--blue)", samples: "var(--teal)", packFiles: "var(--violet)" };
const FILTERS: { id: Filter; label: string }[] = [
    { id: "all", label: "Everything" },
    { id: "versions", label: "Versions" },
    { id: "samples", label: "Samples" },
    { id: "packFiles", label: "Sound packs" },
];
const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

interface Day { date: Date; key: string; versions: number; samples: number; packFiles: number; future: boolean; }

function toKey(d: Date) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// 53 full weeks, Monday first, ending with the current week.
function buildDays(activity: ActivityDay[]): Day[] {
    const byDate = new Map(activity.map((a) => [a.date, a]));
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const mondayOffset = (today.getDay() + 6) % 7;
    const start = new Date(today);
    start.setDate(today.getDate() - mondayOffset - (WEEKS - 1) * 7);

    return Array.from({ length: WEEKS * 7 }, (_, i) => {
        const date = new Date(start);
        date.setDate(start.getDate() + i);
        const key = toKey(date);
        const a = byDate.get(key);
        return { date, key, versions: a?.versions ?? 0, samples: a?.samples ?? 0, packFiles: a?.packFiles ?? 0, future: date > today };
    });
}

function StudioActivity() {
    const { token } = useAuth();
    const [activity, setActivity] = useState<ActivityDay[] | null>(null);
    const [filter, setFilter] = useState<Filter>("all");
    const [tip, setTip] = useState<{ x: number; y: number; day: Day } | null>(null);

    useEffect(() => {
        fetch(`${API_BASE_URL}/api/activity?days=${WEEKS * 7}`, { headers: { Authorization: `Bearer ${token}` } })
            .then((r) => (r.ok ? r.json() : []))
            .then(setActivity)
            .catch(() => setActivity([]));
    }, [token]);

    const days = useMemo(() => buildDays(activity ?? []), [activity]);

    const count = (d: Day) => (filter === "all" ? d.versions + d.samples + d.packFiles : d[filter]);
    const mainKind = (d: Day): Kind =>
        filter !== "all" ? filter : (["versions", "samples", "packFiles"] as Kind[]).reduce((a, b) => (d[a] >= d[b] ? a : b));

    // Stats
    const past = days.filter((d) => !d.future);
    const total = past.reduce((sum, d) => sum + count(d), 0);
    let best = 0, run = 0;
    past.forEach((d) => { run = count(d) ? run + 1 : 0; best = Math.max(best, run); });
    let current = 0;
    for (let i = past.length - 1; i >= 0 && count(past[i]); i--) current++;
    const byWeekday = Array(7).fill(0);
    past.forEach((d) => (byWeekday[(d.date.getDay() + 6) % 7] += count(d)));
    const busiestDay = total ? WEEKDAYS[byWeekday.indexOf(Math.max(...byWeekday))] : "—";

    // Weekly totals for the wave
    const weeks = Array.from({ length: WEEKS }, (_, w) => days.slice(w * 7, w * 7 + 7).reduce((s, d) => s + count(d), 0));
    const weekMax = Math.max(1, ...weeks);

    function cellColor(d: Day) {
        const n = count(d);
        if (!n) return undefined;
        const strength = 28 + Math.min(1, n / 7) * 72; // 28%..100% of the color
        return `color-mix(in srgb, ${COLOR[mainKind(d)]} ${strength}%, var(--panel-2))`;
    }

    const plural = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;

    return (
        <section className="panel activity">
            <div className="activity-head">
                <div>
                    <h2 className="panel-title">Studio activity</h2>
                    <p className="muted activity-sub">Your last 12 months as one track. Every square is a day in the studio.</p>
                </div>
                <div className="chips" role="group" aria-label="Show">
                    {FILTERS.map((f) => (
                        <button key={f.id} type="button"
                                className={`chip ${filter === f.id ? "on" : ""}`}
                                aria-pressed={filter === f.id}
                                onClick={() => setFilter(f.id)}>
                            {f.id !== "all" && <i style={{ background: COLOR[f.id] }} />}
                            {f.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="activity-stats">
                <div className="stat-mini"><div className="value">{total.toLocaleString("en-US")}</div><div className="label">things made this year</div></div>
                <div className="stat-mini"><div className="value" style={{ color: "var(--amber)" }}>{plural(current)}</div><div className="label">current streak</div></div>
                <div className="stat-mini"><div className="value">{plural(best)}</div><div className="label">longest streak</div></div>
                <div className="stat-mini"><div className="value">{busiestDay}</div><div className="label">your most active day</div></div>
            </div>

            <div className="activity-scroll">
                <div className="activity-track" key={filter}>
                    <div className="activity-wave" aria-hidden="true">
                        <span />
                        {weeks.map((w, i) => (
                            <i key={i} style={w
                                ? { height: `${Math.max(12, (w / weekMax) * 100)}%` }
                                : { height: 2, opacity: 0.25 }} />
                        ))}
                    </div>

                    <div className="activity-months" aria-hidden="true">
                        <span />
                        {Array.from({ length: WEEKS }, (_, w) => {
                            const d = days[w * 7].date;
                            const prev = w > 0 ? days[(w - 1) * 7].date : null;
                            return <span key={w}>{!prev || prev.getMonth() !== d.getMonth() ? d.toLocaleString("en-US", { month: "short" }) : ""}</span>;
                        })}
                    </div>

                    <div className="activity-grid" role="img" aria-label={`${total} things made in the last 12 months`}
                         onPointerLeave={() => setTip(null)}>
                        {["Mon", "", "Wed", "", "Fri", "", "Sun"].map((label, row) => (
                            <span key={`l${row}`} className="activity-daylabel" style={{ gridRow: row + 1, gridColumn: 1 }}>{label}</span>
                        ))}
                        {days.map((d, i) => (
                            <span key={d.key}
                                  className={`activity-cell ${d.future ? "future" : ""}`}
                                  style={{ gridRow: (i % 7) + 1, gridColumn: Math.floor(i / 7) + 2, background: cellColor(d) }}
                                  onPointerEnter={(e) => !d.future && setTip({ x: e.clientX, y: e.clientY, day: d })}
                                  onPointerMove={(e) => tip && setTip({ ...tip, x: e.clientX, y: e.clientY })} />
                        ))}
                    </div>

                    <div className="activity-playhead" />
                </div>
            </div>

            <div className="activity-foot">
                <ul className="legend legend-row">
                    <li><i style={{ background: COLOR.versions }} /> Mostly versions</li>
                    <li><i style={{ background: COLOR.samples }} /> Mostly samples</li>
                    <li><i style={{ background: COLOR.packFiles }} /> Mostly sound packs</li>
                </ul>
                <div className="activity-eq">
                    Quiet
                    {[0, 28, 52, 76, 100].map((s, i) => (
                        <i key={i} style={{
                            height: 4 + i * 2.5,
                            background: s ? `color-mix(in srgb, var(--blue) ${s}%, var(--panel-2))` : "var(--panel-2)",
                        }} />
                    ))}
                    Busy
                </div>
            </div>

            {tip && (
                <div className="activity-tip" style={{ left: Math.min(window.innerWidth - 210, tip.x + 14), top: tip.y + 14 }}>
                    <b>{tip.day.date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}</b>
                    {tip.day.versions + tip.day.samples + tip.day.packFiles === 0 ? (
                        <div>A quiet day</div>
                    ) : (
                        <>
                            <div>Versions saved <em>{tip.day.versions}</em></div>
                            <div>Samples <em>{tip.day.samples}</em></div>
                            <div>Sounds added to packs <em>{tip.day.packFiles}</em></div>
                        </>
                    )}
                </div>
            )}

            {activity === null && <p className="muted" style={{ fontSize: 13 }}>Loading activity...</p>}
        </section>
    );
}

export default StudioActivity;
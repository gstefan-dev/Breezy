import { NavLink } from "react-router-dom";
import { ArrowRight, MusicNotes, Plus } from "@phosphor-icons/react";
import PageHeader from "../components/layout/PageHeader";
import Panel from "../components/ui/Panel";
import Badge from "../components/ui/Badge";
import CoverArt from "../components/ui/CoverArt";
import EmptyState from "../components/ui/EmptyState";
import { formatBytes, timeAgo } from "../utils/format";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { API_BASE_URL } from "../config/api";
import { DashboardData } from "../types/dashboard";
import StudioActivity from "../components/dashboard/StudioActivity";

function Dashboard() {
    const { token } = useAuth();
    const [data, setData] = useState<DashboardData | null>(null);
    const [error, setError] = useState("");

    useEffect(() => {
        async function load() {
            try {
                const response = await fetch(`${API_BASE_URL}/api/dashboard`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                if (!response.ok) throw new Error("Failed to load dashboard");
                setData(await response.json());
            } catch (err) {
                console.error(err);
                setError("Couldn't load your dashboard. Check that the server is running and try again.");
            }
        }
        load();
    }, [token]);

    if (error) return (
        <>
            <PageHeader title="Dashboard" />
            <div className="content"><p style={{ color: "var(--danger)" }}>{error}</p></div>
        </>
    );

    if (!data) return (
        <>
            <PageHeader title="Dashboard" />
            <div className="content"><p style={{ color: "var(--muted)" }}>Loading...</p></div>
        </>
    );

    const { continueProject, counts, storage, openSessions, recentPacks } = data;

    const pct = (bytes: number) => `${(bytes / storage.limitBytes) * 100}%`;

    return (
        <>
            <PageHeader title="Dashboard" />

            <div className="content">
                {/* Row 1: continue + storage */}
                <div className="dash-top">
                    <Panel>
                        {continueProject ? (
                            <div className="continue">
                                <CoverArt name={continueProject.name} size={96} />
                                <div className="continue-info">
                                    <div className="continue-label">Continue where you left off</div>
                                    <h2 className="continue-name">{continueProject.name}</h2>
                                    <div className="continue-meta">
                                        v{continueProject.latestVersion.number} · saved {timeAgo(continueProject.latestVersion.createdAt)} · {continueProject.versionCount} versions
                                    </div>
                                    {continueProject.latestVersion.changelog && (
                                        <p className="continue-changelog">“{continueProject.latestVersion.changelog}”</p>
                                    )}
                                    <NavLink to={`/projects/${continueProject.id}`} className="btn btn-primary">
                                        Open project <ArrowRight size={16} weight="bold" />
                                    </NavLink>
                                </div>
                            </div>
                        ) : (
                            <EmptyState
                                icon={<MusicNotes size={40} weight="duotone" />}
                                title="Start your first project"
                                description="Add a DAW project and Rhyon will keep every version of it."
                                action={
                                    <NavLink to="/projects" className="btn btn-primary">
                                        <Plus size={16} weight="bold" /> New project
                                    </NavLink>
                                }
                            />
                        )}
                    </Panel>

                    <Panel title="Storage">
                        <div className="storage-total">
                            <span className="display">{formatBytes(storage.usedBytes)}</span>
                            <span className="muted"> of {formatBytes(storage.limitBytes)}</span>
                        </div>
                        <div className="storage-bar" role="img"
                             aria-label={`${formatBytes(storage.usedBytes)} used of ${formatBytes(storage.limitBytes)}`}>
                            <span style={{ width: pct(storage.projectsBytes), background: "var(--blue)" }} />
                            <span style={{ width: pct(storage.packsBytes), background: "var(--violet)" }} />
                            <span style={{ width: pct(storage.sessionsBytes), background: "var(--teal)" }} />
                        </div>
                        <ul className="legend">
                            <li><i style={{ background: "var(--blue)" }} /> Projects <b>{formatBytes(storage.projectsBytes)}</b></li>
                            <li><i style={{ background: "var(--violet)" }} /> Sound packs <b>{formatBytes(storage.packsBytes)}</b></li>
                            <li><i style={{ background: "var(--teal)" }} /> Session samples <b>{formatBytes(storage.sessionsBytes)}</b></li>
                        </ul>
                    </Panel>
                </div>

                {/* Row 2: counts */}
                <div className="grid-3">
                    <div className="stat-mini"><div className="label">Projects</div><div className="value">{counts.projects}</div></div>
                    <div className="stat-mini"><div className="label">Versions this week</div><div className="value">{counts.versionsThisWeek}</div></div>
                    <div className="stat-mini"><div className="label">Open sessions</div><div className="value">{counts.openSessions}</div></div>
                </div>

                <StudioActivity />

                {/* Row 4: sessions + packs */}
                <div className="dash-bottom">
                    <Panel title="Open sessions" flush
                           actions={<NavLink to="/sessions" className="panel-link">All sessions</NavLink>}>
                        {openSessions.length === 0 ? (
                            <p className="panel-empty">No open sessions.</p>
                        ) : (
                            openSessions.map((s) => (
                                <NavLink key={s.code} to={`/sessions/${s.code}`} className="list-row">
                                    <CoverArt name={s.name} size={36} />
                                    <div className="list-row-main">
                                        <div className="list-row-title">{s.name}</div>
                                        <div className="list-row-meta">{s.producerCount} producers</div>
                                    </div>
                                    {s.newSamples > 0 && <Badge tone="teal">{s.newSamples} new</Badge>}
                                    <Badge tone={s.isOwner ? "blue" : "neutral"}>{s.isOwner ? "Owner" : "Participant"}</Badge>
                                </NavLink>
                            ))
                        )}
                    </Panel>

                    <Panel title="Recent sound packs"
                           actions={<NavLink to="/soundpacks" className="panel-link">All packs</NavLink>}>
                        <div className="pack-grid">
                            {recentPacks.map((p) => (
                                <NavLink key={p.id} to={`/soundpacks/${p.id}`} className="pack-card">
                                    <CoverArt name={p.name} size={64} />
                                    <div className="list-row-title">{p.name}</div>
                                    <div className="list-row-meta">{p.fileCount} sounds</div>
                                </NavLink>
                            ))}
                        </div>
                    </Panel>
                </div>
            </div>
        </>
    );
}

export default Dashboard;
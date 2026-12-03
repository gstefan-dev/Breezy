import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { MagnifyingGlass, MusicNotes, Plus } from "@phosphor-icons/react";
import { useAuth } from "../context/AuthContext";
import { API_BASE_URL } from "../config/api";
import PageHeader from "../components/layout/PageHeader";
import Button from "../components/ui/Button";
import TextField from "../components/ui/TextField";
import FileDrop from "../components/ui/FileDrop";
import Panel from "../components/ui/Panel";
import EmptyState from "../components/ui/EmptyState";
import Pagination from "../components/ui/Pagination";
import CoverArt from "../components/ui/CoverArt";
import { computeHash } from "../utils/files";
import { formatBytes, timeAgo } from "../utils/format";
import { DAW_LABELS, DawType, PagedResult, ProjectListItem } from "../types/projects";

const PAGE_SIZE = 20;
function nameFromFile(file: File) {
    return file.name.replace(/\.[^.]+$/, "").trim();
}
function Projects() {
    const { token } = useAuth();

    // List state
    const [data, setData] = useState<PagedResult<ProjectListItem> | null>(null);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [daw, setDaw] = useState<DawType | "">("");
    const [page, setPage] = useState(1);
    const [reloadKey, setReloadKey] = useState(0);

    // Create form state
    const [showForm, setShowForm] = useState(false);
    const [projectName, setProjectName] = useState("");
    const [file, setFile] = useState<File | null>(null);
    const [createError, setCreateError] = useState("");
    const [creating, setCreating] = useState(false);

    // Wait 300 ms after the last keystroke before searching
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search.trim());
            setPage(1);
        }, 300);
        return () => clearTimeout(timer);
    }, [search]);

    useEffect(() => {
        const params = new URLSearchParams({ page: String(page), pageSize: String(PAGE_SIZE) });
        if (debouncedSearch) params.set("search", debouncedSearch);
        if (daw) params.set("daw", daw);

        const controller = new AbortController();
        setError("");

        fetch(`${API_BASE_URL}/api/projects?${params}`, {
            headers: { Authorization: `Bearer ${token}` },
            signal: controller.signal,
        })
            .then(async (r) => {
                if (!r.ok) throw new Error("Failed to load projects");
                setData(await r.json());
            })
            .catch((err) => {
                if (err.name !== "AbortError") setError("Couldn't load your projects. Try again.");
            });

        return () => controller.abort(); // cancel the old request if filters change again
    }, [token, debouncedSearch, daw, page, reloadKey]);

    async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (!file) {
            setCreateError("Choose a project file first.");
            return;
        }

        setCreateError("");
        setCreating(true);

        try {
            const formData = new FormData();
            formData.append("projectName", projectName.trim() || nameFromFile(file));
            formData.append("hash", await computeHash(file));
            formData.append("file", file);

            const response = await fetch(`${API_BASE_URL}/api/projects`, {
                method: "POST",
                headers: { Authorization: `Bearer ${token}` },
                body: formData,
            });

            if (!response.ok) {
                const body = await response.json().catch(() => null);
                throw new Error(body?.detail ?? "Could not create project.");
            }

            setProjectName("");
            setFile(null);
            setShowForm(false);
            setPage(1);
            setReloadKey((k) => k + 1);
        } catch (err) {
            setCreateError((err as Error).message);
        } finally {
            setCreating(false);
        }
    }

    const filtered = debouncedSearch !== "" || daw !== "";
    const pageCount = data ? Math.ceil(data.total / data.pageSize) : 0;

    function clearFilters() {
        setSearch("");
        setDebouncedSearch("");
        setDaw("");
        setPage(1);
    }

    return (
        <>
            <PageHeader
                title="Projects"
                actions={
                    <Button variant="primary" icon={<Plus size={16} weight="bold" />} onClick={() => setShowForm(!showForm)}>
                        New project
                    </Button>
                }
            />

            <div className="content">
                {showForm && (
                    <Panel title="New project">
                        <form onSubmit={handleCreate} style={{ maxWidth: 480 }}>
                            <TextField
                                label="Project name"
                                hint="Leave empty to use the file name."
                                value={projectName}
                                onChange={(e) => setProjectName(e.target.value)}
                            />
                            <FileDrop
                                label="Project file"
                                hint="FL Studio, Ableton, Logic or any project file"
                                file={file}
                                onFile={(chosen) => {
                                    setFile(chosen);
                                    if (!projectName.trim()) setProjectName(nameFromFile(chosen));
                                }}
                                onClear={() => setFile(null)}
                                error={createError || undefined}
                            />
                            <Button type="submit" variant="primary" loading={creating}>
                                Create project
                            </Button>
                        </form>
                    </Panel>
                )}

                <div className="toolbar">
                    <label className="search">
                        <MagnifyingGlass size={16} aria-hidden="true" />
                        <span className="visually-hidden">Search projects</span>
                        <input
                            type="search"
                            placeholder="Search projects"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </label>

                    <label className="select-inline">
                        <span className="visually-hidden">Filter by DAW</span>
                        <select value={daw} onChange={(e) => { setDaw(e.target.value as DawType | ""); setPage(1); }}>
                            <option value="">All DAWs</option>
                            {Object.entries(DAW_LABELS).map(([value, label]) => (
                                <option key={value} value={value}>{label}</option>
                            ))}
                        </select>
                    </label>

                    {data && <span className="toolbar-count">{data.total} {data.total === 1 ? "project" : "projects"}</span>}
                </div>

                {error && <p style={{ color: "var(--danger)" }}>{error}</p>}

                <Panel flush>
                    {!data && !error && <p className="panel-empty">Loading projects...</p>}

                    {data && data.items.length === 0 && (
                        filtered ? (
                            <EmptyState
                                icon={<MagnifyingGlass size={40} weight="duotone" />}
                                title="No projects match"
                                description="Try another name or show all DAWs."
                                action={<Button onClick={clearFilters}>Clear filters</Button>}
                            />
                        ) : (
                            <EmptyState
                                icon={<MusicNotes size={40} weight="duotone" />}
                                title="No projects yet"
                                description="Add a DAW project and Rhyon will keep every version of it."
                                action={
                                    <Button variant="primary" icon={<Plus size={16} weight="bold" />} onClick={() => setShowForm(true)}>
                                        New project
                                    </Button>
                                }
                            />
                        )
                    )}

                    {data && data.items.length > 0 && (
                        <>
                            <table className="table">
                                <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>DAW</th>
                                    <th>Versions</th>
                                    <th>Last saved</th>
                                    <th style={{ textAlign: "right" }}>Size</th>
                                </tr>
                                </thead>
                                <tbody>
                                {data.items.map((p) => (
                                    <tr key={p.id} className="row-link">
                                        <td>
                                            <NavLink to={`/projects/${p.id}`} className="row-title">
                                                <CoverArt name={p.name} size={36} />
                                                <span>{p.name}</span>
                                            </NavLink>
                                        </td>
                                        <td className="muted">{DAW_LABELS[p.daw]}</td>
                                        <td>{p.latestVersion ? `v${p.latestVersion.number}` : "—"} <span className="muted">· {p.versionCount}</span></td>
                                        <td className="muted">{p.latestVersion ? timeAgo(p.latestVersion.createdAt) : "Never"}</td>
                                        <td className="muted" style={{ textAlign: "right" }}>{p.totalBytes ? formatBytes(p.totalBytes) : "—"}</td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                            <Pagination page={page} pageCount={pageCount} onChange={setPage} />
                        </>
                    )}
                </Panel>
            </div>
        </>
    );
}

export default Projects;
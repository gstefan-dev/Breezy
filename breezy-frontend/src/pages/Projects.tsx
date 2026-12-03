import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { API_BASE_URL } from "../config/api";
import PageHeader from "../components/layout/PageHeader";
import { computeHash } from "../utils/files";
import CoverArt from "../components/ui/CoverArt";
import Button from "../components/ui/Button";
import TextField from "../components/ui/TextField";
import FileDrop from "../components/ui/FileDrop";
import EmptyState from "../components/ui/EmptyState";
import Panel from "../components/ui/Panel";
import { Plus, MusicNotes } from "@phosphor-icons/react";
import Tabs from "../components/ui/Tabs";
import Pagination from "../components/ui/Pagination";

interface Project {
    id: string;
    projectName: string;
    createdAt: string;
}

function Projects() {
    const { token } = useAuth();
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [projectName, setProjectName] = useState("");
    const [file, setFile] = useState<File | null>(null);
    const [createError, setCreateError] = useState("");
    const [creating, setCreating] = useState(false);
    const [testTab, setTestTab] = useState("a");
    const [testPage, setTestPage] = useState(1);

    async function loadProjects() {
        try {
            const response = await fetch(`${API_BASE_URL}/api/projects/user`, {
                headers: { Authorization: `Bearer ${token}` },
            });

            if (!response.ok) {
                throw new Error("Failed to load projects");
            }

            setProjects(await response.json());
        } catch (err) {
            console.error(err);
            setError("Could not load your projects.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadProjects();
    }, [token]);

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
            formData.append("projectName", projectName);
            formData.append("hash", await computeHash(file));
            formData.append("file", file);

            const response = await fetch(`${API_BASE_URL}/api/projects`, {
                method: "POST",
                headers: { Authorization: `Bearer ${token}` },
                body: formData,
            });

            if (!response.ok) {
                throw new Error("Failed to create project");
            }

            setProjectName("");
            setFile(null);
            setShowForm(false);
            loadProjects();
        } catch (err) {
            console.error(err);
            setCreateError("Could not create project.");
        } finally {
            setCreating(false);
        }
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
                    <div className="card" style={{ maxWidth: 420, marginBottom: 16 }}>
                        <form onSubmit={handleCreate}>
                            <TextField
                                label="Project name"
                                value={projectName}
                                onChange={(e) => setProjectName(e.target.value)}
                                required
                            />
                            <FileDrop
                                label="Project file"
                                hint="FL Studio, Ableton, Logic or any project file"
                                file={file}
                                onFile={setFile}
                                onClear={() => setFile(null)}
                            />
                            {createError && <p style={{ color: "var(--danger)", fontSize: 13 }}>{createError}</p>}
                            <Button type="submit" variant="primary" loading={creating}>
                                Create project
                            </Button>
                        </form>
                    </div>
                )}

                {loading && <p style={{ color: "var(--muted)" }}>Loading...</p>}
                {error && <p style={{ color: "var(--danger)" }}>{error}</p>}
                {!loading && !error && projects.length === 0 && (
                    <Panel>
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
                    </Panel>
                )}

                {projects.length > 0 && (
                    <Panel flush>
                        <table className="table">
                            <thead>
                            <tr>
                                <th>Name</th>
                                <th>Created</th>
                            </tr>
                            </thead>
                            <tbody>
                            {projects.map((project) => (
                                <tr key={project.id}>
                                    <td>
                                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                            <CoverArt name={project.projectName} size={32} />
                                            <NavLink to={`/projects/${project.id}`} style={{ fontWeight: 500 }}>
                                                {project.projectName}
                                            </NavLink>
                                        </div>
                                    </td>
                                    <td>{new Date(project.createdAt).toLocaleDateString()}</td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </Panel>
                )}
                <Tabs
                    tabs={[{ id: "a", label: "Samples", count: 24 }, { id: "b", label: "Producers", count: 8 }, { id: "c", label: "Activity" }]}
                    active={testTab}
                    onChange={setTestTab}
                />
                <Pagination page={testPage} pageCount={5} onChange={setTestPage} />
            </div>
        </>
    );
}

export default Projects;
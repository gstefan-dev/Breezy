import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { API_BASE_URL } from "../config/api";
import PageHeader from "../components/layout/PageHeader";

interface SoundPack {
    id: string;
    soundPackName: string;
    genre: string;
    packCategory: string;
    createdAt: string;
}

function Dashboard() {
    const { token } = useAuth();
    const [soundPacks, setSoundPacks] = useState<SoundPack[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function fetchSoundPacks() {
            try {
                const response = await fetch(`${API_BASE_URL}/api/soundpacks/user`, {
                    headers: { Authorization: `Bearer ${token}` },
                });

                if (!response.ok) {
                    throw new Error("Failed to load sound packs");
                }

                setSoundPacks(await response.json());
            } catch (err) {
                console.error(err);
                setError("Could not load your sound packs.");
            } finally {
                setLoading(false);
            }
        }

        fetchSoundPacks();
    }, [token]);

    return (
        <>
            <PageHeader title="Dashboard" />

            <div className="content">
                <div className="grid-3">
                    <div className="stat-mini">
                        <div className="label">Sound packs</div>
                        <div className="value">{soundPacks.length}</div>
                    </div>
                    <div className="stat-mini">
                        <div className="label">Projects</div>
                        <div className="value">—</div>
                    </div>
                    <div className="stat-mini">
                        <div className="label">Sessions</div>
                        <div className="value">—</div>
                    </div>
                </div>

                <div className="section-title">Sound packs</div>
                {loading && <p style={{ color: "var(--muted)" }}>Loading...</p>}
                {error && <p style={{ color: "var(--danger)" }}>{error}</p>}
                {!loading && !error && soundPacks.length === 0 && (
                    <p style={{ color: "var(--muted)" }}>No sound packs yet.</p>
                )}

                {soundPacks.length > 0 && (
                    <div className="table-wrap">
                        <table className="table">
                            <thead>
                            <tr>
                                <th>Name</th>
                                <th>Genre</th>
                                <th>Category</th>
                                <th>Created</th>
                            </tr>
                            </thead>
                            <tbody>
                            {soundPacks.map((pack) => (
                                <tr key={pack.id}>
                                    <td>
                                        <NavLink to={`/soundpacks/${pack.id}`} style={{ fontWeight: 500 }}>
                                            {pack.soundPackName}
                                        </NavLink>
                                    </td>
                                    <td>{pack.genre || "—"}</td>
                                    <td>{pack.packCategory}</td>
                                    <td>{new Date(pack.createdAt).toLocaleDateString()}</td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </>
    );
}

export default Dashboard;
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { decodeToken } from "../../utils/jwt";
import { SquaresFour, MusicNotes, Package, Users } from "@phosphor-icons/react";

function Sidebar() {
    const navigate = useNavigate();
    const { logout, token } = useAuth();

    const email = token ? decodeToken(token)?.email ?? "" : "";
    const initials = email ? email[0].toUpperCase() : "?";

    function handleLogout() {
        logout();
        navigate("/login");
    }

    return (
        <aside className="sidebar">
            <div className="logo display">
                <span className="logo-full">Rhyon</span>
                <span className="logo-short">R</span>
            </div>

            <nav className="nav">
                <NavLink to="/dashboard" className="nav-item" title="Dashboard">
                    <SquaresFour size={20} weight="duotone" />
                    <span className="nav-label">Dashboard</span>
                </NavLink>
                <NavLink to="/projects" className="nav-item" title="Projects">
                    <MusicNotes size={20} weight="duotone" />
                    <span className="nav-label">Projects</span>
                </NavLink>
                <NavLink to="/soundpacks" className="nav-item" title="Sound packs">
                    <Package size={20} weight="duotone" />
                    <span className="nav-label">Sound packs</span>
                </NavLink>
                <NavLink to="/sessions" className="nav-item" title="Sessions">
                    <Users size={20} weight="duotone" />
                    <span className="nav-label">Sessions</span>
                </NavLink>
            </nav>

            <div className="user-section">
                <div className="avatar">{initials}</div>
                <div className="user-info">
                    <div className="user-name">{email}</div>
                    <button type="button" className="logout-btn" onClick={handleLogout}>
                        Log out
                    </button>
                </div>
            </div>
        </aside>
    );
}

export default Sidebar;
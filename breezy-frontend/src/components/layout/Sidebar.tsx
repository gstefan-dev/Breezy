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
        <div className="sidebar">
            <div className="logo display">Rhyon</div>

            <NavLink to="/dashboard" className="nav-item">
                <SquaresFour size={18} weight="duotone" /> Dashboard
            </NavLink>
            <NavLink to="/projects" className="nav-item">
                <MusicNotes size={18} weight="duotone" /> Projects
            </NavLink>
            <NavLink to="/soundpacks" className="nav-item">
                <Package size={18} weight="duotone" /> Sound Packs
            </NavLink>
            <NavLink to="/sessions" className="nav-item">
                <Users size={18} weight="duotone" /> Sessions
            </NavLink>

            <div className="user-section">
                <div className="avatar">{initials}</div>
                <div>
                    <div className="user-name">{email}</div>
                    <div className="user-plan" onClick={handleLogout} style={{ cursor: "pointer" }}>
                        Logout
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Sidebar;
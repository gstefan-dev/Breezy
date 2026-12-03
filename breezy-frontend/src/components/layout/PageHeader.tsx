import { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "@phosphor-icons/react";

interface PageHeaderProps {
    title: string;
    backTo?: string;
    backLabel?: string;
    badge?: ReactNode;
    actions?: ReactNode;
}

function PageHeader({ title, backTo, backLabel, badge, actions }: PageHeaderProps) {
    return (
        <div className="page-header">
            <div className="page-header-left">
                {backTo && (
                    <>
                        <Link to={backTo} className="back-link">
                            <ArrowLeft size={16} weight="bold" /> {backLabel}
                        </Link>
                        <span className="crumb-sep">/</span>
                    </>
                )}
                <h1 className="page-header-title">{title}</h1>
                {badge}
            </div>
            {actions && <div className="page-header-actions">{actions}</div>}
        </div>
    );
}

export default PageHeader;
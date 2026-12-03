import { ReactNode } from "react";

interface EmptyStateProps {
    icon: ReactNode;
    title: string;
    description?: string;
    action?: ReactNode;   // usually a <Button>
}

function EmptyState({ icon, title, description, action }: EmptyStateProps) {
    return (
        <div className="empty-state">
            <div className="empty-state-icon">{icon}</div>
            <h2 className="empty-state-title">{title}</h2>
            {description && <p className="empty-state-text">{description}</p>}
            {action && <div className="empty-state-action">{action}</div>}
        </div>
    );
}

export default EmptyState;
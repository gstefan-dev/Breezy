import { ReactNode } from "react";

interface PanelProps {
    title?: string;
    actions?: ReactNode;   // buttons in the panel header
    flush?: boolean;       // no inner padding, for tables and lists
    children: ReactNode;
}

function Panel({ title, actions, flush = false, children }: PanelProps) {
    return (
        <section className="panel">
            {(title || actions) && (
                <div className="panel-header">
                    {title && <h2 className="panel-title">{title}</h2>}
                    {actions}
                </div>
            )}
            <div className={flush ? "" : "panel-body"}>{children}</div>
        </section>
    );
}

export default Panel;
import { ButtonHTMLAttributes, ReactNode } from "react";
import { CircleNotch } from "@phosphor-icons/react";

type Variant = "primary" | "secondary" | "danger" | "ghost";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: Variant;
    icon?: ReactNode;      // icon before the text
    loading?: boolean;     // shows a spinner and blocks clicks
}

function Button({
                    variant = "secondary",
                    icon,
                    loading = false,
                    type = "button",
                    disabled,
                    className = "",
                    children,
                    ...rest
                }: ButtonProps) {
    return (
        <button
            type={type}
            className={`btn btn-${variant} ${className}`}
            disabled={disabled || loading}
            aria-busy={loading}
            {...rest}
        >
            {loading ? <CircleNotch size={16} weight="bold" className="spin" /> : icon}
            {children}
        </button>
    );
}

export default Button;
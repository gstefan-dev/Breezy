import { InputHTMLAttributes, useId } from "react";

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
    label: string;
    error?: string;   // shown in red under the input
    hint?: string;    // small help text, e.g. "Optional"
}

function TextField({ label, error, hint, id, ...rest }: TextFieldProps) {
    const autoId = useId();
    const inputId = id ?? autoId;
    const messageId = `${inputId}-message`;
    const message = error ?? hint;

    return (
        <div className="field">
            <label htmlFor={inputId}>{label}</label>
            <input
                id={inputId}
                aria-invalid={!!error}
                aria-describedby={message ? messageId : undefined}
                {...rest}
            />
            {message && (
                <div id={messageId} className={error ? "field-error" : "field-hint"}>
                    {message}
                </div>
            )}
        </div>
    );
}

export default TextField;
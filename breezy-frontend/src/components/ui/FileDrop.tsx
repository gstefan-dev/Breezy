import { useId, useState } from "react";
import { UploadSimple, File as FileIcon, X } from "@phosphor-icons/react";

interface FileDropProps {
    label: string;
    hint?: string;                  // e.g. "WAV, MP3 or AIFF"
    accept?: string;                // e.g. "audio/*"
    file: File | null;              // the chosen file, if any
    onFile: (file: File) => void;
    onClear: () => void;
    error?: string;
}

function formatSize(bytes: number) {
    return bytes > 1024 * 1024
        ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.ceil(bytes / 1024)} KB`;
}

function FileDrop({ label, hint, accept, file, onFile, onClear, error }: FileDropProps) {
    const id = useId();
    const [dragging, setDragging] = useState(false);

    function handleDrop(e: React.DragEvent<HTMLLabelElement>) {
        e.preventDefault();
        setDragging(false);
        const dropped = e.dataTransfer.files[0];
        if (dropped) onFile(dropped);
    }

    return (
        <div className="field">
            <div className="field-label">{label}</div>

            {file ? (
                <div className="file-chosen">
                    <FileIcon size={20} weight="duotone" />
                    <div className="file-chosen-info">
                        <div className="file-chosen-name">{file.name}</div>
                        <div className="field-hint">{formatSize(file.size)}</div>
                    </div>
                    <button type="button" className="btn btn-ghost" onClick={onClear} aria-label="Remove file">
                        <X size={16} weight="bold" />
                    </button>
                </div>
            ) : (
                <label
                    htmlFor={id}
                    className={`dropzone ${dragging ? "drag" : ""} ${error ? "invalid" : ""}`}
                    onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={handleDrop}
                >
                    <UploadSimple size={24} weight="duotone" />
                    <span>Drag a file here or <u>choose one</u></span>
                    {hint && <span className="field-hint">{hint}</span>}
                    <input
                        id={id}
                        type="file"
                        accept={accept}
                        className="visually-hidden"
                        onChange={(e) => {
                            const chosen = e.target.files?.[0];
                            if (chosen) onFile(chosen);
                            e.target.value = ""; // lets you pick the same file again
                        }}
                    />
                </label>
            )}

            {error && <div className="field-error">{error}</div>}
        </div>
    );
}

export default FileDrop;
export interface PagedResult<T> {
    items: T[];
    total: number;
    page: number;
    pageSize: number;
}

export type DawType = "FlStudio" | "AbletonLive" | "LogicPro" | "ProTools" | "Cubase" | "Reaper" | "Other";

export interface ProjectListItem {
    id: string;
    name: string;
    daw: DawType;
    versionCount: number;
    latestVersion: { number: number; createdAt: string } | null;
    totalBytes: number;
    createdAt: string;
}

export const DAW_LABELS: Record<DawType, string> = {
    FlStudio: "FL Studio",
    AbletonLive: "Ableton Live",
    LogicPro: "Logic Pro",
    ProTools: "Pro Tools",
    Cubase: "Cubase",
    Reaper: "Reaper",
    Other: "Other",
};
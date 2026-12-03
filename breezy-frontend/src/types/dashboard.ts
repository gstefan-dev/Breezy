export interface DashboardData {
    continueProject: ContinueProject | null; // null = no projects yet
    counts: DashboardCounts;
    storage: StorageUsage;
    week: WeekDay[];                          // always 7 days, oldest first
    openSessions: OpenSession[];
    recentPacks: RecentPack[];
}

export interface ContinueProject {
    id: string;
    name: string;
    versionCount: number;
    latestVersion: {
        number: number;
        createdAt: string;       // ISO date
        changelog: string | null;
    };
}

export interface DashboardCounts {
    projects: number;
    versionsThisWeek: number;
    openSessions: number;
}

export interface StorageUsage {
    usedBytes: number;
    limitBytes: number;
    projectsBytes: number;
    packsBytes: number;
    sessionsBytes: number;
}

export interface WeekDay {
    date: string;               // "2026-12-03"
    versions: number;           // project versions saved that day
    samples: number;            // samples sent to sessions that day
}

export interface OpenSession {
    code: string;
    name: string;
    isOwner: boolean;
    producerCount: number;
    newSamples: number;         // 0 until RHY-35 (new/seen status)
}

export interface RecentPack {
    id: string;
    name: string;
    fileCount: number;
    createdAt: string;
}

export interface ActivityDay {
    date: string;
    versions: number;
    samples: number;
    packFiles: number;
}
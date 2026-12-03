import { DashboardData } from "../types/dashboard";

const MB = 1024 * 1024;

function daysAgo(n: number, hours = 0): string {
    const d = new Date();
    d.setDate(d.getDate() - n);
    d.setHours(d.getHours() - hours);
    return d.toISOString();
}

// Same shape as GET /api/dashboard. Replaced with the real API in step 4.
export const mockDashboard: DashboardData = {
    continueProject: {
        id: "p1",
        name: "Midnight Drive",
        versionCount: 7,
        latestVersion: { number: 7, createdAt: daysAgo(0, 2), changelog: "New 808 pattern, tighter hi-hats in the drop" },
    },
    counts: { projects: 12, versionsThisWeek: 9, openSessions: 3 },
    storage: {
        usedBytes: 1840 * MB,
        limitBytes: 5120 * MB,
        projectsBytes: 1100 * MB,
        packsBytes: 520 * MB,
        sessionsBytes: 220 * MB,
    },
    week: [6, 5, 4, 3, 2, 1, 0].map((n, i) => ({
        date: daysAgo(n).slice(0, 10),
        versions: [1, 0, 3, 2, 0, 1, 2][i],
        samples: [0, 4, 2, 0, 6, 1, 3][i],
    })),
    openSessions: [
        { code: "AB12CD", name: "Summer sample call", isOwner: true, producerCount: 148, newSamples: 23 },
        { code: "QW34ER", name: "Drill collab", isOwner: false, producerCount: 4, newSamples: 0 },
        { code: "ZX56CV", name: "Lo-fi pack ideas", isOwner: true, producerCount: 9, newSamples: 2 },
    ],
    recentPacks: [
        { id: "s1", name: "Dark 808s", fileCount: 24, createdAt: daysAgo(1) },
        { id: "s2", name: "Vinyl textures", fileCount: 18, createdAt: daysAgo(4) },
        { id: "s3", name: "Trap snares", fileCount: 32, createdAt: daysAgo(9) },
        { id: "s4", name: "Ambient pads", fileCount: 12, createdAt: daysAgo(15) },
    ],
};
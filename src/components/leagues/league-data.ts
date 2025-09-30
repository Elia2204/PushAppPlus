import type { League } from "@/lib/types";

export interface LeagueData {
    name: League;
    minScore: number;
    color: string;
}

export const LEAGUES: LeagueData[] = [
    { name: "Bronze", minScore: 0, color: "#a17454" },
    { name: "Silver", minScore: 250, color: "#c0c0c0" },
    { name: "Gold", minScore: 750, color: "#ffd700" },
    { name: "Platinum", minScore: 1500, color: "#afeeee" },
    { name: "Diamond", minScore: 2500, color: "#d57bff" },
    { name: "Master", minScore: 5000, color: "#ff6b6b" },
];

export const getLeagueData = (leagueName: League): LeagueData => {
    return LEAGUES.find(l => l.name === leagueName) || LEAGUES[0];
}

export const getNextLeague = (currentLeagueName: League): LeagueData | null => {
    const currentIndex = LEAGUES.findIndex(l => l.name === currentLeagueName);
    if (currentIndex > -1 && currentIndex < LEAGUES.length - 1) {
        return LEAGUES[currentIndex + 1];
    }
    return null;
}

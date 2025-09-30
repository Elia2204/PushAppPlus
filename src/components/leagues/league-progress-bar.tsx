'use client';

import { Progress } from '@/components/ui/progress';

interface LeagueProgressBarProps {
  currentScore: number;
  currentLeagueMin: number;
  nextLeagueMin: number;
}

export function LeagueProgressBar({ currentScore, currentLeagueMin, nextLeagueMin }: LeagueProgressBarProps) {
  const totalPointsInLeague = nextLeagueMin - currentLeagueMin;
  const pointsEarnedInLeague = currentScore - currentLeagueMin;
  const progressPercentage = (pointsEarnedInLeague / totalPointsInLeague) * 100;

  return (
    <div className="w-full px-4">
      <Progress value={progressPercentage} className="h-2 bg-muted/20" />
      <div className="flex justify-between text-xs text-muted-foreground mt-1">
        <span>{currentScore} Punti</span>
        <span>{nextLeagueMin} per la promozione</span>
      </div>
    </div>
  );
}
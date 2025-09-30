import React from 'react';
import { Lock } from 'lucide-react';
import type { League } from '@/lib/types';
import { getLeagueData } from './league-data';

interface LeagueIconProps extends React.SVGProps<SVGSVGElement> {
  league: League;
  isLocked?: boolean;
}

const leaguePaths: Record<League, string[]> = {
  Bronze: [
    "M50 10 L90 30 L90 70 L50 90 L10 70 L10 30 Z",
    "M50 20 L80 35 L80 65 L50 80 L20 65 L20 35 Z",
  ],
  Silver: [
    "M50 10 L95 50 L50 90 L5 50 Z",
    "M50 20 L85 50 L50 80 L15 50 Z"
  ],
  Gold: [
    "M50 5 L61 39 L98 39 L68 62 L79 96 L50 78 L21 96 L32 62 L2 39 L39 39 Z",
  ],
  Platinum: [
    "M50 10 L85 25 L95 60 L50 90 L5 60 L15 25 Z",
    "M50 22 L78 35 L85 60 L50 80 L15 60 L22 35 Z",
  ],
  Diamond: [
    "M50 10 L90 40 L75 90 L25 90 L10 40 Z",
    "M50 18 L80 44 L68 82 L32 82 L20 44 Z",
  ],
  Master: [
    "M20 10 L80 10 L95 50 L80 90 L20 90 L5 50 Z",
    "M25 20 L75 20 L85 50 L75 80 L25 80 L15 50 Z",
  ],
};


export function LeagueIcon({ league, isLocked = false, className, ...props }: LeagueIconProps) {
  const { color } = getLeagueData(league);

  if (isLocked) {
    return (
      <div className="relative flex items-center justify-center w-24 h-24">
        <svg viewBox="0 0 100 100" className="w-full h-full opacity-30" {...props}>
            <g fill={color} stroke="#333" strokeWidth="2">
              {leaguePaths[league]?.map((d, i) => <path key={i} d={d} />)}
            </g>
        </svg>
        <Lock className="absolute h-10 w-10 text-slate-300" />
      </div>
    );
  }

  return (
    <svg viewBox="0 0 100 100" className={className} {...props}>
      <defs>
        <filter id={`glow-${league}`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="coloredBlur" />
            <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
            </feMerge>
        </filter>
      </defs>
      <g fill={color} stroke="white" strokeWidth="2.5" strokeLinejoin="round" filter={`url(#glow-${league})`}>
         {leaguePaths[league]?.map((d, i) => <path key={i} d={d} />)}
      </g>
    </svg>
  );
}
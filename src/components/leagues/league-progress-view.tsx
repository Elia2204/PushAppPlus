'use client';
import * as React from 'react';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import { LEAGUES, getNextLeague } from './league-data';
import { LeagueIcon } from './league-icon';
import type { League as LeagueType } from '@/lib/types';
import { cn } from '@/lib/utils';
import { LeagueProgressBar } from './league-progress-bar';

interface LeagueProgressViewProps {
  currentLeague: LeagueType;
  currentScore: number;
}

export default function LeagueProgressView({ currentLeague, currentScore }: LeagueProgressViewProps) {
  const [api, setApi] = React.useState<CarouselApi>();
  const [current, setCurrent] = React.useState(0);
  const [count, setCount] = React.useState(0);

  const currentLeagueIndex = React.useMemo(() => {
    return LEAGUES.findIndex(l => l.name === currentLeague);
  }, [currentLeague]);
  
  const nextLeague = getNextLeague(currentLeague);

  React.useEffect(() => {
    if (!api) {
      return;
    }
    setCount(api.scrollSnapList().length);
    setCurrent(api.selectedScrollSnap() + 1);
    
    // Scroll to the current league on initial load
    if (currentLeagueIndex !== -1) {
        api.scrollTo(currentLeagueIndex, true);
    }

    api.on("select", () => {
      setCurrent(api.selectedScrollSnap() + 1);
    });
  }, [api, currentLeagueIndex]);

  return (
    <div className="w-full flex flex-col items-center">
      <Carousel setApi={setApi} className="w-full max-w-xs">
        <CarouselContent>
          {LEAGUES.map((league, index) => {
             const isLocked = index > currentLeagueIndex;
             const isCurrent = index === currentLeagueIndex;
            return (
              <CarouselItem key={league.name}>
                <div className="p-1 flex flex-col items-center justify-center">
                    <LeagueIcon 
                        league={league.name} 
                        isLocked={isLocked}
                        className={cn("w-24 h-24 transition-transform duration-300", isCurrent ? "scale-110" : "scale-90 opacity-60")}
                    />
                    <h3 className={cn(
                        "text-xl font-bold mt-2",
                        isCurrent ? "text-foreground" : "text-muted-foreground",
                        isLocked && "text-muted-foreground/50"
                    )}>
                        {league.name}
                    </h3>
                    <p className={cn(
                        "text-sm text-muted-foreground",
                         isLocked && "text-muted-foreground/50"
                    )}>
                       {league.minScore} Punti
                    </p>
                </div>
              </CarouselItem>
            );
          })}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
      
      {nextLeague && (
        <div className="w-full max-w-sm mt-4">
            <LeagueProgressBar
                currentScore={currentScore}
                currentLeagueMin={LEAGUES[currentLeagueIndex].minScore}
                nextLeagueMin={nextLeague.minScore}
            />
        </div>
      )}

    </div>
  );
}
'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Medal, Crown, Flame } from 'lucide-react';
import type { Activity, UserProfile } from '@/lib/types';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { useMemo } from 'react';

type LeaderboardUser = {
  id: string;
  name: string;
  avatarUrl: string;
  score: number;
  streak: number; // Note: streak calculation from activities is complex, setting to 0 for now.
}

export default function Leaderboard() {
  const firestore = useFirestore();
  
  const activitiesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    // Fetch last 100 activities to build the leaderboard
    return query(collection(firestore, 'activities'), orderBy('timestamp', 'desc'), limit(100));
  }, [firestore]);

  const { data: activities, isLoading } = useCollection<Activity>(activitiesQuery);

  const leaderboardData = useMemo(() => {
    if (!activities) return [];
    
    const userScores: { [key: string]: LeaderboardUser } = {};

    activities.forEach(activity => {
      if (activity.action === 'completed') {
        if (!userScores[activity.userId]) {
          userScores[activity.userId] = {
            id: activity.userId,
            name: activity.userName,
            avatarUrl: activity.userAvatar,
            score: 0,
            streak: 0, // Streak calculation is complex, omitting for now
          };
        }
        userScores[activity.userId].score += 1;
      }
    });

    return Object.values(userScores).sort((a, b) => b.score - a.score);

  }, [activities]);

  const getRankIcon = (rank: number) => {
    if (rank === 0) return <Crown className="h-5 w-5 text-yellow-400" />;
    if (rank === 1) return <Medal className="h-5 w-5 text-slate-400" />;
    if (rank === 2) return <Medal className="h-5 w-5 text-orange-400" />;
    return <span className="font-mono text-sm text-muted-foreground">{rank + 1}</span>;
  };
  
  if (isLoading) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">Caricamento classifica...</p>
      </div>
    );
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow className="border-b-border/50">
            <TableHead className="w-[50px]">#</TableHead>
            <TableHead>Utente</TableHead>
            <TableHead className="text-right">Punti</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {leaderboardData && leaderboardData.map((user, index) => (
            <TableRow key={user.id} className="border-b-border/20">
              <TableCell className="font-medium">
                <div className="flex items-center justify-center w-[24px]">
                  {getRankIcon(index)}
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center space-x-3">
                  <Avatar className="h-8 w-8">
                     <AvatarImage src={user.avatarUrl} alt={user.name} />
                     <AvatarFallback>{user.name ? user.name.charAt(0) : 'U'}</AvatarFallback>
                  </Avatar>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm">{user.name || `User ${user.id.substring(0,5)}`}</span>
                    {user.streak > 1 && (
                      <span className="flex items-center gap-1 text-xs text-orange-500 font-semibold">
                        <Flame className="h-4 w-4" /> {user.streak}
                      </span>
                    )}
                  </div>
                </div>
              </TableCell>
              <TableCell className="text-right font-bold text-base text-foreground">{user.score}</TableCell>              
            </TableRow>
          ))}
        </TableBody>
      </Table>
       {(!leaderboardData || leaderboardData.length === 0) && !isLoading && (
          <p className="text-center text-muted-foreground py-8">Nessun utente in classifica. Inizia a giocare!</p>
      )}
    </>
  );
}

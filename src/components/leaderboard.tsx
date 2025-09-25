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
import { Crown, Flame, Medal } from 'lucide-react';
import type { UserProfile, Activity } from '@/lib/types';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { useMemo } from 'react';

type LeaderboardEntry = {
  userId: string;
  userName: string;
  userAvatar: string;
  score: number;
  streak: number; // Placeholder, as we can't get this easily without reading user docs
};

export default function Leaderboard() {
  const firestore = useFirestore();

  const activitiesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'activities'), orderBy('timestamp', 'desc'), limit(100));
  }, [firestore]);

  const { data: activities, isLoading: isLoadingActivities } = useCollection<Activity>(activitiesQuery);
  const usersQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'users');
  }, [firestore]);
  
  const { data: users, isLoading: isLoadingUsers } = useCollection<UserProfile>(usersQuery);

  const leaderboardData = useMemo(() => {
    if (!activities || !users) return [];

    const userMap = new Map<string, UserProfile>(users.map(u => [u.id, u]));
    const scores = new Map<string, { count: number; latestActivity: Activity }>();

    activities.forEach(activity => {
      if (!scores.has(activity.userId)) {
        scores.set(activity.userId, { count: 0, latestActivity: activity });
      }
      const current = scores.get(activity.userId)!;
      current.count += 1;
      if (activity.timestamp.toMillis() > current.latestActivity.timestamp.toMillis()) {
        current.latestActivity = activity;
      }
    });
    
    const ranked: LeaderboardEntry[] = Array.from(scores.entries()).map(([userId, data]) => {
      const userProfile = userMap.get(userId);
      return {
        userId,
        userName: userProfile?.name || data.latestActivity.userName,
        userAvatar: userProfile?.avatarUrl || data.latestActivity.userAvatar,
        score: data.count,
        streak: userProfile?.streak || 0,
      };
    });

    return ranked.sort((a, b) => b.score - a.score);
  }, [activities, users]);

  const isLoading = isLoadingActivities || isLoadingUsers;

  const getRankIcon = (rank: number) => {
    if (rank === 0) return <Crown className="h-5 w-5 text-yellow-400" />;
    if (rank === 1) return <Medal className="h-5 w-5 text-slate-400" />;
    if (rank === 2) return <Medal className="h-5 w-5 text-orange-400" />;
    return <span className="font-mono text-sm text-muted-foreground">{rank + 1}</span>;
  };
  
  if (isLoading) {
      return <p className="text-center text-muted-foreground py-8">Caricamento classifica...</p>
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
          {leaderboardData.map((user, index) => (
            <TableRow key={user.userId} className="border-b-border/20">
              <TableCell className="font-medium">
                <div className="flex items-center justify-center w-[24px]">
                  {getRankIcon(index)}
                </div>
              </TableCell>
              <TableCell>
                  <div className="flex items-center space-x-3">
                    <Avatar className="h-8 w-8">
                       <AvatarImage src={user.userAvatar} alt={user.userName} />
                       <AvatarFallback>{user.userName ? user.userName.charAt(0) : 'U'}</AvatarFallback>
                    </Avatar>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm">{user.userName || `User ${user.userId.substring(0,5)}`}</span>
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

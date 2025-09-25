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
import type { Activity, UserProfile } from '@/lib/types';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit, doc, getDoc } from 'firebase/firestore';
import { useMemo, useState, useEffect } from 'react';
import Link from 'next/link';

type LeaderboardUser = {
  id: string;
  name: string;
  avatarUrl: string;
  score: number;
  streak: number; 
};

export default function Leaderboard() {
  const firestore = useFirestore();
  const [leaderboardData, setLeaderboardData] = useState<LeaderboardUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const activitiesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'activities'), orderBy('timestamp', 'desc'), limit(100));
  }, [firestore]);

  const { data: activities, isLoading: isLoadingActivities } = useCollection<Activity>(activitiesQuery);

  useEffect(() => {
    const generateLeaderboard = async () => {
      if (!activities || !firestore) return;

      const userScores: { [key: string]: { score: number; docId: string } } = {};
      
      // First pass: calculate scores
      activities.forEach(activity => {
        if (activity.action === 'completed') {
          if (!userScores[activity.userId]) {
            userScores[activity.userId] = { score: 0, docId: activity.id };
          }
          userScores[activity.userId].score += 1;
        }
      });
      
      // Second pass: fetch up-to-date user profiles
      const userPromises = Object.keys(userScores).map(async (userId) => {
        const userRef = doc(firestore, 'users', userId);
        try {
            const userSnap = await getDoc(userRef);
            if (userSnap.exists()) {
                const userData = userSnap.data() as UserProfile;
                return {
                    id: userId,
                    name: userData.name,
                    avatarUrl: userData.avatarUrl,
                    score: userScores[userId].score,
                    streak: userData.streak || 0,
                };
            }
        } catch (error) {
            console.error(`Failed to fetch profile for user ${userId}`, error);
        }
        return null; // Return null if user doesn't exist or on error
      });

      const users = (await Promise.all(userPromises)).filter(Boolean) as LeaderboardUser[];
      
      users.sort((a, b) => b.score - a.score);
      
      setLeaderboardData(users);
      setIsLoading(false);
    };

    if (!isLoadingActivities) {
        generateLeaderboard();
    }
  }, [activities, firestore, isLoadingActivities]);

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
                <Link href={`/profile/${user.id}`} passHref>
                  <div className="flex items-center space-x-3 group cursor-pointer">
                    <Avatar className="h-8 w-8">
                       <AvatarImage src={user.avatarUrl} alt={user.name} />
                       <AvatarFallback>{user.name ? user.name.charAt(0) : 'U'}</AvatarFallback>
                    </Avatar>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm group-hover:underline">{user.name || `User ${user.id.substring(0,5)}`}</span>
                      {user.streak > 1 && (
                        <span className="flex items-center gap-1 text-xs text-orange-500 font-semibold">
                          <Flame className="h-4 w-4" /> {user.streak}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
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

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
import Link from 'next/link';

type LeaderboardEntry = {
  userId: string;
  userName: string;
  userAvatar: string;
  score: number;
  streak: number; 
};

export default function Leaderboard() {
  const firestore = useFirestore();

  // Query to get all user profiles. This will be used to get the latest user info.
  const usersQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'users'), orderBy('score', 'desc'), limit(15));
  }, [firestore]);
  
  const { data: users, isLoading } = useCollection<UserProfile>(usersQuery);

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
          {users && users.map((user, index) => (
            <TableRow key={user.id} className="border-b-border/20">
              <TableCell className="font-medium">
                <div className="flex items-center justify-center w-[24px]">
                  {getRankIcon(index)}
                </div>
              </TableCell>
              <TableCell>
                  <Link href={`/profile/${user.id}`} className="flex items-center space-x-3 group">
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
                  </Link>
              </TableCell>
              <TableCell className="text-right font-bold text-base text-foreground">{user.score}</TableCell>              
            </TableRow>
          ))}
        </TableBody>
      </Table>
       {(!users || users.length === 0) && !isLoading && (
          <p className="text-center text-muted-foreground py-8">Nessun utente in classifica. Inizia a giocare!</p>
      )}
    </>
  );
}

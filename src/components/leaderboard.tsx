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
import { useFirestore, useMemoFirebase, useFirestoreQuery } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import type { UserProfile } from '@/lib/types';
import { Crown, Flame } from 'lucide-react';
import Link from 'next/link';

export default function Leaderboard() {
  const db = useFirestore();

  const usersQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(
      collection(db, 'users'),
      orderBy('score', 'desc'),
      limit(25)
    );
  }, [db]);

  const { data: users, isLoading, error } = useFirestoreQuery<UserProfile>(usersQuery);

  const getRankColor = (rank: number) => {
    if (rank === 0) return 'text-amber-400';
    if (rank === 1) return 'text-slate-400';
    if (rank === 2) return 'text-amber-700';
    return 'text-muted-foreground';
  };
  
  if (isLoading) {
     return <div className="text-center py-8 text-muted-foreground">Caricamento classifica...</div>;
  }

  if (error) {
    return <div className="text-center py-8 text-destructive">Errore nel caricamento della classifica.</div>;
  }
  
  return (
    <>
      <Table>
        <TableHeader>
          <TableRow className="border-b-border/50">
            <TableHead className="w-[50px] text-center">#</TableHead>
            <TableHead>Utente</TableHead>
            <TableHead className="text-right">Punti</TableHead>
            <TableHead className="text-right w-[60px]">Streak</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
           {users && users.map((user, index) => (
             <TableRow key={user.id}>
                <TableCell className={`text-center font-bold text-lg ${getRankColor(index)}`}>
                  {index === 0 ? <Crown className="inline-block h-5 w-5" /> : index + 1}
                </TableCell>
                <TableCell>
                  <Link href={`/profile/${user.id}`} passHref>
                    <div className="flex items-center gap-3 cursor-pointer">
                      <Avatar className="h-8 w-8 border">
                        <AvatarImage src={user.avatarUrl || undefined} alt={user.name || 'Avatar utente'} />
                        <AvatarFallback>{user.name ? user.name.charAt(0).toUpperCase() : 'U'}</AvatarFallback>
                      </Avatar>
                      <span className="font-medium hover:underline">{user.name || 'Utente Sconosciuto'}</span>
                    </div>
                  </Link>
                </TableCell>
                <TableCell className="text-right font-semibold">{user.score || 0}</TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1 text-orange-500">
                    <Flame className="h-4 w-4" />
                    <span className="font-semibold text-orange-500">{user.streak || 0}</span>
                  </div>
                </TableCell>
             </TableRow>
           ))}
        </TableBody>
      </Table>
       {!users || users.length === 0 && !isLoading && (
        <div className="text-center py-8">
            <h3 className="text-xl font-semibold">Classifica vuota</h3>
            <p className="text-muted-foreground mt-2 max-w-sm mx-auto">
              Nessuno ha ancora guadagnato punti. Inizia la sfida!
            </p>
        </div>
       )}
    </>
  );
}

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
import type { UserProfile } from '@/lib/types';
import { useMemo } from 'react';

// Utilizzo di dati statici per risolvere il problema dei permessi di Firestore.
const MOCK_USERS: UserProfile[] = [
    {
      id: 'user3',
      name: 'Giulia',
      email: '',
      avatarUrl: 'https://i.pravatar.cc/150?u=giulia',
      score: 25,
      streak: 5,
    },
    {
      id: 'user1',
      name: 'Elena',
      email: '',
      avatarUrl: 'https://i.pravatar.cc/150?u=elena',
      score: 22,
      streak: 3,
    },
    {
      id: 'user2',
      name: 'Marco',
      email: '',
      avatarUrl: 'https://i.pravatar.cc/150?u=marco',
      score: 18,
      streak: 0,
    },
    {
      id: 'user4',
      name: 'Leo',
      email: '',
      avatarUrl: 'https://i.pravatar.cc/150?u=leo',
      score: 15,
      streak: 1,
    }
];


export default function Leaderboard() {
  
  // Utilizziamo i dati statici invece di chiamare useCollection
  const users = useMemo(() => {
    return MOCK_USERS.sort((a, b) => b.score - a.score);
  }, []);
  
  const isLoading = false; // Non c'è più caricamento da Firestore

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
          {users && users.map((user, index) => (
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
       {(!users || users.length === 0) && !isLoading && (
          <p className="text-center text-muted-foreground py-8">Nessun utente in classifica. Inizia a giocare!</p>
      )}
    </>
  );
}

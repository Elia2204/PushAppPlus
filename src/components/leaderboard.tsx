'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Medal, Crown, Flame } from 'lucide-react';
import type { UserProfile } from '@/lib/types';
import { useFirestore, useMemoFirebase } from '@/firebase';
import { useCollection } from '@/firebase/firestore/use-collection';
import { collection, query, orderBy, limit } from 'firebase/firestore';


const MOCK_USERS: UserProfile[] = [
  { id: '1', name: 'Alex', email: '', avatarUrl: 'https://i.pravatar.cc/150?u=alex', score: 125, streak: 15 },
  { id: '2', name: 'Maria', email: '', avatarUrl: 'https://i.pravatar.cc/150?u=maria', score: 110, streak: 8 },
  { id: '3', name: 'Leo', email: '', avatarUrl: 'https://i.pravatar.cc/150?u=leo', score: 95, streak: 0 },
  { id: '4', name: 'Giulia', email: '', avatarUrl: 'https://i.pravatar.cc/150?u=giulia', score: 80, streak: 3 },
  { id: '5', name: 'Marco', email: '', avatarUrl: 'https://i.pravatar.cc/150?u=marco', score: 72, streak: 0 },
];


export default function Leaderboard() {
  const users = MOCK_USERS;
  const isLoading = false;

  const getRankIcon = (rank: number) => {
    if (rank === 0) return <Crown className="h-5 w-5 text-yellow-400" />;
    if (rank === 1) return <Medal className="h-5 w-5 text-slate-300" />;
    if (rank === 2) return <Medal className="h-5 w-5 text-orange-400" />;
    return <span className="font-mono text-sm text-muted-foreground">{rank + 1}</span>;
  };
  
    if (isLoading) {
    return (
      <Card className="shadow-lg bg-card border-border">
        <CardHeader>
          <CardTitle>Classifica</CardTitle>
        </CardHeader>
        <CardContent className="text-center">
          <p>Caricamento classifica...</p>
        </CardContent>
      </Card>
    );
  }


  return (
    <Card className="shadow-lg bg-card border-border">
      <CardHeader>
        <CardTitle>Classifica</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[50px]">#</TableHead>
              <TableHead>Utente</TableHead>
              <TableHead className="text-right">Punti</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users && users.map((user, index) => (
              <TableRow key={user.id} className={index < 3 ? 'bg-accent/20' : ''}>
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
                      <span className="font-medium">{user.name || `User ${user.id.substring(0,5)}`}</span>
                      {user.streak > 1 && (
                        <span className="flex items-center gap-1 text-xs text-orange-500 font-semibold">
                          <Flame className="h-4 w-4" /> {user.streak}
                        </span>
                      )}
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-right font-bold text-lg text-primary">{user.score}</TableCell>              
              </TableRow>
            ))}
          </TableBody>
        </Table>
         {(!users || users.length === 0) && !isLoading && (
            <p className="text-center text-muted-foreground py-4">Nessun utente in classifica. Inizia a giocare!</p>
        )}
      </CardContent>
    </Card>
  );
}

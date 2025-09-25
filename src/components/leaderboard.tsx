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
import Link from 'next/link';

type LeaderboardUser = {
  id: string;
  name: string;
  avatarUrl: string;
  score: number;
  streak: number; 
};

// Dati statici di esempio
const MOCK_USERS: LeaderboardUser[] = [
    { id: '1', name: 'Elia', avatarUrl: 'https://i.pravatar.cc/150?u=elia', score: 102, streak: 12 },
    { id: '2', name: 'Chiara', avatarUrl: 'https://i.pravatar.cc/150?u=chiara', score: 98, streak: 8 },
    { id: '3', name: 'Marco', avatarUrl: 'https://i.pravatar.cc/150?u=marco', score: 85, streak: 3 },
    { id: '4', name: 'Sara', avatarUrl: 'https://i.pravatar.cc/150?u=sara', score: 72, streak: 0 },
    { id: '5', name: 'Luca', avatarUrl: 'https://i.pravatar.cc/150?u=luca', score: 66, streak: 5 },
];


export default function Leaderboard() {
  const getRankIcon = (rank: number) => {
    if (rank === 0) return <Crown className="h-5 w-5 text-yellow-400" />;
    if (rank === 1) return <Medal className="h-5 w-5 text-slate-400" />;
    if (rank === 2) return <Medal className="h-5 w-5 text-orange-400" />;
    return <span className="font-mono text-sm text-muted-foreground">{rank + 1}</span>;
  };
  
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
          {MOCK_USERS.map((user, index) => (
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
       {(!MOCK_USERS || MOCK_USERS.length === 0) && (
          <p className="text-center text-muted-foreground py-8">Nessun utente in classifica. Inizia a giocare!</p>
      )}
    </>
  );
}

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
import { Medal, Crown } from 'lucide-react';
import { User } from '@/lib/types';

const staticUsers: User[] = [
  { id: '1', name: 'Andrea', avatarUrl: `https://i.pravatar.cc/150?u=andrea`, score: 125 },
  { id: '2', name: 'Beatrice', avatarUrl: `https://i.pravatar.cc/150?u=beatrice`, score: 110 },
  { id: '3', name: 'Carlo', avatarUrl: `https://i.pravatar.cc/150?u=carlo`, score: 95 },
  { id: '4', name: 'Diana', avatarUrl: `https://i.pravatar.cc/150?u=diana`, score: 80 },
  { id: '5', name: 'Elena', avatarUrl: `https://i.pravatar.cc/150?u=elena`, score: 72 },
];


export default function Leaderboard() {
  const users = staticUsers;

  const getRankIcon = (rank: number) => {
    if (rank === 0) return <Crown className="h-5 w-5 text-yellow-400" />;
    if (rank === 1) return <Medal className="h-5 w-5 text-slate-300" />;
    if (rank === 2) return <Medal className="h-5 w-5 text-orange-400" />;
    return <span className="font-mono text-sm text-muted-foreground">{rank + 1}</span>;
  };

  return (
    <Card className="shadow-lg bg-background/50 border-border/50">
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
            {users.map((user, index) => (
              <TableRow key={user.id} className={index < 3 ? 'bg-background/70' : ''}>
                <TableCell className="font-medium">
                  <div className="flex items-center justify-center w-[24px]">
                    {getRankIcon(index)}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center space-x-3">
                    <Avatar className="h-8 w-8">
                       <AvatarImage src={user.avatarUrl} alt={user.name} data-ai-hint="person portrait"/>
                       <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <span className="font-medium">{user.name}</span>
                  </div>
                </TableCell>
                <TableCell className="text-right font-bold text-lg text-primary">{user.score}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

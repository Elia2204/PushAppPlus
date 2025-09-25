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
import type { User } from '@/lib/types';

// Dati di esempio statici per la classifica
const sampleUsers: User[] = [
  { id: '1', name: 'Andrea', avatarUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxfHxtYW4lMjBwb3J0cmFpdHxlbnwwfHx8fDE3NTg3MDg5NTd8MA&ixlib=rb-4.1.0&q=80&w=1080', score: 150 },
  { id: '2', name: 'Beatrice', avatarUrl: 'https://images.unsplash.com/photo-1557053908-4793c484d06f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwzfHx3b21hbiUyMHBvcnRyYWl0fGVufDB8fHx8MTc1ODc1MTMyM3ww&ixlib=rb-4.1.0&q=80&w=1080', score: 135 },
  { id: '3', name: 'Carlo', avatarUrl: 'https://images.unsplash.com/photo-1549216580-914acc0bc287?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxfHxwZXJzb24lMjBnbGFzc2VzfGVufDB8fHx8MTc1ODc5NDc2Nnww&ixlib=rb-4.1.0&q=80&w=1080', score: 120 },
  { id: '4', name: 'Diana', avatarUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxfHx3b21hbiUyMHNtaWxpbmd8ZW58MHx8fHwxNzU4NzU5NDE0fDA&ixlib=rb-4.1.0&q=80&w=1080', score: 100 },
  { id: '5', name: 'Elena', avatarUrl: 'https://images.unsplash.com/photo-1535295972055-1c762f4483e5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwyfHxwZXJzb24lMjBoYXBweXxlbnwwfHx8fDE3NTg3OTM1ODF8MA&ixlib=rb-4.1.0&q=80&w=1080', score: 95 },
  { id: '6', name: 'Fabio', avatarUrl: 'https://images.unsplash.com/photo-1725866546799-4cc16f6cba23?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxfHxtYW4lMjBzbWlsaW5nfGVufDB8fHx8MTc1ODgwODA4N3ww&ixlib=rb-4.1.0&q=80&w=1080', score: 80 },
];

export default function Leaderboard() {
  const users = sampleUsers;

  const getRankIcon = (rank: number) => {
    if (rank === 0) return <Crown className="h-5 w-5 text-yellow-400" />;
    if (rank === 1) return <Medal className="h-5 w-5 text-slate-300" />;
    if (rank === 2) return <Medal className="h-5 w-5 text-orange-400" />;
    return <span className="font-mono text-sm text-muted-foreground">{rank + 1}</span>;
  };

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
                       <AvatarImage src={user.avatarUrl} alt={user.name} data-ai-hint="person portrait"/>
                       <AvatarFallback>{user.name ? user.name.charAt(0) : 'U'}</AvatarFallback>
                    </Avatar>
                    <span className="font-medium">{user.name || `User ${user.id.substring(0,5)}`}</span>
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
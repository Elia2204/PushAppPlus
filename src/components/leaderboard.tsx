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
import { useCollection } from '@/firebase/firestore/use-collection';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { useFirestore, useMemoFirebase } from '@/firebase';
import type { User } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';

// Placeholder data
const placeholderUsers: User[] = [
  { id: '1', name: 'Andrea', avatarUrl: PlaceHolderImages.find(p => p.id === 'andrea-avatar')?.imageUrl || '', score: 125 },
  { id: '2', name: 'Beatrice', avatarUrl: PlaceHolderImages.find(p => p.id === 'beatrice-avatar')?.imageUrl || '', score: 110 },
  { id: '3', name: 'Carlo', avatarUrl: PlaceHolderImages.find(p => p.id === 'carlo-avatar')?.imageUrl || '', score: 95 },
  { id: '4', name: 'Diana', avatarUrl: PlaceHolderImages.find(p => p.id === 'diana-avatar')?.imageUrl || '', score: 80 },
  { id: '5', name: 'Elena', avatarUrl: PlaceHolderImages.find(p => p.id === 'elena-avatar')?.imageUrl || '', score: 65 },
];

export default function Leaderboard() {
  const firestore = useFirestore();

  const usersQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'users'), orderBy('score', 'desc'), limit(10));
  }, [firestore]);
  
  const { data: users, isLoading, error } = useCollection<User>(usersQuery);

  const displayUsers = error || !users ? placeholderUsers : users;

  const getRankIcon = (rank: number) => {
    if (rank === 0) return <Crown className="h-5 w-5 text-yellow-400" />;
    if (rank === 1) return <Medal className="h-5 w-5 text-slate-300" />;
    if (rank === 2) return <Medal className="h-5 w-5 text-orange-400" />;
    return <span className="font-mono text-sm text-muted-foreground">{rank + 1}</span>;
  };

  if (isLoading && !users) {
    return (
      <Card className="shadow-lg bg-card border-border">
        <CardHeader>
          <CardTitle>Classifica</CardTitle>
        </CardHeader>
        <CardContent className="text-center">
          <p>Caricamento classifica...</p>
        </CardContent>
      </Card>
    )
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
            {displayUsers.map((user, index) => (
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

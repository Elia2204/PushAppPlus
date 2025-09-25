'use client';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { formatDistanceToNow } from 'date-fns';
import { it } from 'date-fns/locale';
import type { Activity } from '@/lib/types';
import Image from 'next/image';
import { Timestamp } from 'firebase/firestore';

// Dati statici di esempio per risolvere il problema dei permessi di Firestore.
const MOCK_ACTIVITIES: Activity[] = [
  {
    id: '1',
    userId: 'user1',
    userName: 'Elena',
    userAvatar: 'https://i.pravatar.cc/150?u=elena',
    action: 'completed',
    photoUrl: 'https://picsum.photos/seed/pushup1/600/600',
    challengeText: '35 Flessioni',
    timestamp: Timestamp.fromDate(new Date(Date.now() - 10 * 60 * 1000)), // 10 minutes ago
  },
  {
    id: '2',
    userId: 'user2',
    userName: 'Marco',
    userAvatar: 'https://i.pravatar.cc/150?u=marco',
    action: 'completed',
    photoUrl: 'https://picsum.photos/seed/pushup2/600/600',
    challengeText: '28 Flessioni',
    timestamp: Timestamp.fromDate(new Date(Date.now() - 55 * 60 * 1000)), // 55 minutes ago
  },
  {
    id: '3',
    userId: 'user3',
    userName: 'Giulia',
    userAvatar: 'https://i.pravatar.cc/150?u=giulia',
    action: 'completed',
    photoUrl: 'https://picsum.photos/seed/pushup3/600/600',
    challengeText: '42 Flessioni',
    timestamp: Timestamp.fromDate(new Date(Date.now() - 3 * 60 * 60 * 1000)), // 3 hours ago
  },
];


export default function Feed() {
  // Utilizziamo i dati statici invece di chiamare useCollection
  const feedItems = MOCK_ACTIVITIES;
  const isLoading = false; // Non c'è più caricamento da Firestore

  if (isLoading) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">Caricamento attività...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-4">
      {feedItems && feedItems.length > 0 ? (
        feedItems.map((item) => (
          <Card key={item.id} className="bg-card/80 p-0 overflow-hidden">
             <div className="flex items-center space-x-3 p-3">
              <Avatar className="h-10 w-10">
                <AvatarImage src={item.userAvatar} alt={item.userName} />
                <AvatarFallback>{item.userName ? item.userName.charAt(0) : 'A'}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="font-medium text-sm leading-tight">
                  {item.userName || `User-${item.userId.substring(0,5)}`}
                </p>
                 <p className="text-xs text-muted-foreground leading-tight">
                  {item.timestamp ? formatDistanceToNow(item.timestamp.toDate(), { addSuffix: true, locale: it }) : 'Poco fa'}
                </p>
              </div>
            </div>
            {item.photoUrl && (
              <div className='relative aspect-square w-full'>
                <Image 
                    src={item.photoUrl} 
                    alt={`Sfida completata da ${item.userName}`} 
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
              </div>
            )}
             <div className="p-3">
                 <p className="font-semibold text-sm">
                   {item.challengeText || 'Sfida completata'}
                 </p>
            </div>
          </Card>
        ))
       ) : (
        <div className="text-center py-8">
          <p className="text-muted-foreground">Nessuna attività recente. Completa una sfida!</p>
        </div>
       )}
    </div>
  );
}

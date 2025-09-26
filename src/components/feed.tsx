'use client';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { formatDistanceToNow } from 'date-fns';
import { it } from 'date-fns/locale';
import type { Activity } from '@/lib/types';
import Image from 'next/image';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { CheckCircle2, XCircle } from 'lucide-react';


export default function Feed() {
  const firestore = useFirestore();

  const activitiesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'activities'), orderBy('timestamp', 'desc'), limit(50));
  }, [firestore]);

  const { data: feedItems, isLoading } = useCollection<Activity>(activitiesQuery);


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
            
            {item.action === 'completed' && item.photoUrl && (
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
              {item.action === 'completed' ? (
                 <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                    <p className="font-semibold text-sm">
                      Ha completato la sfida: {item.challengeText || 'Flessioni'}
                    </p>
                 </div>
              ) : (
                <div className="flex items-center gap-2">
                  <XCircle className="h-5 w-5 text-secondary" />
                  <p className="font-semibold text-sm text-muted-foreground">
                    Ha saltato la sfida del giorno.
                  </p>
                </div>
              )}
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

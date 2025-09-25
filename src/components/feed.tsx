'use client';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { formatDistanceToNow } from 'date-fns';
import { it } from 'date-fns/locale';
import type { Activity } from '@/lib/types';
import { useCollection } from '@/firebase/firestore/use-collection';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { useFirestore, useMemoFirebase } from '@/firebase';
import Image from 'next/image';

export default function Feed() {
  const firestore = useFirestore();
  
  const activitiesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    // Query for completed activities that have a photo
    return query(collection(firestore, 'activities'), orderBy('timestamp', 'desc'), limit(20));
  }, [firestore]);

  const { data: feedItems, isLoading } = useCollection<Activity>(activitiesQuery);
  
  const completedItems = feedItems?.filter(item => item.action === 'completed' && item.photoUrl);

  if (isLoading) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">Caricamento attività...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-4">
      {completedItems && completedItems.length > 0 ? (
        completedItems.map((item) => (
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

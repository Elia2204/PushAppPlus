'use client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { CheckCircle2, XCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { it } from 'date-fns/locale';
import type { Activity } from '@/lib/types';
import { useCollection } from '@/firebase/firestore/use-collection';
import { collection, query, orderBy, limit, Timestamp } from 'firebase/firestore';
import { useFirestore, useMemoFirebase } from '@/firebase';

export default function Feed() {
  const firestore = useFirestore();
  
  const activitiesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'activities'), orderBy('timestamp', 'desc'), limit(20));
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
    <div className="space-y-2 pb-4">
      {feedItems && feedItems.length > 0 ? (
        feedItems.map((item) => (
          <Card key={item.id} className="bg-card/80 p-3">
             <div className="flex items-center space-x-4">
              <Avatar className="h-10 w-10">
                <AvatarImage src={item.userAvatar} alt={item.userName} />
                <AvatarFallback>{item.userName ? item.userName.charAt(0) : 'A'}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="font-medium text-sm">
                  {item.userName || `User-${item.userId.substring(0,5)}`}{' '}
                  <span className="font-normal text-muted-foreground">
                    {item.action === 'completed' ? 'ha completato la sfida.' : 'non ha completato la sfida.'}
                  </span>
                </p>
              </div>
               <p className="text-xs text-muted-foreground">
                  {item.timestamp ? formatDistanceToNow(item.timestamp.toDate(), { addSuffix: true, locale: it }) : 'Poco fa'}
                </p>
            </div>
          </Card>
        ))
       ) : (
        <div className="text-center py-8">
          <p className="text-muted-foreground">Nessuna attività recente. Inizia una sfida!</p>
        </div>
       )}
    </div>
  );
}

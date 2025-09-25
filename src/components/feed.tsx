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
      <Card className="shadow-lg bg-card border-border">
        <CardHeader>
          <CardTitle>Feed Amici</CardTitle>
        </CardHeader>
        <CardContent className="text-center">
          <p>Caricamento attività...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-lg bg-card border-border">
      <CardHeader>
        <CardTitle>Feed Amici</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-4">
          {feedItems && feedItems.length > 0 ? (
            feedItems.map((item) => (
              <li key={item.id} className="flex items-center space-x-4 p-3 bg-card/80 rounded-lg">
                <Avatar>
                  <AvatarImage src={item.userAvatar} alt={item.userName} data-ai-hint="person portrait"/>
                  <AvatarFallback>{item.userName ? item.userName.charAt(0) : 'A'}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="font-medium">
                    {item.userName || `User-${item.userId.substring(0,5)}`}{' '}
                    <span className="font-normal text-muted-foreground">
                      {item.action === 'completed' ? 'ha completato.' : 'non ha completato.'}
                    </span>
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {item.timestamp ? formatDistanceToNow(item.timestamp.toDate(), { addSuffix: true, locale: it }) : 'Poco fa'}
                  </p>
                </div>
                {item.action === 'completed' ? (
                  <CheckCircle2 className="h-6 w-6 text-green-500" />
                ) : (
                  <XCircle className="h-6 w-6 text-destructive" />
                )}
              </li>
            ))
           ) : (
            <p className="text-muted-foreground text-center">Nessuna attività recente. Inizia una sfida!</p>
           )}
        </ul>
      </CardContent>
    </Card>
  );
}

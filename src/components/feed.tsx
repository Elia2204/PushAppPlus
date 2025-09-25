'use client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { CheckCircle2, XCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { it } from 'date-fns/locale';
import { useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { Activity } from '@/lib/types';

export default function Feed() {
  const firestore = useFirestore();
  const q = useMemoFirebase(() => query(collection(firestore, 'activities'), orderBy('timestamp', 'desc'), limit(10)), [firestore]);
  const { data: feedItems, isLoading } = useCollection<Activity>(q);

  if (isLoading) {
    return (
      <Card className="shadow-lg bg-secondary/30 border-secondary">
        <CardHeader>
          <CardTitle>Feed Amici</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Caricamento...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-lg bg-secondary/30 border-secondary">
      <CardHeader>
        <CardTitle>Feed Amici</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-4">
          {feedItems && feedItems.map((item) => (
            <li key={item.id} className="flex items-center space-x-4 p-3 bg-background/40 rounded-lg">
              <Avatar>
                <AvatarImage src={item.userAvatar} alt={item.userName} data-ai-hint="person portrait"/>
                <AvatarFallback>{item.userName.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="font-medium">
                  {item.userName}{' '}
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
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

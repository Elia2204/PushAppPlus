'use client';

import { useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit, Timestamp } from 'firebase/firestore';
import type { Activity } from '@/lib/types';
import { useFirestore } from '@/firebase';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { formatDistanceToNow } from 'date-fns';
import { it } from 'date-fns/locale';
import Image from 'next/image';
import { MessageCircle, ThumbsUp, Heart } from 'lucide-react';
import Link from 'next/link';

function ActivityCard({ activity }: { activity: Activity }) {
  const timeAgo = activity.createdAt
    ? formatDistanceToNow(new Date(activity.createdAt), { addSuffix: true, locale: it })
    : 'Poco fa';

  return (
    <Card className="w-full mb-4 shadow-md">
      <CardHeader className="flex flex-row items-center gap-3 p-4">
        <Link href={`/profile/${activity.userId}`} passHref>
          <Avatar className="h-10 w-10 border">
            <AvatarImage src={activity.userAvatar} alt={activity.userName} />
            <AvatarFallback>{activity.userName.charAt(0)}</AvatarFallback>
          </Avatar>
        </Link>
        <div className="flex flex-col">
          <Link href={`/profile/${activity.userId}`} passHref>
            <span className="font-semibold text-foreground hover:underline">{activity.userName}</span>
          </Link>
          <span className="text-xs text-muted-foreground">{timeAgo}</span>
        </div>
      </CardHeader>
      
      {activity.action === 'completed' && activity.photoUrl && (
         <CardContent className="p-0">
          <div className="relative w-full aspect-square bg-muted">
            <Image
              src={activity.photoUrl}
              alt={`Foto della sfida di ${activity.userName}`}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 500px"
            />
          </div>
        </CardContent>
      )}

      <CardFooter className="flex flex-col items-start p-4">
        <p className="text-sm text-foreground mb-4">
          <Link href={`/profile/${activity.userId}`} passHref>
             <span className="font-semibold hover:underline">{activity.userName}</span>
          </Link>
          {' '}
          {activity.action === 'completed' ? 'ha completato la sfida:' : 'ha saltato la sfida di oggi.'}
          {' '}
          {activity.action === 'completed' && <span className="font-medium text-primary">{activity.challengeText}</span>}
        </p>
        <div className="flex items-center gap-4 text-muted-foreground">
          <button className="flex items-center gap-1.5 hover:text-primary transition-colors">
            <Heart className="h-5 w-5" />
            <span className="text-sm font-medium">Mi piace</span>
          </button>
           <button className="flex items-center gap-1.5 hover:text-primary transition-colors">
            <MessageCircle className="h-5 w-5" />
             <span className="text-sm font-medium">Commenta</span>
          </button>
        </div>
      </CardFooter>
    </Card>
  );
}


export default function Feed() {
  const firestore = useFirestore();

  const activitiesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(
      collection(firestore, 'activities'),
      orderBy('createdAt', 'desc'),
      limit(20) // Limit to the last 20 activities
    );
  }, [firestore]);

  const { data: activities, isLoading, error } = useCollection<Activity>(activitiesQuery);

  if (isLoading) {
    return <div className="text-center py-8 text-muted-foreground">Caricamento del feed...</div>;
  }
  
  if (error) {
     // This error is already being thrown to the error boundary by useCollection.
     // We can just return null here, or a fallback UI if we want to be extra safe.
    return null;
  }

  if (!activities || activities.length === 0) {
    return (
      <div className="text-center py-8">
        <h3 className="text-xl font-semibold">Il feed è vuoto</h3>
        <p className="text-muted-foreground mt-2">
          Sii il primo a completare una sfida!
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto py-2">
      {activities.map(activity => (
        <ActivityCard key={activity.id} activity={activity} />
      ))}
    </div>
  );
}

'use client';

import { useState, useMemo } from 'react';
import { useFirestoreQuery, useMemoFirebase, useFirestore } from '@/firebase';
import type { Activity } from '@/lib/types';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { formatDistanceToNow } from 'date-fns';
import { it } from 'date-fns/locale';
import Image from 'next/image';
import { MessageCircle, Heart } from 'lucide-react';
import Link from 'next/link';
import { collection, query, orderBy, limit, doc, deleteDoc, setDoc } from 'firebase/firestore';
import { Skeleton } from './ui/skeleton';
import { cn } from '@/lib/utils';
import { useUser } from '@/firebase/auth/use-user';
import { CommentSheet } from '@/components/comment-sheet';

function ActivityCardSkeleton() {
  return (
    <Card className="w-full mb-4 shadow-md">
      <CardHeader className="flex flex-row items-center gap-3 p-4">
        <Skeleton className="h-10 w-10 rounded-full" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-3 w-16" />
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <Skeleton className="w-full aspect-square" />
      </CardContent>
      <CardFooter className="flex flex-col items-start p-4 gap-2">
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-4 w-3/5" />
      </CardFooter>
    </Card>
  );
}


function ActivityCard({ activity, onCommentClick, hasLiked }: { activity: Activity, onCommentClick: (activityId: string) => void, hasLiked: boolean }) {
  const { user } = useUser();
  const db = useFirestore();
  
  const timeAgo = activity.createdAt
    ? formatDistanceToNow(activity.createdAt.toDate(), { addSuffix: true, locale: it })
    : 'Poco fa';
  
  const userName = activity.userName || 'Utente';
  const userAvatar = activity.userAvatar;

  const handleLike = async () => {
    if (!user || !db) return;

    const likeRef = doc(db, `activities/${activity.id}/likes/${user.uid}`);
    
    try {
      if (hasLiked) {
        await deleteDoc(likeRef);
      } else {
        await setDoc(likeRef, {
          userId: user.uid,
          createdAt: new Date(),
        });
      }
    } catch(error) {
       console.error("Error toggling like:", error);
    }
  };


  return (
    <Card className="w-full mb-4 shadow-md animate-scale-in">
      <CardHeader className="flex flex-row items-center gap-3 p-4">
        <Link href={`/profile/${activity.userId}`} passHref>
          <Avatar className="h-10 w-10 border">
            <AvatarImage src={userAvatar || undefined} alt={userName} />
            <AvatarFallback>{userName ? userName.charAt(0).toUpperCase() : 'U'}</AvatarFallback>
          </Avatar>
        </Link>
        <div className="flex flex-col">
          <Link href={`/profile/${activity.userId}`} passHref>
            <span className="font-semibold text-foreground hover:underline">{userName}</span>
          </Link>
          <span className="text-xs text-muted-foreground">{timeAgo}</span>
        </div>
      </CardHeader>
      
      {activity.action === 'completed' && activity.photoUrl && (
         <CardContent className="p-0">
          <div className="relative w-full aspect-square bg-muted">
            <Image
              src={activity.photoUrl}
              alt={`Foto della sfida di ${userName}`}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 500px"
            />
          </div>
        </CardContent>
      )}

      <CardFooter className="flex flex-col items-start p-4">
        <div className="flex items-center gap-4 text-muted-foreground w-full">
          <button className="flex items-center gap-1.5 hover:text-primary transition-colors" onClick={handleLike}>
            <Heart className={cn("h-5 w-5", hasLiked && 'fill-red-500 text-red-500')} />
            <span className="text-sm font-medium">Mi piace</span>
          </button>
           <button className="flex items-center gap-1.5 hover:text-primary transition-colors" onClick={() => onCommentClick(activity.id)}>
            <MessageCircle className="h-5 w-5" />
             <span className="text-sm font-medium">Commenta</span>
          </button>
        </div>

        {activity.likesCount && activity.likesCount > 0 && (
          <p className="text-xs font-semibold text-muted-foreground mt-3">
            Piace a {activity.likesCount} {activity.likesCount === 1 ? 'persona' : 'persone'}
          </p>
        )}

        <p className="text-sm text-foreground mt-2">
          <Link href={`/profile/${activity.userId}`} passHref>
             <span className="font-semibold hover:underline">{userName}</span>
          </Link>
          {' '}
          {activity.action === 'completed' ? 'ha completato la sfida:' : 'ha saltato la sfida di oggi.'}
          {' '}
          {activity.action === 'completed' && <span className="font-medium text-primary">{activity.challengeText}</span>}
        </p>
         {activity.commentsCount && activity.commentsCount > 0 && (
          <button className="text-sm text-muted-foreground mt-2 hover:text-foreground" onClick={() => onCommentClick(activity.id)}>
            Mostra tutti i {activity.commentsCount} commenti
          </button>
        )}
      </CardFooter>
    </Card>
  );
}

export default function Feed() {
  const db = useFirestore();
  const { user } = useUser();
  const [isCommentSheetOpen, setCommentSheetOpen] = useState(false);
  const [selectedActivityId, setSelectedActivityId] = useState<string | null>(null);

  const activitiesQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(
      collection(db, 'activities'),
      orderBy('createdAt', 'desc'),
      limit(20) 
    );
  }, [db]);
  
  const likesQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, `users/${user.uid}/likedActivities`));
  }, [db, user]);

  const { data: activities, isLoading, error } = useFirestoreQuery<Activity>(activitiesQuery);
  const { data: likedActivities } = useFirestoreQuery(likesQuery);

  const likedActivitiesSet = useMemo(() => new Set(likedActivities?.map(l => l.id)), [likedActivities]);

  const handleCommentClick = (activityId: string) => {
    setSelectedActivityId(activityId);
    setCommentSheetOpen(true);
  };


  if (isLoading) {
    return (
      <div className="max-w-xl mx-auto py-2">
        <ActivityCardSkeleton />
        <ActivityCardSkeleton />
        <ActivityCardSkeleton />
      </div>
    );
  }
  
  if (error) {
     return <div className="text-center py-8 text-destructive">Errore nel caricamento del feed.</div>;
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
        <ActivityCard 
            key={activity.id} 
            activity={activity} 
            onCommentClick={handleCommentClick} 
            hasLiked={likedActivitiesSet.has(activity.id)}
        />
      ))}
      {selectedActivityId && (
        <CommentSheet 
          open={isCommentSheetOpen}
          onOpenChange={setCommentSheetOpen}
          activityId={selectedActivityId}
        />
      )}
    </div>
  );
}

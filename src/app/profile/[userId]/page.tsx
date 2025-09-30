'use client';

import React from 'react';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase/auth/use-user';
import type { UserProfile, Activity } from '@/lib/types';
import Link from 'next/link';
import { ArrowLeft, Flame } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Image from 'next/image';
import { useDatabase, useRtdbValue, useRtdbList, useMemoFirebase } from '@/firebase';
import { ref, query, orderByChild, equalTo } from 'firebase/database';


function UserActivityFeed({ userId }: { userId: string }) {
    const db = useDatabase();

    const activitiesQuery = useMemoFirebase(() => {
        if (!db) return null;
        // Correct query for RTDB: order by the child key 'userId' and filter for the specific userId.
        return query(
            ref(db, 'activities'),
            orderByChild('userId'),
            equalTo(userId)
        );
    }, [db, userId]);
    
    const { data: activities, isLoading } = useRtdbList<Activity>(activitiesQuery);
    
    if (isLoading) {
        return <p className="text-center text-muted-foreground mt-4">Caricamento attività...</p>;
    }
    
    if (!activities || activities.length === 0) {
      return <p className="text-center text-muted-foreground mt-4">Nessuna attività da mostrare.</p>;
    }

    // Reverse the array to show the latest activities first
    const sortedActivities = [...activities].reverse();

    return (
        <div className="grid grid-cols-3 gap-1">
            {sortedActivities.filter(a => a.photoUrl).map(activity => (
                <div key={activity.id} className="relative aspect-square">
                    <Image 
                        src={activity.photoUrl!} 
                        alt="Foto attività" 
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 33vw, 150px"
                    />
                </div>
            ))}
        </div>
    );
}

export default function UserProfilePage({ params: { userId } }: { params: { userId: string } }) {
  const { user: currentUser, loading: isUserLoading } = useUser();
  const router = useRouter();
  const db = useDatabase();

  useEffect(() => {
    // If the current user is viewing their own profile via a public link, redirect them to /profile
    if (!isUserLoading && currentUser && currentUser.uid === userId) {
      router.replace('/profile');
    }
  }, [currentUser, userId, router, isUserLoading]);

  const userDocRef = useMemoFirebase(() => {
    if (!db || !userId) return null;
    return ref(db, `users/${userId}`);
  }, [db, userId]);

  const { data: userProfile, isLoading: isProfileLoading } = useRtdbValue<UserProfile>(userDocRef);
  
  const isLoading = isUserLoading || isProfileLoading;
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <p className="text-foreground">Caricamento profilo...</p>
      </div>
    );
  }
  
  // This case handles a logged-in user viewing their own public profile page before the redirect kicks in.
  // We show a redirecting message to avoid flashing the public profile content.
  if (currentUser && currentUser.uid === userId) {
    return (
        <div className="flex items-center justify-center min-h-screen bg-background">
            <p className="text-foreground">Reindirizzamento...</p>
        </div>
    );
  }

  if (!userProfile) {
    return (
        <div className="min-h-screen bg-background text-foreground">
            <header className="fixed top-0 left-0 right-0 z-10 flex justify-between items-center h-16 px-4 bg-background/80 backdrop-blur-sm border-b border-border">
                <Link href="/" className="absolute left-4">
                    <ArrowLeft className="h-6 w-6" />
                </Link>
                <h1 className="text-xl font-bold text-center w-full">Profilo Utente</h1>
            </header>
             <div className="flex items-center justify-center min-h-screen">
                <p className="text-muted-foreground">Utente non trovato.</p>
            </div>
        </div>
    )
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
       <header className="fixed top-0 left-0 right-0 z-10 flex justify-between items-center h-16 px-4 bg-background/80 backdrop-blur-sm border-b border-border">
          <Link href="/" className="absolute left-4">
            <ArrowLeft className="h-6 w-6" />
          </Link>
          <h1 className="text-xl font-bold text-center w-full">Profilo di {userProfile.name}</h1>
      </header>

       <div className="w-full max-w-md mx-auto pt-20 p-4">
        <div className="flex flex-col items-center mb-8">
            <Avatar className="h-24 w-24 border-2 border-border mb-4">
                <AvatarImage src={userProfile?.avatarUrl} alt={userProfile?.name} />
                <AvatarFallback>{userProfile?.name?.charAt(0) || 'U'}</AvatarFallback>
            </Avatar>

            <h2 className="text-center text-3xl font-bold">{userProfile?.name}</h2>
            <div className="flex items-center gap-6 text-muted-foreground mt-4">
                <div className="flex flex-col items-center gap-1">
                    <span className="font-bold text-lg text-foreground">{userProfile?.score || 0}</span>
                    <span className="text-xs">Punti</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                    <div className="flex items-center justify-end gap-1 text-orange-500">
                        <Flame className="h-5 w-5" />
                        <span className="font-bold text-lg text-foreground">{userProfile?.streak || 0}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">Streak</span>
                </div>
            </div>
        </div>
        
        <div>
            <h3 className="text-lg font-semibold mb-4 px-1">Attività</h3>
            <UserActivityFeed userId={userId} />
        </div>
      </div>
    </div>
  );
}

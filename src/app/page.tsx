'use client';

import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase/auth/use-user';
import { useEffect } from "react";
import { getAuth, signOut } from "firebase/auth";
import { Button } from '@/components/ui/button';
import { LogOut, User as UserIcon } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { useFirestore, useMemoFirebase, useFirestoreDocument } from '@/firebase';
import { doc } from 'firebase/firestore';
import type { UserProfile } from '@/lib/types';
import ActivitySelector from '@/components/activity-selector';
import ChallengeView from '@/components/challenge-view';
import { isSameDay } from 'date-fns';

export default function Home() {
  const { user, loading: isUserLoading } = useUser();
  const router = useRouter();
  const auth = getAuth();
  const { toast } = useToast();
  const db = useFirestore();

  const userDocRef = useMemoFirebase(() => {
    if (!db || !user?.uid) return null;
    return doc(db, `users/${user.uid}`);
  }, [db, user?.uid]);
  
  const { data: userData, isLoading: isProfileLoading } = useFirestoreDocument<UserProfile>(userDocRef);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
       toast({
        variant: "destructive",
        title: 'Errore',
        description: 'Impossibile disconnettersi.',
      });
    }
  };

  const isLoading = isUserLoading || isProfileLoading;
  
  const hasRespondedToday = userData?.lastResponseTimestamp 
    ? isSameDay(new Date(userData.lastResponseTimestamp), new Date()) 
    : false;

  if (isLoading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <p className="text-foreground">Caricamento in corso...</p>
      </div>
    );
  }
  
  // After loading, if we still don't have user data or an activity, show the selector.
  // This handles brand new users.
  if (!userData || !userData.activity) {
    return <ActivitySelector user={user} />;
  }

  // If user data exists and they have an activity, show the main dashboard.
  if (userData && userData.activity) {
     return <ChallengeView user={user} userData={userData} hasRespondedToday={hasRespondedToday} />;
  }


  // Fallback content, though one of the above conditions should always be met for a logged-in user.
  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <h1 className="text-xl font-bold text-center w-full">
          Caricamento Dashboard...
      </h1>
    </div>
  );
}

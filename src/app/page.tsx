'use client';

import { useRouter } from 'next/navigation';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Leaderboard from "@/components/leaderboard";
import { useUser } from "@/firebase/auth/use-user";
import { useEffect } from "react";
import { getAuth, signOut } from "firebase/auth";
import { Button } from '@/components/ui/button';
import { LogOut, User as UserIcon } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import Feed from '@/components/feed';
import { useDatabase, useMemoFirebase, useRtdbValue } from '@/firebase';
import { ref } from 'firebase/database';
import type { UserProfile } from '@/lib/types';
import MotivationalTicker from '@/components/motivational-ticker';
import ActivitySelector from '@/components/activity-selector';
import ChallengeView from '@/components/challenge-view';
import { areSameDay } from 'date-fns';

export default function Home() {
  const { user, loading: isUserLoading } = useUser();
  const router = useRouter();
  const auth = getAuth();
  const { toast } = useToast();
  const db = useDatabase();

  const userDocRef = useMemoFirebase(() => {
    if (!db || !user?.uid) return null;
    return ref(db, `users/${user.uid}`);
  }, [db, user?.uid]);
  
  const { data: userData, isLoading: isProfileLoading } = useRtdbValue<UserProfile>(userDocRef);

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
    ? areSameDay(new Date(userData.lastResponseTimestamp), new Date()) 
    : false;

  if (isLoading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <p className="text-foreground">Caricamento in corso...</p>
      </div>
    );
  }

  // If user data is loaded and they haven't selected an activity, show the selector
  if (userData && !userData.activity) {
    return <ActivitySelector user={user} userDocRef={userDocRef} />;
  }

  // If user has selected an activity, show the main dashboard
  if (userData && userData.activity) {
     return <ChallengeView user={user} userData={userData} hasRespondedToday={hasRespondedToday} />;
  }


  // Fallback content, though one of the above conditions should always be met for a logged-in user.
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground pb-10">
      <header className="fixed top-0 left-0 right-0 z-10 flex justify-between items-center h-16 px-4 bg-background/80 backdrop-blur-sm border-b border-border">
         <div className="absolute left-4 flex items-center space-x-1">
        </div>
        <h1 className="text-xl font-bold text-center w-full">
          Dashboard
        </h1>
        <div className="absolute right-4 flex items-center space-x-1">
          <Link href="/profile" passHref>
            <Button variant="ghost" size="icon">
              <UserIcon className="h-5 w-5" />
            </Button>
          </Link>
          <Button variant="ghost" size="icon" onClick={handleLogout}>
            <LogOut className="h-5 w-5" />
          </Button>
        </div>
      </header>

      <main className="flex-1 w-full pt-16">
        <div className="w-full">
          <Tabs defaultValue="leaderboard" className="w-full mt-4">
            <div className="px-4">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="feed">Feed</TabsTrigger>
                <TabsTrigger value="leaderboard">Classifica</TabsTrigger>
              </TabsList>
            </div>
            <TabsContent value="leaderboard" className="px-4">
              <Leaderboard />
            </TabsContent>
            <TabsContent value="feed" className="px-4">
              <Feed />
            </TabsContent>
          </Tabs>
        </div>
      </main>
      
      <MotivationalTicker />
    </div>
  );
}

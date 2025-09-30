'use client';

import { useRouter } from 'next/navigation';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ResponseView from "@/components/response-view";
import Leaderboard from "@/components/leaderboard";
import { useUser } from "@/firebase/auth/use-user";
import { useEffect, useState, useMemo } from "react";
import { getAuth, signOut } from "firebase/auth";
import { Button } from '@/components/ui/button';
import { LogOut, User as UserIcon, ScrollText, Beaker } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import Feed from '@/components/feed';
import { useDatabase, runTransaction, set, useMemoFirebase, useRtdbValue } from '@/firebase';
import { ref, serverTimestamp, push } from 'firebase/database';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import type { UserProfile } from '@/lib/types';
import { isToday, isYesterday } from 'date-fns';
import MotivationalTicker from '@/components/motivational-ticker';

export default function Home() {
  const { user, loading: isUserLoading } = useUser();
  const router = useRouter();
  const auth = getAuth();
  const { toast } = useToast();
  const db = useDatabase();
  const [isUploading, setIsUploading] = useState(false);


  const userDocRef = useMemoFirebase(() => {
    if (!db || !user?.uid) return null;
    return ref(db, `users/${user.uid}`);
  }, [db, user?.uid]);
  
  const { data: userData } = useRtdbValue<UserProfile>(userDocRef);

  const hasRespondedToday = useMemo(() => {
    if (!userData?.lastResponseTimestamp) return false;
    const lastResponseDate = new Date(userData.lastResponseTimestamp);
    return isToday(lastResponseDate);
  }, [userData]);


  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      // No need for a toast, the redirect is enough feedback
    } catch (error) {
       toast({
        variant: "destructive",
        title: 'Errore',
        description: 'Impossibile disconnettersi.',
      });
    }
  };

  const handleTestSubmit = async () => {
    if (!userDocRef || !userData || !db) return;

    setIsUploading(true);
    toast({
        title: 'Invio test in corso...',
        description: 'Creazione di un\'attività di test nel feed.',
    });

    try {
        const photoUrl = PlaceHolderImages[0]?.imageUrl || 'https://placehold.co/600x800';

        const transactionResult = runTransaction(userDocRef, (currentData: UserProfile | null) => {
            if (currentData === null) return currentData;
            const lastResponseDate = currentData.lastResponseTimestamp ? new Date(currentData.lastResponseTimestamp) : null;
            let newStreak = currentData.streak || 0;
            if (lastResponseDate && isYesterday(lastResponseDate)) {
                newStreak = newStreak + 1;
            } else if (!lastResponseDate || !isToday(lastResponseDate)) {
                newStreak = 1;
            }
            return {
                ...currentData,
                lastResponseTimestamp: serverTimestamp(),
                score: (currentData.score || 0) + 1,
                streak: newStreak,
            };
        });

        const activityCollectionRef = ref(db, 'activities');
        const newActivityRef = push(activityCollectionRef);
        
        const newActivityData = {
            id: newActivityRef.key,
            userId: user.uid,
            userName: userData.name,
            userAvatar: userData.avatarUrl,
            action: 'completed' as const,
            photoUrl: photoUrl,
            challengeText: `Test Flessioni`,
            createdAt: serverTimestamp(),
        };

        const updatePromise = set(newActivityRef, newActivityData);

        await Promise.all([transactionResult, updatePromise]);
        
        toast({
            title: 'Test completato!',
            description: 'L\'attività di test è stata aggiunta al feed.',
            duration: 3000,
        });

    } catch (error) {
        console.error("Test submit error:", error);
        toast({
            variant: 'destructive',
            title: 'Errore nel test',
            description: 'Non è stato possibile creare l\'attività di test.',
        });
    } finally {
        setIsUploading(false);
    }
  };

  if (isUserLoading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <p className="text-foreground">Caricamento in corso...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground pb-10">
      <header className="fixed top-0 left-0 right-0 z-10 flex justify-between items-center h-16 px-4 bg-background/80 backdrop-blur-sm border-b border-border">
         <div className="absolute left-4 flex items-center space-x-1">
           <ScrollText className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-bold text-center w-full">
          PushApp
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
          {user && <ResponseView user={user} />}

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
      {!hasRespondedToday && (
        <footer className="p-4 text-center text-xs text-muted-foreground border-t border-border mt-auto">
             <Button
                variant="link"
                className="text-muted-foreground"
                onClick={handleTestSubmit}
                disabled={isUploading}
            >
                <Beaker className="mr-2 h-4 w-4" />
                Test: Completa Sfida con Foto Placeholder
            </Button>
          <p className="mt-1">© {new Date().getFullYear()} PushApp. All rights reserved.</p>
        </footer>
      )}
       <MotivationalTicker />
    </div>
  );
}

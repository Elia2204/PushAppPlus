'use client';

import { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Check, X, Dumbbell } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useFirestore, useDoc, addDocumentNonBlocking, updateDocumentNonBlocking, useMemoFirebase } from '@/firebase';
import { doc, serverTimestamp, increment, collection, Timestamp } from 'firebase/firestore';
import type { User as FirebaseUser } from 'firebase/auth';
import type { UserProfile } from '@/lib/types';
import { isToday, isYesterday } from 'date-fns';


type ResponseButtonsProps = {
    user: FirebaseUser;
};

export default function ResponseButtons({ user }: ResponseButtonsProps) {
  const [pushupCount, setPushupCount] = useState(0);
  const { toast } = useToast();
  const firestore = useFirestore();

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user?.uid]);
  
  const { data: userData } = useDoc<UserProfile>(userDocRef);
  
  const hasRespondedToday = useMemo(() => {
    if (!userData?.lastResponseTimestamp) return false;
    // Ensure we are comparing with a proper Date object
    const lastResponseDate = userData.lastResponseTimestamp instanceof Timestamp
      ? userData.lastResponseTimestamp.toDate()
      : new Date(userData.lastResponseTimestamp);
    return isToday(lastResponseDate);
  }, [userData]);


  useEffect(() => {
    // This should only run on the client, after hydration
    setPushupCount(Math.floor(Math.random() * 41) + 10);
  }, []);

  const handleResponse = (response: 'completed' | 'skipped') => {
    if (!userDocRef || !userData || !firestore) return;

    const activitiesCollection = collection(firestore, 'activities');
    
    const activityData = {
        userId: user.uid,
        userName: userData.name || `User-${user.uid.substring(0,5)}`,
        userAvatar: userData.avatarUrl || `https://i.pravatar.cc/150?u=${user.uid}`,
        action: response,
        timestamp: serverTimestamp(),
    };

    addDocumentNonBlocking(activitiesCollection, activityData);
    
    const userUpdateData: Partial<UserProfile> & {lastResponseTimestamp: any} = {
        lastResponseTimestamp: serverTimestamp()
    };
    
    // Streak logic
    const lastResponseDate = userData.lastResponseTimestamp?.toDate();
    const currentStreak = userData.streak || 0;

    if (response === 'completed') {
        userUpdateData.score = increment(1);
        // If they last responded yesterday, increment streak.
        // Otherwise, if they haven't responded today, start a new streak.
        if (lastResponseDate && isYesterday(lastResponseDate)) {
            userUpdateData.streak = increment(1);
        } else if (!lastResponseDate || !isToday(lastResponseDate)) {
            userUpdateData.streak = 1;
        }
    } else { // response === 'skipped'
        // Reset streak if they skip
        userUpdateData.streak = 0;
    }
    
    updateDocumentNonBlocking(userDocRef, userUpdateData);

    toast({
      title: 'Risposta salvata!',
      description: `La tua attività è stata registrata. Ottimo lavoro!`,
      duration: 3000,
    });
  };

  return (
    <Card className="overflow-hidden shadow-lg bg-secondary/30 border-secondary">
      <CardHeader>
        <CardTitle className="text-center text-2xl md:text-3xl font-semibold">
          La sfida di oggi
        </CardTitle>
      </CardHeader>
      <CardContent>
        {!hasRespondedToday ? (
          <div className="text-center">
            <div className="mb-8">
              <Dumbbell className="h-16 w-16 mx-auto text-primary mb-4" />
              <p className="text-lg md:text-xl text-muted-foreground">Oggi devi fare:</p>
              <p className="text-6xl md:text-7xl font-bold text-primary animate-scale-in">
                {pushupCount}
              </p>
              <p className="text-lg md:text-2xl font-headline uppercase text-muted-foreground">Flessioni</p>
            </div>
            <p className="mb-6 font-semibold text-lg">Hai completato la sfida?</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Button
                className="h-16 md:h-20 text-base md:text-xl font-bold transition-transform duration-200 hover:scale-105"
                onClick={() => handleResponse('completed')}
              >
                <Check className="mr-3 h-7 w-7" />
                SÌ, FATTO!
              </Button>
              <Button
                variant="destructive"
                className="h-16 md:h-20 text-base md:text-xl font-bold transition-transform duration-200 hover:scale-105"
                onClick={() => handleResponse('skipped')}
              >
                <X className="mr-3 h-7 w-7" />
                NO, PASSO
              </Button>
            </div>
          </div>
        ) : (
          <div className="text-center py-10 animate-scale-in">
            <h3 className="text-2xl font-bold text-primary">Ben fatto!</h3>
            <p className="text-muted-foreground mt-2">
              La tua risposta è stata registrata. Ci vediamo alla prossima sfida!
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

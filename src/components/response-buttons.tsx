'use client';

import { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Check, X } from 'lucide-react';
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
    const lastResponseDate = userData.lastResponseTimestamp instanceof Timestamp
      ? userData.lastResponseTimestamp.toDate()
      : new Date(userData.lastResponseTimestamp);
    return isToday(lastResponseDate);
  }, [userData]);


  useEffect(() => {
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
    
    const lastResponseDate = userData.lastResponseTimestamp?.toDate();

    if (response === 'completed') {
        userUpdateData.score = increment(1);
        if (lastResponseDate && isYesterday(lastResponseDate)) {
            userUpdateData.streak = increment(1);
        } else if (!lastResponseDate || !isToday(lastResponseDate)) {
            userUpdateData.streak = 1;
        }
    } else {
        userUpdateData.streak = 0;
    }
    
    updateDocumentNonBlocking(userDocRef, userUpdateData);

    toast({
      title: 'Risposta salvata!',
      description: `La tua attività è stata registrata.`,
      duration: 3000,
    });
  };

  return (
    <div className="h-[calc(100svh-10rem)] flex flex-col justify-center items-center text-center p-4">
      {!hasRespondedToday ? (
        <>
          <div className="mb-8">
            <p className="text-lg md:text-xl text-muted-foreground">Oggi devi fare:</p>
            <p className="text-8xl md:text-9xl font-bold text-foreground animate-scale-in">
              {pushupCount}
            </p>
            <p className="text-xl md:text-2xl font-semibold uppercase text-muted-foreground">Flessioni</p>
          </div>
          <p className="mb-6 font-semibold text-lg">Hai completato la sfida?</p>
          <div className="grid grid-cols-2 gap-4 w-full max-w-sm">
            <Button
              className="h-14 text-lg font-bold"
              onClick={() => handleResponse('completed')}
            >
              <Check className="mr-2 h-6 w-6" />
              FATTO
            </Button>
            <Button
              variant="secondary"
              className="h-14 text-lg font-bold"
              onClick={() => handleResponse('skipped')}
            >
              <X className="mr-2 h-6 w-6" />
              PASSO
            </Button>
          </div>
        </>
      ) : (
        <div className="animate-scale-in">
          <h3 className="text-2xl font-bold text-foreground">Ben fatto!</h3>
          <p className="text-muted-foreground mt-2">
            Ci vediamo alla prossima sfida.
          </p>
        </div>
      )}
    </div>
  );
}

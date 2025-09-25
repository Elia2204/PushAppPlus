'use client';
import { useState, useEffect, useMemo } from 'react';
import { useDoc, useMemoFirebase } from '@/firebase';
import { doc, Timestamp } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import type { User as FirebaseUser } from 'firebase/auth';
import type { UserProfile } from '@/lib/types';
import { isToday } from 'date-fns';
import ResponseButtons from './response-buttons';

type ResponseViewProps = {
    user: FirebaseUser;
};

export default function ResponseView({ user }: ResponseViewProps) {
  const [pushupCount, setPushupCount] = useState(0);
  const firestore = useFirestore();

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user?.uid]);
  
  const { data: userData, isLoading: isUserLoading } = useDoc<UserProfile>(userDocRef);
  
  const hasRespondedToday = useMemo(() => {
    if (!userData?.lastResponseTimestamp) return false;
    const lastResponseDate = userData.lastResponseTimestamp instanceof Timestamp
      ? userData.lastResponseTimestamp.toDate()
      : new Date(userData.lastResponseTimestamp);
    return isToday(lastResponseDate);
  }, [userData]);


  useEffect(() => {
    // Set a random number of pushups once per client session, only if there is a user.
    // This value will persist for the user session unless the component is unmounted.
    if (pushupCount === 0 && user) {
        // Use a hash of the user's UID and the current date to generate a deterministic "random" number
        const date = new Date();
        const dateString = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
        const seed = `${user.uid}-${dateString}`;
        
        let hash = 0;
        for (let i = 0; i < seed.length; i++) {
            const char = seed.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash |= 0; // Convert to 32bit integer
        }
        
        const pseudoRandom = Math.abs(hash);
        setPushupCount((pseudoRandom % 41) + 10);
    }
  }, [pushupCount, user]);

  if (isUserLoading) {
    return (
      <div className="h-[calc(100svh-10rem)] flex flex-col justify-center items-center text-center p-4">
        <p className="text-muted-foreground">Caricamento sfida...</p>
      </div>
    );
  }

  return (
    <ResponseButtons 
      user={user} 
      userData={userData} 
      pushupCount={pushupCount}
      hasRespondedToday={hasRespondedToday} 
    />
  );
}

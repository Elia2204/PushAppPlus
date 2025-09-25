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
    // Set a random number of pushups once.
    // This value will persist for the user session unless the component is unmounted.
    if (pushupCount === 0) {
      setPushupCount(Math.floor(Math.random() * 41) + 10);
    }
  }, [pushupCount]);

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

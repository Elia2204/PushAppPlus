'use client';
import { useState, useEffect, useMemo } from 'react';
import { useRtdbValue, useMemoFirebase, useDatabase } from '@/firebase';
import { ref } from 'firebase/database';
import type { User as FirebaseUser } from 'firebase/auth';
import type { UserProfile } from '@/lib/types';
import { isToday } from 'date-fns';
import ResponseButtons from './response-buttons';

type ResponseViewProps = {
    user: FirebaseUser;
};

export default function ResponseView({ user }: ResponseViewProps) {
  const [pushupCount, setPushupCount] = useState(0);
  const db = useDatabase();

  const userDocRef = useMemoFirebase(() => {
    if (!db || !user?.uid) return null;
    return ref(db, `users/${user.uid}`);
  }, [db, user?.uid]);
  
  const { data: userData, isLoading: isUserLoading } = useRtdbValue<UserProfile>(userDocRef);
  
  const hasRespondedToday = useMemo(() => {
    if (!userData?.lastResponseTimestamp) return false;
    const lastResponseDate = new Date(userData.lastResponseTimestamp);
    return isToday(lastResponseDate);
  }, [userData]);

  useEffect(() => {
    if (pushupCount === 0 && user) {
        const date = new Date();
        const dateString = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
        const seed = `${user.uid}-${dateString}`;
        
        let hash = 0;
        for (let i = 0; i < seed.length; i++) {
            const char = seed.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash |= 0;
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

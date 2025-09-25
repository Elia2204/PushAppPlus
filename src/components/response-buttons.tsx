'use client';

import { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Check, X, Dumbbell } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useFirestore, useDoc, setDocumentNonBlocking, addDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase';
import { doc, serverTimestamp, increment, collection } from 'firebase/firestore';
import type { User as FirebaseUser } from 'firebase/auth';

type ResponseButtonsProps = {
    user: FirebaseUser;
};

export default function ResponseButtons({ user }: ResponseButtonsProps) {
  const [responded, setResponded] = useState<'idle' | 'completed' | 'skipped'>('idle');
  const [pushupCount, setPushupCount] = useState(0);
  const { toast } = useToast();
  const firestore = useFirestore();

  const userDocRef = useMemo(() => {
    if (!firestore || !user?.uid) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user?.uid]);
  
  const { data: userData } = useDoc(userDocRef);

  useEffect(() => {
    // This should only run on the client, after hydration
    setPushupCount(Math.floor(Math.random() * 41) + 10);
  }, []);

  const handleResponse = (response: 'completed' | 'skipped') => {
    if (!userDocRef) return;
    setResponded(response);

    const activitiesCollection = collection(firestore, 'activities');
    
    const activityData = {
        userId: user.uid,
        userName: userData?.name || 'Anonymous',
        userAvatar: userData?.avatarUrl || `https://i.pravatar.cc/150?u=${user.uid}`,
        action: response,
        timestamp: serverTimestamp(),
    };

    addDocumentNonBlocking(activitiesCollection, activityData);
    
    if (response === 'completed') {
        updateDocumentNonBlocking(userDocRef, { score: increment(1) });
    }

    // Create a default user profile if it doesn't exist
    if (!userData) {
      const name = `User ${user.uid.substring(0, 5)}`;
      const score = response === 'completed' ? 1 : 0;
      setDocumentNonBlocking(userDocRef, {
        name,
        avatarUrl: `https://i.pravatar.cc/150?u=${user.uid}`,
        score,
        id: user.uid,
      }, { merge: true });
    }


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
        {responded === 'idle' ? (
          <div className="text-center">
            <div className="mb-8">
              <Dumbbell className="h-16 w-16 mx-auto text-primary mb-4" />
              <p className="text-xl text-muted-foreground">Oggi devi fare:</p>
              <p className="text-7xl font-bold text-primary animate-scale-in">
                {pushupCount}
              </p>
              <p className="text-2xl font-headline uppercase text-muted-foreground">Flessioni</p>
            </div>
            <p className="mb-6 font-semibold text-lg">Hai completato la sfida?</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Button
                className="h-24 md:h-32 text-2xl md:text-3xl font-bold transition-transform duration-200 hover:scale-105"
                onClick={() => handleResponse('completed')}
              >
                <Check className="mr-4 h-8 w-8" />
                SÌ, FATTO!
              </Button>
              <Button
                variant="destructive"
                className="h-24 md:h-32 text-2xl md:text-3xl font-bold transition-transform duration-200 hover:scale-105"
                onClick={() => handleResponse('skipped')}
              >
                <X className="mr-4 h-8 w-8" />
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

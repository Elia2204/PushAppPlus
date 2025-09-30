'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useFirestore } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';
import type { User } from 'firebase/auth';
import type { ActivityChoice } from '@/lib/types';
import { Bike, Footprints, Dumbbell, MountainSnow, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const activities: { name: ActivityChoice, icon: React.ElementType }[] = [
  { name: 'Ciclismo', icon: Bike },
  { name: 'Corsa', icon: Footprints },
  { name: 'Flessioni', icon: Dumbbell },
  { name: 'Sci', icon: MountainSnow },
];

interface ActivitySelectorProps {
  user: User;
}

export default function ActivitySelector({ user }: ActivitySelectorProps) {
  const [selectedActivity, setSelectedActivity] = useState<ActivityChoice | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const db = useFirestore();

  const handleSelectActivity = (activity: ActivityChoice) => {
    setSelectedActivity(activity);
  };

  const handleSubmit = async () => {
    if (!selectedActivity) {
      toast({
        variant: 'destructive',
        title: 'Selezione richiesta',
        description: 'Per favore, scegli un\'attività per continuare.',
      });
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const userDocRef = doc(db, `users/${user.uid}`);
      const initialUserData = {
        activity: selectedActivity,
        league: 'Bronze',
      };
      // Use setDoc with merge: true to create or update the document without overwriting existing fields.
      await setDoc(userDocRef, initialUserData, { merge: true });
      
      toast({
        title: 'Benvenuto!',
        description: `Hai scelto ${selectedActivity}. La tua avventura nella lega Bronze è iniziata!`,
      });
    } catch (error) {
       console.error("Error setting activity: ", error);
       toast({
          variant: "destructive",
          title: 'Errore',
          description: "Impossibile salvare l'attività. Riprova."
       })
    } finally {
        setIsSubmitting(false);
    }
    // The main page will automatically re-render and show the dashboard
  };

  return (
    <div className="min-h-screen w-full bg-background flex flex-col items-center justify-center p-4 animate-scale-in">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight text-foreground">Scegli la tua Sfida</h1>
        <p className="text-muted-foreground mt-3 max-w-md mx-auto">
          Seleziona l'attività principale su cui vuoi concentrarti. Inizierai dalla Lega Bronzo.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6 w-full max-w-2xl mb-12">
        {activities.map((activity) => {
          const Icon = activity.icon;
          const isSelected = selectedActivity === activity.name;
          return (
            <Card
              key={activity.name}
              onClick={() => handleSelectActivity(activity.name)}
              className={cn(
                'cursor-pointer bg-card/50 hover:bg-card transition-all duration-200 transform hover:scale-105',
                isSelected && 'ring-2 ring-primary bg-card'
              )}
            >
              <CardContent className="flex flex-col items-center justify-center p-6 gap-4">
                <Icon className={cn('h-12 w-12 text-muted-foreground transition-colors', isSelected && 'text-primary')} />
                <p className={cn('font-semibold text-center text-muted-foreground transition-colors', isSelected && 'text-foreground')}>
                  {activity.name}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Button
        size="lg"
        className="w-full max-w-xs text-lg"
        onClick={handleSubmit}
        disabled={!selectedActivity || isSubmitting}
      >
        {isSubmitting ? (
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        ) : (
          'Inizia la tua Scalata'
        )}
      </Button>
    </div>
  );
}

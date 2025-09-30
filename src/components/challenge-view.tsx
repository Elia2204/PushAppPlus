'use client';

import { useState } from 'react';
import type { User as FirebaseUser } from 'firebase/auth';
import type { UserProfile } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { LogOut, User as UserIcon, Settings, ChevronLeft, Shield } from 'lucide-react';
import { getAuth, signOut } from "firebase/auth";
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { getDailyChallenge } from '@/lib/challenges';
import { Card, CardContent } from '@/components/ui/card';
import CameraView from './camera-view';

const leagueColors: { [key: string]: string } = {
  Bronze: 'text-amber-700',
  Silver: 'text-slate-400',
  Gold: 'text-amber-400',
  Platinum: 'text-cyan-400',
  Diamond: 'text-violet-400',
};

export default function ChallengeView({ user, userData, hasRespondedToday }: { user: FirebaseUser; userData: UserProfile; hasRespondedToday: boolean }) {
  const [isCameraOpen, setCameraOpen] = useState(false);
  const auth = getAuth();
  const { toast } = useToast();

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

  const challenge = getDailyChallenge(userData.activity!);

  if (isCameraOpen) {
    return <CameraView user={user} challengeText={challenge.text} onBack={() => setCameraOpen(false)} />;
  }

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground animate-scale-in">
      <header className="fixed top-0 left-0 right-0 z-10 flex justify-between items-center h-16 px-4 bg-background/80 backdrop-blur-sm border-b border-border">
        <Link href="/profile" passHref>
          <Button variant="ghost" size="icon">
            <UserIcon className="h-5 w-5" />
          </Button>
        </Link>
        <h1 className="text-xl font-bold text-center">
          PushApp
        </h1>
        <Button variant="ghost" size="icon" onClick={handleLogout}>
          <LogOut className="h-5 w-5" />
        </Button>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center w-full px-4 pt-16 text-center">
        
        <div className="mb-8">
            <p className="text-muted-foreground font-medium">La tua lega attuale</p>
            <h2 className={`text-4xl font-bold ${leagueColors[userData.league!] || 'text-foreground'}`}>
                {userData.league}
            </h2>
        </div>

        <Card className="w-full max-w-md mb-8">
            <CardContent className="p-6">
                 {hasRespondedToday ? (
                     <>
                        <h3 className="text-xl font-semibold text-green-400 mb-2">Sfida Completata!</h3>
                        <p className="text-muted-foreground">Hai già completato la sfida di oggi. Torna domani per una nuova sfida e per mantenere la tua streak!</p>
                     </>
                 ) : (
                    <>
                        <p className="text-muted-foreground text-sm">La tua sfida di oggi</p>
                        <h3 className="text-3xl font-bold my-2">{challenge.text}</h3>
                        <p className="text-muted-foreground text-sm">Completa la sfida per guadagnare punti e salire di lega.</p>
                    </>
                 )}
            </CardContent>
        </Card>
        
        {!hasRespondedToday && (
            <Button size="lg" className="w-full max-w-xs text-lg h-14 rounded-full shadow-lg" onClick={() => setCameraOpen(true)}>
                Inizia Sfida
            </Button>
        )}

      </main>

      <footer className="w-full text-center p-4 text-xs text-muted-foreground">
        © 2024 PushApp - La tua sfida quotidiana.
      </footer>
    </div>
  );
}

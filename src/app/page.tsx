'use client';

import { useRouter } from 'next/navigation';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ResponseButtons from "@/components/response-buttons";
import Feed from "@/components/feed";
import Leaderboard from "@/components/leaderboard";
import { useUser } from "@/firebase/auth/use-user";
import { useEffect } from "react";
import { getAuth, signOut } from "firebase/auth";
import { Button } from '@/components/ui/button';
import { LogOut } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';


export default function Home() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const auth = getAuth();
  const { toast } = useToast();

  useEffect(() => {
    // Solo quando il caricamento è finito e l'utente NON esiste, reindirizza.
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast({
        title: 'Disconnesso',
        description: 'Sei stato disconnesso con successo.',
      });
      // L'useEffect sopra gestirà il reindirizzamento a /login
    } catch (error) {
       toast({
        variant: "destructive",
        title: 'Errore',
        description: 'Impossibile disconnettersi.',
      });
    }
  };

  // Mostra il caricamento finché lo stato non è definito.
  // Se l'utente non è loggato, la schermata di caricamento persisterà
  // fino a quando l'useEffect non completerà il reindirizzamento.
  if (isUserLoading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <p className="text-primary">Caricamento in corso...</p>
      </div>
    );
  }

  // A questo punto, il caricamento è finito e l'utente è autenticato.
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <main className="flex-1 w-full max-w-2xl mx-auto px-4 py-8 md:py-12">
        <header className="flex justify-between items-center text-center mb-8 md:mb-12">
          <div></div>
          <div className="flex flex-col items-center">
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-primary font-headline uppercase">
              PushApp
            </h1>
            <p className="text-muted-foreground mt-2 text-lg">
              La tua sfida quotidiana.
            </p>
          </div>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={handleLogout}>
                  <LogOut className="h-6 w-6 text-muted-foreground hover:text-primary" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Esci</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </header>

        <div className="w-full">
          {user && <ResponseButtons user={user} />}

          <Tabs defaultValue="feed" className="w-full mt-8 md:mt-12">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="feed">Feed</TabsTrigger>
              <TabsTrigger value="leaderboard">Classifica</TabsTrigger>
            </TabsList>
            <TabsContent value="feed">
              <Feed />
            </TabsContent>
            <TabsContent value="leaderboard">
              <Leaderboard />
            </TabsContent>
          </Tabs>
        </div>
      </main>
      <footer className="py-6 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} PushApp. All rights reserved.
      </footer>
    </div>
  );
}

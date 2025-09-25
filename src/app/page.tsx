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
import { LogOut, User as UserIcon } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';


export default function Home() {
  const { user, loading: isUserLoading } = useUser();
  const router = useRouter();
  const auth = getAuth();
  const { toast } = useToast();

  useEffect(() => {
    // Only redirect when loading is finished and there is no user.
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
      // The useEffect above will handle the redirect to /login
    } catch (error) {
       toast({
        variant: "destructive",
        title: 'Errore',
        description: 'Impossibile disconnettersi.',
      });
    }
  };

  // While loading, or if there is no user (and about to be redirected), show a loading screen.
  // This prevents the page from flashing briefly before the redirect happens.
  if (isUserLoading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <p className="text-primary">Caricamento in corso...</p>
      </div>
    );
  }

  // At this point, loading is finished and the user is authenticated.
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <main className="flex-1 w-full max-w-2xl mx-auto px-4 py-8 md:py-12">
        <header className="relative text-center mb-8 md:mb-12">
          <div className="flex flex-col items-center">
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-primary font-headline uppercase">
              PushApp
            </h1>
            <p className="text-muted-foreground mt-2 text-lg">
              La tua sfida quotidiana.
            </p>
          </div>
          <div className="absolute top-0 right-0 flex-col md:flex-row items-center space-y-1 md:space-y-0 md:space-x-1">
            <TooltipProvider>
               <Tooltip>
                <TooltipTrigger asChild>
                   <Link href="/profile" passHref>
                    <Button variant="ghost" size="icon">
                      <UserIcon className="h-6 w-6 text-muted-foreground hover:text-primary" />
                    </Button>
                  </Link>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Profilo</p>
                </TooltipContent>
              </Tooltip>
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
          </div>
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

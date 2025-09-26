'use client';

import { useRouter } from 'next/navigation';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ResponseView from "@/components/response-view";
import Leaderboard from "@/components/leaderboard";
import { useUser } from "@/firebase/auth/use-user";
import { useEffect } from "react";
import { getAuth, signOut } from "firebase/auth";
import { Button } from '@/components/ui/button';
import { LogOut, User as UserIcon, ScrollText } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import Feed from '@/components/feed';

export default function Home() {
  const { user, loading: isUserLoading } = useUser();
  const router = useRouter();
  const auth = getAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      // No need for a toast, the redirect is enough feedback
    } catch (error) {
       toast({
        variant: "destructive",
        title: 'Errore',
        description: 'Impossibile disconnettersi.',
      });
    }
  };

  if (isUserLoading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <p className="text-foreground">Caricamento in corso...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <header className="fixed top-0 left-0 right-0 z-10 flex justify-between items-center h-16 px-4 bg-background/80 backdrop-blur-sm border-b border-border">
         <div className="absolute left-4 flex items-center space-x-1">
           <ScrollText className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-bold text-center w-full">
          PushApp
        </h1>
        <div className="absolute right-4 flex items-center space-x-1">
          <Link href="/profile" passHref>
            <Button variant="ghost" size="icon">
              <UserIcon className="h-5 w-5" />
            </Button>
          </Link>
          <Button variant="ghost" size="icon" onClick={handleLogout}>
            <LogOut className="h-5 w-5" />
          </Button>
        </div>
      </header>

      <main className="flex-1 w-full pt-16">
        <div className="w-full">
          {user && <ResponseView user={user} />}

          <Tabs defaultValue="leaderboard" className="w-full mt-4">
            <div className="px-4">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="feed">Feed</TabsTrigger>
                <TabsTrigger value="leaderboard">Classifica</TabsTrigger>
              </TabsList>
            </div>
            <TabsContent value="leaderboard" className="px-4">
              <Leaderboard />
            </TabsContent>
            <TabsContent value="feed" className="px-4">
              <Feed />
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}

'use client';

import React from 'react';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase/auth/use-user';
import type { UserProfile } from '@/lib/types';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Image from 'next/image';

// Dati statici di esempio per un profilo utente
const MOCK_USER_PROFILE: UserProfile = {
    id: '1',
    name: 'Elia',
    email: 'elia.conto@esempio.com',
    avatarUrl: 'https://i.pravatar.cc/150?u=elia',
    score: 102,
    streak: 12,
};

// Dati statici di esempio per le attività
const MOCK_ACTIVITIES = [
    { id: '1', photoUrl: 'https://picsum.photos/seed/1/600/600' },
    { id: '2', photoUrl: 'https://picsum.photos/seed/2/600/600' },
    { id: '3', photoUrl: 'https://picsum.photos/seed/3/600/600' },
    { id: '4', photoUrl: 'https://picsum.photos/seed/4/600/600' },
    { id: '5', photoUrl: 'https://picsum.photos/seed/5/600/600' },
    { id: '6', photoUrl: 'https://picsum.photos/seed/6/600/600' },
];


function UserActivityFeed({ userId }: { userId: string }) {
    // Usiamo dati statici per evitare errori di permessi
    const activities = MOCK_ACTIVITIES;
    const isLoading = false;
    
    if (isLoading) {
        return <p className="text-center text-muted-foreground mt-4">Caricamento attività...</p>;
    }
    
    if (!activities || activities.length === 0) {
      return <p className="text-center text-muted-foreground mt-4">Nessuna attività da mostrare.</p>;
    }

    return (
        <div className="grid grid-cols-3 gap-1">
            {activities.map(activity => (
                <div key={activity.id} className="relative aspect-square">
                    <Image 
                        src={activity.photoUrl} 
                        alt="Foto attività" 
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 33vw, 150px"
                    />
                </div>
            ))}
        </div>
    );
}

export default function UserProfilePage({ params }: { params: Promise<{ userId: string }> }) {
  const { user: currentUser, loading: isUserLoading } = useUser();
  const router = useRouter();
  const { userId } = React.use(params);

  useEffect(() => {
    // Redirect alla pagina del profilo principale se l'utente sta visualizzando il proprio profilo pubblico
    if (currentUser && currentUser.uid === userId) {
      router.replace('/profile');
    }
  }, [currentUser, userId, router]);

  // Usiamo i dati statici di esempio invece di caricarli da Firestore
  const userProfile = MOCK_USER_PROFILE;
  const isLoading = false; // Dato che usiamo dati statici, non c'è caricamento
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <p className="text-foreground">Caricamento profilo...</p>
      </div>
    );
  }

  if (!userProfile) {
    return (
        <div className="min-h-screen bg-background text-foreground">
            <header className="fixed top-0 left-0 right-0 z-10 flex justify-between items-center h-16 px-4 bg-background/80 backdrop-blur-sm border-b border-border">
                <Link href="/" className="absolute left-4">
                    <ArrowLeft className="h-6 w-6" />
                </Link>
                <h1 className="text-xl font-bold text-center w-full">Profilo Utente</h1>
            </header>
             <div className="flex items-center justify-center min-h-screen">
                <p className="text-muted-foreground">Utente non trovato.</p>
            </div>
        </div>
    )
  }

  // Non renderizzare la pagina se l'utente sta visualizzando il proprio profilo pubblico, attendi il redirect
  if (currentUser && currentUser.uid === userId) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
       <header className="fixed top-0 left-0 right-0 z-10 flex justify-between items-center h-16 px-4 bg-background/80 backdrop-blur-sm border-b border-border">
          <Link href="/" className="absolute left-4">
            <ArrowLeft className="h-6 w-6" />
          </Link>
          <h1 className="text-xl font-bold text-center w-full">Profilo di {userProfile.name}</h1>
      </header>

       <div className="w-full max-w-md mx-auto pt-20 p-4">
        <div className="flex flex-col items-center mb-8">
            <Avatar className="h-24 w-24 border-2 border-border mb-4">
                <AvatarImage src={userProfile?.avatarUrl} alt={userProfile?.name} />
                <AvatarFallback>{userProfile?.name?.charAt(0) || 'U'}</AvatarFallback>
            </Avatar>

            <h2 className="text-center text-3xl font-bold">{userProfile?.name}</h2>
            <div className="flex items-center gap-6 text-muted-foreground mt-4">
                <div className="flex flex-col items-center gap-1">
                    <span className="font-bold text-lg text-foreground">{userProfile?.score || 0}</span>
                    <span className="text-xs">Punti</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                    <span className="font-bold text-lg text-foreground">{userProfile?.streak || 0}</span>
                    <span className="text-xs">Streak</span>
                </div>
            </div>
        </div>
        
        <div>
            <h3 className="text-lg font-semibold mb-4 px-1">Attività</h3>
            <UserActivityFeed userId={userId} />
        </div>
      </div>
    </div>
  );
}

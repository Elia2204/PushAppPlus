'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase/auth/use-user';
import { useFirestore, useFirestoreDocument, useFirestoreQuery, useMemoFirebase } from '@/firebase';
import { collection, doc, query, where, orderBy, limit, writeBatch, getDocs, DocumentReference, updateDoc } from 'firebase/firestore';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import type { UserProfile, Activity, Friendship, ActivityChoice } from '@/lib/types';
import Link from 'next/link';
import { ArrowLeft, Trash2, UserPlus, UserCheck, Flame, ChevronsRight, Loader2 } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Image from 'next/image';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const activities: ActivityChoice[] = ['Ciclismo', 'Corsa', 'Flessioni', 'Sci'];

const profileSchema = z.object({
  name: z.string().min(2, { message: 'Il nome deve contenere almeno 2 caratteri.' }).max(30, { message: 'Il nome non può superare i 30 caratteri.' }),
});

const avatars = [
    { id: 'dom', url: 'https://picsum.photos/seed/dom/150/150', hint: 'tough guy' },
    { id: 'brian', url: 'https://picsum.photos/seed/brian/150/150', hint: 'blonde man' },
    { id: 'letty', url: 'https://picsum.photos/seed/letty/150/150', hint: 'tough woman' },
    { id: 'mcqueen', url: 'https://picsum.photos/seed/mcqueen/150/150', hint: 'red car' },
    { id: 'mater', url: 'https://picsum.photos/seed/mater/150/150', hint: 'tow truck' },
    { id: 'sally', url: 'https://picsum.photos/seed/sally/150/150', hint: 'blue car' },
    { id: 'iron-man', url: 'https://picsum.photos/seed/iron-man/150/150', hint: 'iron suit' },
    { id: 'captain-america', url: 'https://picsum.photos/seed/captain-america/150/150', hint: 'hero shield' },
    { id: 'black-widow', url: 'https://picsum.photos/seed/black-widow/150/150', hint: 'female spy' },
    { id: 'hulk', url: 'https://picsum.photos/seed/hulk/150/150', hint: 'green monster' },
    { id: 'hermione', url: 'https://picsum.photos/seed/hermione/150/150', hint: 'girl wizard' },
    { id: 'neo', url: 'https://picsum.photos/seed/neo/150/150', hint: 'trench coat' },
    { id: 'furiosa', url: 'https://picsum.photos/seed/furiosa/150/150', hint: 'warrior woman' },
    { id: 'john-wick', url: 'https://picsum.photos/seed/john-wick/150/150', hint: 'man suit' },
    { id: 'wonder-woman', url: 'https://picsum.photos/seed/wonder-woman/150/150', hint: 'female superhero' },
];

function UserActivityFeed({ userId }: { userId: string }) {
    const db = useFirestore();

    const activitiesQuery = useMemoFirebase(() => {
        if (!db) return null;
        return query(
            collection(db, 'activities'),
            where('userId', '==', userId),
            orderBy('createdAt', 'desc'),
            limit(15)
        );
    }, [db, userId]);
    
    const { data: activities, isLoading } = useFirestoreQuery<Activity>(activitiesQuery);

    if (isLoading) {
        return <p className="text-center text-muted-foreground mt-4">Caricamento attività...</p>;
    }
    
    if (!activities || activities.length === 0) {
      return <p className="text-center text-muted-foreground mt-4">Nessuna attività recente. Completa una sfida!</p>;
    }

    return (
        <div className="grid grid-cols-3 gap-1">
            {activities.filter(a => a.photoUrl).map(activity => (
                <div key={activity.id} className="relative aspect-square">
                    <Image 
                        src={activity.photoUrl!} 
                        alt="Foto attività" 
                        fill
                        className="object-cover rounded-md"
                        sizes="(max-width: 768px) 33vw, 150px"
                    />
                </div>
            ))}
        </div>
    );
}

function UsersList() {
    const { user: currentUser } = useUser();
    const db = useFirestore();
    
    const usersQuery = useMemoFirebase(() => {
        if (!db) return null;
        return query(collection(db, 'users'), orderBy('name'));
    }, [db]);
    
    const friendshipsQuery = useMemoFirebase(() => {
        if (!db || !currentUser) return null;
        return query(collection(db, `friendships/${currentUser.uid}/following`));
    }, [db, currentUser]);

    const { data: users, isLoading: usersLoading } = useFirestoreQuery<UserProfile>(usersQuery);
    const { data: friendships, isLoading: friendshipsLoading } = useFirestoreQuery(friendshipsQuery);
    
    const followingSet = useMemo(() => new Set(friendships?.map(f => f.id)), [friendships]);

    const handleFollow = async (targetUserId: string, isFollowing: boolean) => {
        if (!currentUser || !db) return;
        const friendshipRef = doc(db, `friendships/${currentUser.uid}/following/${targetUserId}`);
        const batch = writeBatch(db);

        if (isFollowing) {
            batch.delete(friendshipRef);
        } else {
            batch.set(friendshipRef, { following: true });
        }
        await batch.commit();
    };

    if (usersLoading || friendshipsLoading) {
        return <p className="text-center text-muted-foreground mt-4">Caricamento utenti...</p>;
    }

    return (
        <div className="space-y-2 mt-4">
            {users?.filter(u => u.id !== currentUser?.uid).map(user => {
                const isFollowing = followingSet.has(user.id);
                return (
                    <div key={user.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted">
                        <Link href={`/profile/${user.id}`} passHref>
                           <div className="flex items-center gap-3 cursor-pointer">
                                <Avatar className="h-10 w-10 border">
                                    <AvatarImage src={user.avatarUrl} alt={user.name} />
                                    <AvatarFallback>{user.name ? user.name.charAt(0).toUpperCase() : 'U'}</AvatarFallback>
                                </Avatar>
                                <span className="font-medium">{user.name}</span>
                            </div>
                        </Link>
                        <Button 
                            variant={isFollowing ? 'secondary' : 'default'} 
                            size="sm"
                            onClick={() => handleFollow(user.id, isFollowing)}
                        >
                            {isFollowing ? <UserCheck className="mr-2 h-4 w-4" /> : <UserPlus className="mr-2 h-4 w-4" />}
                            {isFollowing ? 'Segui già' : 'Segui'}
                        </Button>
                    </div>
                );
            })}
        </div>
    );
}

function ChangeActivityDialog({ userDocRef, currentActivity }: { userDocRef: DocumentReference | null, currentActivity: ActivityChoice }) {
    const [isOpen, setIsOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [selectedActivity, setSelectedActivity] = useState<ActivityChoice>(currentActivity);
    const { toast } = useToast();

    const handleChangeActivity = async () => {
        if (!userDocRef) return;
        setIsSubmitting(true);
        try {
            await updateDoc(userDocRef, { 
                activity: selectedActivity,
                score: 0,
                streak: 0,
            });
            toast({
                title: 'Attività Cambiata e Progressi Azzerati',
                description: `La tua nuova attività è ${selectedActivity}. Ricomincia la tua scalata!`,
            });
            setIsOpen(false);
        } catch (error) {
            toast({ variant: "destructive", title: 'Errore', description: 'Impossibile cambiare attività.' });
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" className="w-full">Cambia Attività</Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Cambia la tua Attività Principale</DialogTitle>
                    <DialogDescription>
                        Scegli una nuova attività. Attenzione: questa azione azzererà il tuo punteggio e la tua streak attuali.
                    </DialogDescription>
                </DialogHeader>
                <div className="py-4">
                    <Select onValueChange={(val: ActivityChoice) => setSelectedActivity(val)} defaultValue={selectedActivity}>
                        <SelectTrigger>
                            <SelectValue placeholder="Seleziona la tua sfida" />
                        </SelectTrigger>
                        <SelectContent>
                            {activities.map(activity => (
                                <SelectItem key={activity} value={activity} disabled={activity === currentActivity}>
                                    {activity}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button 
                            variant="destructive" 
                            disabled={selectedActivity === currentActivity || isSubmitting}
                        >
                            {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ChevronsRight className="mr-2 h-4 w-4" />}
                            Conferma e Resetta Progressi
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Sei assolutamente sicuro?</AlertDialogTitle>
                            <AlertDialogDescription>
                                Questa azione è irreversibile. Il tuo punteggio e la tua streak verranno azzerati per iniziare la nuova sfida.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Annulla</AlertDialogCancel>
                            <AlertDialogAction onClick={handleChangeActivity}>
                                Sì, cambia e resetta
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </DialogContent>
        </Dialog>
    );
}

export default function ProfilePage() {
  const { user, loading: isUserLoading } = useUser();
  const router = useRouter();
  const db = useFirestore();
  const { toast } = useToast();
  const [isAvatarDialogOpen, setAvatarDialogOpen] = useState(false);
  const [followingCount, setFollowingCount] = useState(0);

  const userDocRef = useMemoFirebase(() => {
    if (!db || !user?.uid) return null;
    return doc(db, `users/${user.uid}`);
  }, [db, user?.uid]);
  
  const myFriendshipsQuery = useMemoFirebase(() => {
      if(!db || !user?.uid) return null;
      return query(collection(db, `friendships/${user.uid}/following`));
  },[db, user]);

  const { data: userProfile, isLoading: isProfileLoading } = useFirestoreDocument<UserProfile>(userDocRef);
  const { data: myFriendships, isLoading: friendshipsLoading } = useFirestoreQuery(myFriendshipsQuery);

  useEffect(() => {
      if(myFriendships) {
          setFollowingCount(myFriendships.length);
      }
  }, [myFriendships]);


  const form = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: '',
    },
  });

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  useEffect(() => {
    if (userProfile) {
      form.reset({ name: userProfile.name });
    }
  }, [userProfile, form]);
  
  const onNameSubmit = async (data: z.infer<typeof profileSchema>) => {
    if (!userDocRef || !userProfile) return;
    if (data.name === userProfile.name) return;

    try {
        await updateDoc(userDocRef, { name: data.name });
        toast({
            title: 'Profilo aggiornato',
            description: 'Il tuo nome è stato modificato con successo.',
        });
        form.reset({}, { keepValues: true, keepDirty: false }); 
    } catch(error) {
        toast({ variant: 'destructive', title: 'Errore', description: 'Impossibile aggiornare il nome.' });
    }
  };
  
  const handleAvatarSelect = async (avatarUrl: string) => {
    if (!userDocRef) return;
    try {
        await updateDoc(userDocRef, { avatarUrl });
        toast({
          title: 'Avatar aggiornato',
          description: 'La tua immagine del profilo è stata cambiata.',
        });
        setAvatarDialogOpen(false);
    } catch(error) {
        toast({ variant: 'destructive', title: 'Errore', description: 'Impossibile aggiornare l\'avatar.' });
    }
  }

  const handleResetProgress = async () => {
    if (!userDocRef) return;
    try {
        await updateDoc(userDocRef, { score: 0, streak: 0 });
        toast({
            variant: "destructive",
            title: 'Progresso Resettato',
            description: 'Il tuo punteggio e la tua streak sono stati azzerati.',
        });
    } catch(error) {
        toast({ variant: "destructive", title: 'Errore', description: 'Impossibile resettare i progressi.' });
    }
  }

  const isLoading = isUserLoading || isProfileLoading || friendshipsLoading;
  
  if (isLoading || !user || !userProfile) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <p className="text-foreground">Caricamento profilo...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
       <header className="fixed top-0 left-0 right-0 z-10 flex justify-between items-center h-16 px-4 bg-background/80 backdrop-blur-sm border-b border-border">
          <Link href="/" className="absolute left-4">
            <ArrowLeft className="h-6 w-6" />
          </Link>
          <h1 className="text-xl font-bold text-center w-full">Profilo</h1>
      </header>

       <div className="w-full max-w-md mx-auto pt-20 p-4">
        <div className="flex flex-col items-center mb-8">
            <Dialog open={isAvatarDialogOpen} onOpenChange={setAvatarDialogOpen}>
            <DialogTrigger asChild>
                <div className="relative group cursor-pointer mb-4">
                    <Avatar className="h-24 w-24 border-2 border-border group-hover:border-primary transition-colors">
                    <AvatarImage src={userProfile?.avatarUrl || undefined} alt={userProfile?.name} />
                    <AvatarFallback>{userProfile?.name?.charAt(0) || 'U'}</AvatarFallback>
                    </Avatar>
                    <div className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <p className="text-white text-xs text-center">Cambia</p>
                    </div>
                </div>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                <DialogTitle>Scegli il tuo Avatar</DialogTitle>
                <DialogDescription>
                    Seleziona una nuova immagine per il tuo profilo.
                </DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-4 gap-4 py-4">
                {avatars.map((avatar) => (
                    <Avatar key={avatar.id} className="h-16 w-16 cursor-pointer hover:ring-2 ring-primary" onClick={() => handleAvatarSelect(avatar.url)}>
                      <AvatarImage src={avatar.url} data-ai-hint={avatar.hint} />
                      <AvatarFallback>{avatar.id.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                ))}
                </div>
            </DialogContent>
            </Dialog>

            <h2 className="text-center text-3xl font-bold">{userProfile?.name}</h2>
            <div className="flex items-center gap-6 text-muted-foreground mt-4">
                <div className="flex flex-col items-center gap-1">
                    <span className="font-bold text-lg text-foreground">{userProfile?.score || 0}</span>
                    <span className="text-xs">Punti</span>
                </div>
                 <div className="flex flex-col items-center gap-1">
                    <span className="font-bold text-lg text-foreground">{followingCount}</span>
                    <span className="text-xs">Seguiti</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                     <div className="flex items-center justify-end gap-1 text-orange-500">
                        <Flame className="h-5 w-5" />
                        <span className="font-bold text-lg text-foreground">{userProfile?.streak || 0}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">Streak</span>
                </div>
            </div>
        </div>
        
        <Tabs defaultValue="activity" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="activity">Attività</TabsTrigger>
              <TabsTrigger value="users">Utenti</TabsTrigger>
              <TabsTrigger value="settings">Impostazioni</TabsTrigger>
            </TabsList>
            <TabsContent value="users">
                <UsersList />
            </TabsContent>
            <TabsContent value="settings">
                <Card className="w-full mt-2 bg-transparent border-none shadow-none">
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onNameSubmit)}>
                        <CardHeader>
                            <CardTitle className="text-lg">Generale</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4 p-1 pt-2">
                             <FormItem>
                                <FormLabel>Attività Principale</FormLabel>
                                <Input value={userProfile?.activity || 'Nessuna'} disabled />
                                <FormDescription>
                                    I tuoi progressi sono legati alla tua attività.
                                </FormDescription>
                            </FormItem>
                            <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Nome Visualizzato</FormLabel>
                                <FormControl>
                                    <Input placeholder="Il tuo nome" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                            />
                            <FormItem>
                            <FormLabel>Email</FormLabel>
                            <Input value={user.email || 'Nessuna email fornita'} disabled />
                            </FormItem>
                        </CardContent>
                        <CardFooter className="flex-col items-stretch p-1 pt-4 space-y-2">
                            <Button type="submit" className="w-full" disabled={form.formState.isSubmitting || !form.formState.isDirty}>
                                Salva Nome
                            </Button>
                        </CardFooter>
                        </form>
                    </Form>
                </Card>
                <Card className="w-full mt-8 border-destructive/50">
                    <CardHeader>
                        <CardTitle className="text-lg text-destructive">Zona Pericolo</CardTitle>
                         <CardDescription>
                            Queste azioni sono irreversibili. Procedi con cautela.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2">
                         <ChangeActivityDialog userDocRef={userDocRef} currentActivity={userProfile.activity!} />
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button variant="destructive" className="w-full">
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Resetta Progresso
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                <AlertDialogTitle>Sei assolutamente sicuro?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    Questa azione non può essere annullata. Questo azzererà permanentemente
                                    il tuo punteggio e la tua streak, senza cambiare l'attività.
                                </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                <AlertDialogCancel>Annulla</AlertDialogCancel>
                                <AlertDialogAction onClick={handleResetProgress}>
                                    Sì, resetta tutto
                                </AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    </CardContent>
                </Card>
            </TabsContent>
            <TabsContent value="activity">
                 {user && <UserActivityFeed userId={user.uid} />}
            </TabsContent>
          </Tabs>
      </div>
    </div>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase/auth/use-user';
import { useFirestore, useDoc, updateDocumentNonBlocking, useMemoFirebase } from '@/firebase';
import { doc, collection, query, where, orderBy } from 'firebase/firestore';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import type { UserProfile, Activity } from '@/lib/types';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, XCircle, Crown, Flame } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useCollection } from '@/firebase/firestore/use-collection';
import { formatDistanceToNow } from 'date-fns';
import { it } from 'date-fns/locale';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const profileSchema = z.object({
  name: z.string().min(2, { message: 'Il nome deve contenere almeno 2 caratteri.' }).max(30, { message: 'Il nome non può superare i 30 caratteri.' }),
});

const AVATAR_COUNT = 15;
const avatars = Array.from({ length: AVATAR_COUNT }, (_, i) => `https://i.pravatar.cc/150?u=person${i}`);

export default function ProfilePage() {
  const { user, loading: isUserLoading } = useUser();
  const router = useRouter();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isAvatarDialogOpen, setAvatarDialogOpen] = useState(false);

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user?.uid]);
  
  const userActivitiesQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return query(
      collection(firestore, 'activities'),
      where('userId', '==', user.uid),
      orderBy('timestamp', 'desc')
    );
  }, [firestore, user?.uid]);

  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userDocRef);
  const { data: userActivities, isLoading: areActivitiesLoading } = useCollection<Activity>(userActivitiesQuery);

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
    if (userProfile?.name) {
      form.reset({ name: userProfile.name });
    }
  }, [userProfile, form]);

  const onSubmit = (data: z.infer<typeof profileSchema>) => {
    if (!userDocRef || !userProfile) return;
    
    if (data.name === userProfile.name) return;

    updateDocumentNonBlocking(userDocRef, { name: data.name });
    toast({
      title: 'Profilo aggiornato',
      description: 'Il tuo nome è stato modificato con successo.',
    });
    form.reset({}, { keepValues: true }); 
  };
  
  const handleAvatarSelect = (avatarUrl: string) => {
    if (!userDocRef) return;
    updateDocumentNonBlocking(userDocRef, { avatarUrl });
    toast({
      title: 'Avatar aggiornato',
      description: 'La tua immagine del profilo è stata cambiata.',
    });
    setAvatarDialogOpen(false);
  }

  const isLoading = isUserLoading || isProfileLoading || areActivitiesLoading;
  
  if (isLoading || !user) {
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
                    <AvatarImage src={userProfile?.avatarUrl} alt={userProfile?.name} />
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
                {avatars.map((avatar, index) => (
                    <Avatar key={index} className="h-16 w-16 cursor-pointer hover:ring-2 ring-primary" onClick={() => handleAvatarSelect(avatar)}>
                    <AvatarImage src={avatar} />
                    <AvatarFallback>{`A${index}`}</AvatarFallback>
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
                    <span className="font-bold text-lg text-foreground">{userProfile?.streak || 0}</span>
                    <span className="text-xs">Streak</span>
                </div>
            </div>
        </div>
        
        <Tabs defaultValue="activity" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="activity">Attività</TabsTrigger>
              <TabsTrigger value="settings">Impostazioni</TabsTrigger>
            </TabsList>
            <TabsContent value="settings">
                <Card className="w-full mt-2 bg-transparent border-none shadow-none">
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)}>
                        <CardContent className="space-y-4 p-1 pt-4">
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
                        <CardFooter className="p-1 pt-4">
                            <Button type="submit" className="w-full" disabled={form.formState.isSubmitting || !form.formState.isDirty}>
                            Salva Modifiche
                            </Button>
                        </CardFooter>
                        </form>
                    </Form>
                </Card>
            </TabsContent>
            <TabsContent value="activity">
                 <div className="w-full mt-4 space-y-2">
                    {userActivities && userActivities.length > 0 ? (
                        userActivities.map((item) => (
                        <Card key={item.id} className="p-3">
                            <div className="flex items-center space-x-4">
                            {item.action === 'completed' ? (
                                <CheckCircle2 className="h-5 w-5 text-green-500" />
                            ) : (
                                <XCircle className="h-5 w-5 text-destructive" />
                            )}
                            <div className="flex-1">
                                <p className="font-medium text-sm">
                                {item.action === 'completed' ? 'Hai completato la sfida' : 'Non hai completato la sfida'}
                                </p>
                            </div>
                            <p className="text-xs text-muted-foreground">
                                {item.timestamp ? formatDistanceToNow(item.timestamp.toDate(), { addSuffix: true, locale: it }) : 'Poco fa'}
                            </p>
                            </div>
                        </Card>
                        ))
                    ) : (
                        <p className="text-muted-foreground text-center py-8">Nessuna attività registrata.</p>
                    )}
                 </div>
            </TabsContent>
          </Tabs>
      </div>
    </div>
  );
}

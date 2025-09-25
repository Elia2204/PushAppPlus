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
import { ArrowLeft, CheckCircle2, XCircle, Crown, Medal, Flame } from 'lucide-react';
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
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog"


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
        <p className="text-primary">Caricamento profilo...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center bg-background p-4 pt-16 md:pt-4 md:justify-center">
       <div className="w-full max-w-md relative">
        <Link href="/" className="absolute left-0 -top-10 md:-top-0 md:-translate-y-12 text-muted-foreground hover:text-primary transition-colors">
          <ArrowLeft className="h-6 w-6" />
        </Link>
        <Card className="w-full mb-6">
          <CardHeader className="items-center">
             <Dialog open={isAvatarDialogOpen} onOpenChange={setAvatarDialogOpen}>
              <DialogTrigger asChild>
                 <div className="relative group cursor-pointer">
                    <Avatar className="h-24 w-24 border-4 border-primary/50 group-hover:border-primary transition-colors">
                      <AvatarImage src={userProfile?.avatarUrl} alt={userProfile?.name} />
                      <AvatarFallback>{userProfile?.name?.charAt(0) || 'U'}</AvatarFallback>
                    </Avatar>
                    <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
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


            <CardTitle className="text-center text-3xl mt-4">{userProfile?.name}</CardTitle>
            <div className="flex items-center gap-4 text-muted-foreground mt-2">
                <div className="flex items-center gap-1">
                    <Crown className="h-5 w-5 text-yellow-400" />
                    <span className="font-bold text-lg text-foreground">{userProfile?.score || 0}</span>
                </div>
                <div className="flex items-center gap-1">
                    <Flame className="h-5 w-5 text-orange-500" />
                    <span className="font-bold text-lg text-foreground">{userProfile?.streak || 0}</span>
                </div>
            </div>
          </CardHeader>
          
        </Card>

        <Tabs defaultValue="activity" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="activity">Le tue attività</TabsTrigger>
              <TabsTrigger value="settings">Impostazioni</TabsTrigger>
            </TabsList>
            <TabsContent value="settings">
                <Card className="w-full mt-2">
                    <CardHeader>
                        <CardTitle className="text-xl">Impostazioni Profilo</CardTitle>
                        <CardDescription>Aggiorna le tue informazioni personali.</CardDescription>
                    </CardHeader>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)}>
                        <CardContent className="space-y-4">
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
                        <CardFooter>
                            <Button type="submit" className="w-full" disabled={form.formState.isSubmitting || !form.formState.isDirty}>
                            Salva Modifiche
                            </Button>
                        </CardFooter>
                        </form>
                    </Form>
                </Card>
            </TabsContent>
            <TabsContent value="activity">
                 <Card className="w-full mt-2">
                    <CardHeader>
                        <CardTitle className="text-xl">Storico Attività</CardTitle>
                        <CardDescription>La cronologia delle tue sfide recenti.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ul className="space-y-4 max-h-96 overflow-y-auto">
                        {userActivities && userActivities.length > 0 ? (
                            userActivities.map((item) => (
                            <li key={item.id} className="flex items-center space-x-4 p-3 bg-card/80 rounded-lg">
                                {item.action === 'completed' ? (
                                <CheckCircle2 className="h-6 w-6 text-green-500" />
                                ) : (
                                <XCircle className="h-6 w-6 text-destructive" />
                                )}
                                <div className="flex-1">
                                <p className="font-medium">
                                    <span className="font-normal text-muted-foreground">
                                    {item.action === 'completed' ? 'Hai completato la sfida.' : 'Non hai completato la sfida.'}
                                    </span>
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    {item.timestamp ? formatDistanceToNow(item.timestamp.toDate(), { addSuffix: true, locale: it }) : 'Poco fa'}
                                </p>
                                </div>
                            </li>
                            ))
                        ) : (
                            <p className="text-muted-foreground text-center py-4">Nessuna attività registrata.</p>
                        )}
                        </ul>
                    </CardContent>
                </Card>
            </TabsContent>
          </Tabs>
      </div>
    </div>
  );
}

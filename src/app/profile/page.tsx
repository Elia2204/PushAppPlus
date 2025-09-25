'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase/auth/use-user';
import { useFirestore, useDoc, updateDocumentNonBlocking, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import type { User as UserProfile } from '@/lib/types';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

const profileSchema = z.object({
  name: z.string().min(2, { message: 'Il nome deve contenere almeno 2 caratteri.' }).max(30, { message: 'Il nome non può superare i 30 caratteri.' }),
});

export default function ProfilePage() {
  const { user, loading: isUserLoading } = useUser();
  const router = useRouter();
  const firestore = useFirestore();
  const { toast } = useToast();

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user?.uid]);

  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userDocRef);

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
    
    // Non fare nulla se il nome non è cambiato
    if (data.name === userProfile.name) return;

    updateDocumentNonBlocking(userDocRef, { name: data.name });
    toast({
      title: 'Profilo aggiornato',
      description: 'Il tuo nome è stato modificato con successo.',
    });
    form.reset({}, { keepValues: true }); // Resetta lo stato di 'dirty' ma mantiene i valori
  };
  
  if (isUserLoading || isProfileLoading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <p className="text-primary">Caricamento profilo...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
       <div className="w-full max-w-md relative">
        <Link href="/" className="absolute left-4 top-4 md:left-6 md:top-6 text-muted-foreground hover:text-primary transition-colors">
          <ArrowLeft className="h-6 w-6" />
        </Link>
        <Card className="w-full">
          <CardHeader>
            <CardTitle className="text-center text-2xl">Impostazioni Profilo</CardTitle>
            <CardDescription className="text-center">Aggiorna le tue informazioni personali.</CardDescription>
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
      </div>
    </div>
  );
}

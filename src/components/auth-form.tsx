'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth, useFirestore } from '@/firebase';
import { initiateEmailSignIn, initiateEmailSignUp, initiateGoogleSignIn } from '@/firebase/non-blocking-login';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { useEffect, useState } from 'react';
import { onAuthStateChanged, User as FirebaseUser, getAuth, signInWithEmailAndPassword, linkWithCredential, AuthError, OAuthCredential } from 'firebase/auth';
import type { UserProfile } from '@/lib/types';

const loginSchema = z.object({
  email: z.string().email({ message: 'Inserisci un indirizzo email valido.' }),
  password: z.string().min(1, { message: 'La password è richiesta.' }),
});

const registerSchema = z.object({
  name: z.string().min(2, { message: 'Il nome deve contenere almeno 2 caratteri.' }),
  email: z.string().email({ message: 'Inserisci un indirizzo email valido.' }),
  password: z.string().min(6, { message: 'La password deve contenere almeno 6 caratteri.' }),
});

export function AuthForm() {
  const auth = useAuth();
  const db = useFirestore();
  const { toast } = useToast();
  const [googleCredential, setGoogleCredential] = useState<OAuthCredential | null>(null);

  const loginForm = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const registerForm = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '' },
  });

  useEffect(() => {
    if (!auth || !db) return;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const userDocRef = doc(db, 'users', user.uid);
        
        // This function now robustly creates or merges the user profile.
        // It's the single source of truth for user document creation on auth change.
        const name = user.displayName || registerForm.getValues('name') || `User-${user.uid.substring(0,5)}`;
        const avatar = user.photoURL || `https://picsum.photos/seed/${user.uid}/150/150`;

        const newUserProfile: Partial<UserProfile> = {
          id: user.uid,
          name: name,
          email: user.email!,
          avatarUrl: avatar,
          // Set sensible defaults. `merge: true` will not overwrite these if they already exist.
          score: 0,
          streak: 0,
          activity: null,
          league: 'Bronze',
        };
        
        try {
          // Use setDoc with merge:true. This creates the doc if it doesn't exist,
          // and merges the data without overwriting existing fields if it does.
          // This solves the race condition where ActivitySelector might run before this doc is created.
          await setDoc(userDocRef, newUserProfile, { merge: true });
        } catch(error) {
           console.error("Error creating/merging user document:", error);
           // Optional: Show a toast to the user if this critical step fails.
        }
      }
    });

    return () => unsubscribe();
  }, [auth, db, registerForm]);

  const handleAuthError = (error: AuthError & { credential?: OAuthCredential }) => {
    if (error.code === 'auth/account-exists-with-different-credential') {
        const email = error.customData?.email;
        if (email) {
            loginForm.setValue('email', email);
        }
        setGoogleCredential(error.credential || null);
        toast({
            variant: 'destructive',
            title: 'Collega il tuo Account Google',
            description: 'Un account con questa email esiste già. Accedi con la tua password per collegare l\'account Google.',
            duration: 9000,
        });
    } else if (error.code === 'auth/operation-not-allowed') {
       toast({
        variant: 'destructive',
        title: 'Metodo di accesso non abilitato',
        description: 'Vai alla Console Firebase > Authentication > Sign-in method e abilita il provider che stai cercando di usare.',
        duration: 9000,
      });
    } else {
      toast({
        variant: 'destructive',
        title: 'Errore di autenticazione',
        description: error.message || 'Si è verificato un errore sconosciuto.',
      });
    }
  };

  const onLoginSubmit = async (data: z.infer<typeof loginSchema>) => {
    if (!auth) return;
    
    if (googleCredential) {
      try {
        const userCredential = await signInWithEmailAndPassword(auth, data.email, data.password);
        await linkWithCredential(userCredential.user, googleCredential);
        toast({
          title: 'Account collegato!',
          description: 'Il tuo account Google è stato collegato con successo.',
        });
        setGoogleCredential(null); 
      } catch (error: any) {
        handleAuthError(error);
      }
    } else {
      initiateEmailSignIn(auth, data.email, data.password, handleAuthError);
    }
  };

  const onRegisterSubmit = (data: z.infer<typeof registerSchema>) => {
    if (!auth) return;
    initiateEmailSignUp(auth, data.email, data.password, data.name, handleAuthError);
  };
  
  const handleGoogleSignIn = () => {
    if (!auth) return;
    setGoogleCredential(null); 
    initiateGoogleSignIn(auth, handleAuthError);
  }

  return (
    <Tabs defaultValue="login" className="w-full">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="login">Accedi</TabsTrigger>
        <TabsTrigger value="register">Registrati</TabsTrigger>
      </TabsList>
      <TabsContent value="login">
        <div className="p-1 pt-4">
          <Form {...loginForm}>
            <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-4">
              <FormField
                control={loginForm.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input autoComplete="email" placeholder="tuamail@esempio.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={loginForm.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input type="password" autoComplete="current-password" placeholder="••••••••" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full">{googleCredential ? 'Collega Account Google' : 'Accedi'}</Button>
            </form>
          </Form>
        </div>
      </TabsContent>
      <TabsContent value="register">
        <div className="p-1 pt-4">
          <Form {...registerForm}>
            <form onSubmit={registerForm.handleSubmit(onRegisterSubmit)} className="space-y-4">
               <FormField
                control={registerForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome</FormLabel>
                    <FormControl>
                      <Input autoComplete="name" placeholder="Il tuo nome" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={registerForm.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input autoComplete="email" placeholder="tuamail@esempio.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={registerForm.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input type="password" autoComplete="new-password" placeholder="••••••••" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full">Registrati</Button>
            </form>
          </Form>
        </div>
      </TabsContent>
      <div className="relative my-4">
        <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-2 text-muted-foreground">
            O continua con
            </span>
        </div>
      </div>
      <Button variant="outline" className="w-full" onClick={handleGoogleSignIn}>
        <svg className="mr-2 h-4 w-4" viewBox="0 0 48 48" role="img" aria-label="Google logo">
          <path fill="#4285F4" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" />
          <path fill="#34A853" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z" />
          <path fill="#FBBC05" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.222 0-9.618-3.317-11.28-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z" />
          <path fill="#EA4335" d="M43.611 20.083H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l6.19 5.238C41.311 36.626 44 30.651 44 24c0-1.341-.138-2.65-.389-3.917z" />
        </svg>
        Accedi con Google
      </Button>
    </Tabs>
  );
}

    
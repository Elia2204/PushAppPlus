'use client';
import { AuthForm } from '@/components/auth-form';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase/auth/use-user';
import { useEffect } from 'react';

export default function LoginPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    // Solo quando il caricamento è finito e l'utente esiste, reindirizza.
    if (!isUserLoading && user) {
      router.push('/');
    }
  }, [user, isUserLoading, router]);

  // Mostra il caricamento finché lo stato non è definito.
  // Se l'utente è già loggato, la schermata di caricamento persisterà
  // fino a quando l'useEffect non completerà il reindirizzamento.
  if (isUserLoading || user) {
     return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <p className="text-primary">Caricamento in corso...</p>
      </div>
    );
  }

  // A questo punto, il caricamento è finito e l'utente non è loggato.
  // Mostra il modulo di login.
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
       <div className="w-full max-w-md">
         <header className="text-center mb-8">
            <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-primary font-headline uppercase">
              PushApp
            </h1>
            <p className="text-muted-foreground mt-2 text-lg">
              Accedi per iniziare la tua sfida.
            </p>
        </header>
        <AuthForm />
       </div>
    </div>
  );
}

'use client';
import { AuthForm } from '@/components/auth-form';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase/auth/use-user';
import { useEffect } from 'react';

export default function LoginPage() {
  const { user, loading: isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    // Only redirect when loading is finished and a user exists.
    if (!isUserLoading && user) {
      router.push('/');
    }
  }, [user, isUserLoading, router]);

  // While loading, or if the user is logged in (and about to be redirected), show a loading screen.
  // This prevents the login form from flashing briefly for an already logged-in user.
  if (isUserLoading || user) {
     return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <p className="text-primary">Caricamento in corso...</p>
      </div>
    );
  }

  // At this point, loading is finished and there is no user.
  // Show the login form.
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

'use client';
import { AuthForm } from '@/components/auth-form';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase/auth/use-user';
import { useEffect } from 'react';

export default function LoginPage() {
  const { user, loading: isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && user) {
      router.push('/');
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || user) {
     return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <p className="text-foreground">Caricamento in corso...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
       <div className="w-full max-w-sm">
         <header className="text-center mb-8">
            <h1 className="text-4xl font-bold tracking-tight text-foreground">
              PushApp
            </h1>
            <p className="text-muted-foreground mt-2">
              Accedi per iniziare la tua sfida.
            </p>
        </header>
        <AuthForm />
       </div>
    </div>
  );
}

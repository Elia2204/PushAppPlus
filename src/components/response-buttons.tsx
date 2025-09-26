'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Camera, Check, RefreshCw, Send, X, Loader2, SwitchCamera, Beaker } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useDatabase, runTransaction, useMemoFirebase, update, set } from '@/firebase';
import { ref, serverTimestamp, push } from 'firebase/database';
import type { User as FirebaseUser } from 'firebase/auth';
import type { UserProfile } from '@/lib/types';
import { isToday, isYesterday } from 'date-fns';
import { getStorage, ref as storageRef, uploadString, getDownloadURL } from 'firebase/storage';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const BEREAL_COUNTDOWN_SECONDS = 3;

export default function ResponseButtons({ user, userData, pushupCount, hasRespondedToday }: { user: FirebaseUser, userData: UserProfile | null, pushupCount: number, hasRespondedToday: boolean}) {
  const [cameraOpen, setCameraOpen] = useState(false);
  const [mainPhoto, setMainPhoto] = useState<string | null>(null);
  const [reactionPhoto, setReactionPhoto] = useState<string | null>(null);
  const [photoStep, setPhotoStep] = useState<'main' | 'reaction' | 'done'>('main');

  const [isUploading, setIsUploading] = useState(false);
  const [isInitializingCamera, setIsInitializingCamera] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | undefined>(undefined);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [countdown, setCountdown] = useState(BEREAL_COUNTDOWN_SECONDS);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const { toast } = useToast();
  const db = useDatabase();
  const storage = getStorage();

  const userDocRef = useMemoFirebase(() => {
    if (!db || !user?.uid) return null;
    return ref(db, `users/${user.uid}`);
  }, [db, user?.uid]);

  const streamRef = useRef<MediaStream | null>(null);

  const cleanupCamera = () => {
    if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
    }
  }

  useEffect(() => {
    // Stop any existing camera tracks when the component unmounts or camera is closed
    return () => {
      cleanupCamera();
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current);
      }
    };
  }, []);
  
  const startReactionCountdown = () => {
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
    }
    setCountdown(BEREAL_COUNTDOWN_SECONDS);
    countdownIntervalRef.current = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(countdownIntervalRef.current!);
          countdownIntervalRef.current = null;
          takeReactionPhoto(); // Call the specific function for the second photo
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  useEffect(() => {
    const getCameraPermission = async () => {
      if (!cameraOpen) {
        cleanupCamera();
        return;
      }
      
      if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
      }

      setIsInitializingCamera(true);
      setHasCameraPermission(undefined);

      if (typeof navigator.mediaDevices?.getUserMedia !== 'function') {
        toast({
          variant: 'destructive',
          title: 'Fotocamera non supportata',
          description: 'Il tuo browser non supporta l\'accesso alla fotocamera.',
        });
        setHasCameraPermission(false);
        setIsInitializingCamera(false);
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode } });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setHasCameraPermission(true);
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Accesso alla fotocamera negato',
          description: 'Abilita i permessi per la fotocamera nelle impostazioni del browser.',
        });
      } finally {
        setIsInitializingCamera(false);
      }
    };

    getCameraPermission();

  }, [cameraOpen, facingMode, toast]);
  
  const takeReactionPhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        if (facingMode === 'user') {
          context.translate(video.videoWidth, 0);
          context.scale(-1, 1);
        }
        context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setReactionPhoto(dataUrl);
        setPhotoStep('done');
        setCameraOpen(false); 
      }
    }
  }

  const takePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        if (facingMode === 'user') {
          context.translate(video.videoWidth, 0);
          context.scale(-1, 1);
        }
        context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
        const dataUrl = canvas.toDataURL('image/jpeg');
        
        if (photoStep === 'main') {
          setMainPhoto(dataUrl);
          setPhotoStep('reaction');
          setFacingMode('user');
          startReactionCountdown();
        }
      }
    }
  };

  const resetPhotos = () => {
    setMainPhoto(null);
    setReactionPhoto(null);
    setPhotoStep('main');
    setFacingMode('environment');
    setCameraOpen(true);
  };

  const handleFlipCamera = () => {
    setFacingMode(prev => (prev === 'user' ? 'environment' : 'user'));
  }
  
  const uploadAndSubmit = async () => {
    if (!mainPhoto || !reactionPhoto || !userDocRef || !userData || !db) return;

    setIsUploading(true);
    toast({
        title: 'Caricamento in corso...',
        description: 'La tua foto viene caricata, attendi.',
    });

    try {
        const fileRef = storageRef(storage, `challenges/${user.uid}/${new Date().toISOString()}.jpg`);
        await uploadString(fileRef, mainPhoto, 'data_url');
        const photoUrl = await getDownloadURL(fileRef);

        const transactionResult = runTransaction(userDocRef, (currentData: UserProfile | null) => {
            if (currentData === null) {
                return currentData; 
            }

            const lastResponseDate = currentData.lastResponseTimestamp ? new Date(currentData.lastResponseTimestamp) : null;
            let newStreak = currentData.streak || 0;

            if (lastResponseDate && isYesterday(lastResponseDate)) {
                newStreak = newStreak + 1;
            } else if (!lastResponseDate || !isToday(lastResponseDate)) {
                newStreak = 1; 
            }

            return {
                ...currentData,
                lastResponseTimestamp: serverTimestamp(),
                score: (currentData.score || 0) + 1,
                streak: newStreak,
            };
        });
        
        const activityCollectionRef = ref(db, 'activities');
        const newActivityRef = push(activityCollectionRef);
        
        const newActivityData = {
            id: newActivityRef.key,
            userId: user.uid,
            userName: userData.name,
            userAvatar: userData.avatarUrl,
            action: 'completed' as const,
            photoUrl: photoUrl,
            challengeText: `${pushupCount} Flessioni`,
            createdAt: serverTimestamp(),
        };

        const updatePromise = set(newActivityRef, newActivityData);

        await Promise.all([transactionResult, updatePromise]);
        
        toast({
            title: 'Sfida completata!',
            description: 'La tua attività è stata registrata con successo.',
            duration: 3000,
        });
        
        setMainPhoto(null);
        setReactionPhoto(null);
        setPhotoStep('main');
        setFacingMode('environment');

    } catch (error) {
        console.error("Upload error:", error);
        toast({
            variant: 'destructive',
            title: 'Errore di caricamento',
            description: 'Non è stato possibile caricare la tua foto. Riprova.',
        });
    } finally {
        setIsUploading(false);
    }
};

  const handleSkip = () => {
    if (!userDocRef || !db || !userData || !user) return;
    
    runTransaction(userDocRef, (currentData: UserProfile | null) => {
      if (currentData === null) return currentData;
      return {
        ...currentData,
        lastResponseTimestamp: serverTimestamp(),
        streak: 0,
      }
    });
    
    toast({
      title: 'Risposta salvata',
      description: 'Peccato! La tua streak è stata resettata. Ci vediamo alla prossima sfida.',
      duration: 3000,
    });
  };

  const handleTestSubmit = async () => {
    if (!userDocRef || !userData || !db) return;

    setIsUploading(true);
    toast({
        title: 'Invio test in corso...',
        description: 'Creazione di un\'attività di test nel feed.',
    });

    try {
        const photoUrl = PlaceHolderImages[0]?.imageUrl || 'https://placehold.co/600x800';

        const transactionResult = runTransaction(userDocRef, (currentData: UserProfile | null) => {
            if (currentData === null) return currentData;
            const lastResponseDate = currentData.lastResponseTimestamp ? new Date(currentData.lastResponseTimestamp) : null;
            let newStreak = currentData.streak || 0;
            if (lastResponseDate && isYesterday(lastResponseDate)) {
                newStreak = newStreak + 1;
            } else if (!lastResponseDate || !isToday(lastResponseDate)) {
                newStreak = 1;
            }
            return {
                ...currentData,
                lastResponseTimestamp: serverTimestamp(),
                score: (currentData.score || 0) + 1,
                streak: newStreak,
            };
        });

        const activityCollectionRef = ref(db, 'activities');
        const newActivityRef = push(activityCollectionRef);
        
        const newActivityData = {
            id: newActivityRef.key,
            userId: user.uid,
            userName: userData.name,
            userAvatar: userData.avatarUrl,
            action: 'completed' as const,
            photoUrl: photoUrl,
            challengeText: `${pushupCount} Flessioni (Test)`,
            createdAt: serverTimestamp(),
        };

        const updatePromise = set(newActivityRef, newActivityData);

        await Promise.all([transactionResult, updatePromise]);
        
        toast({
            title: 'Test completato!',
            description: 'L\'attività di test è stata aggiunta al feed.',
            duration: 3000,
        });

    } catch (error) {
        console.error("Test submit error:", error);
        toast({
            variant: 'destructive',
            title: 'Errore nel test',
            description: 'Non è stato possibile creare l\'attività di test.',
        });
    } finally {
        setIsUploading(false);
    }
  };


  if (hasRespondedToday) {
     return (
        <div className="h-[calc(100svh-10rem)] flex flex-col justify-center items-center text-center p-4 animate-scale-in">
          <h3 className="text-2xl font-bold text-foreground">Ben fatto!</h3>
          <p className="text-muted-foreground mt-2 mb-4">
            Torna domani per la prossima sfida.
          </p>
          <Countdown />
        </div>
      );
  }

  if (cameraOpen) {
    return (
      <div className="fixed inset-0 z-20 bg-background flex flex-col justify-center items-center p-4">
        <div className="relative w-full max-w-lg aspect-[4/3] rounded-lg border bg-muted overflow-hidden flex items-center justify-center">
            <video 
                ref={videoRef} 
                className={cn(
                    "h-full w-full object-cover transition-opacity duration-300",
                    isInitializingCamera ? 'opacity-0' : 'opacity-100',
                )}
                autoPlay 
                muted 
                playsInline 
            />
            {isInitializingCamera && (
                 <div className="absolute flex flex-col items-center gap-2 text-foreground">
                    <Loader2 className="h-8 w-8 animate-spin" />
                    <p className="text-sm">Inizializzazione fotocamera...</p>
                 </div>
            )}
             {photoStep === 'reaction' && countdown > 0 && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                    <p className="text-white text-8xl font-bold">{countdown}</p>
                </div>
            )}
             {hasCameraPermission && photoStep === 'main' && (
                <Button
                    variant="outline"
                    size="icon"
                    onClick={handleFlipCamera}
                    className="absolute bottom-4 right-4 rounded-full bg-background/50 backdrop-blur-sm hover:bg-background/70"
                    disabled={isInitializingCamera}
                >
                    <SwitchCamera className="h-5 w-5" />
                </Button>
            )}
        </div>

        {hasCameraPermission === false && (
          <Alert variant="destructive" className="mt-4 max-w-lg">
            <AlertTitle>Accesso alla fotocamera negato</AlertTitle>
            <AlertDescription>
              Per favore consenti l'accesso alla fotocamera per usare questa funzione. Puoi dover ricaricare la pagina dopo aver concesso i permessi.
            </AlertDescription>
          </Alert>
        )}
        <div className="flex items-center justify-center w-full mt-6">
           <div className="flex items-center gap-4">
              <Button variant="outline" size="lg" onClick={() => setCameraOpen(false)}>
                <X className="mr-2 h-5 w-5" /> Annulla
              </Button>
              <Button onClick={takePhoto} className="h-16 w-16 rounded-full" disabled={!hasCameraPermission || isInitializingCamera || (photoStep === 'reaction' && countdown > 0)}>
                <Camera className="h-8 w-8" />
              </Button>
               <div className="w-[88px]"></div>
           </div>
        </div>
        <canvas ref={canvasRef} className="hidden"></canvas>
      </div>
    );
  }

  if (mainPhoto && reactionPhoto) {
    return (
      <div className="h-[calc(100svh-10rem)] flex flex-col justify-center items-center text-center p-4">
        <div className="relative w-full max-w-sm rounded-lg mb-4 aspect-[4/3] object-cover border overflow-hidden">
            <img src={mainPhoto} alt="Challenge proof" className="w-full h-full object-cover" />
            <img src={reactionPhoto} alt="Reaction" className="absolute top-4 left-4 w-1/4 h-1/4 object-cover rounded-md border-2 border-background" />
        </div>
        <p className="mb-6 font-semibold text-lg">Inviare questa foto come prova?</p>
        <div className="grid grid-cols-2 gap-4 w-full max-w-xs">
          <Button variant="outline" onClick={resetPhotos} disabled={isUploading}>
            <RefreshCw className="mr-2 h-5 w-5" /> Rifai
          </Button>
          <Button onClick={uploadAndSubmit} disabled={isUploading}>
            {isUploading ? <><Loader2 className="mr-2 h-5 w-5 animate-spin" />Invio...</> : <><Send className="mr-2 h-5 w-5" /> Invia</>}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100svh-10rem)] flex flex-col justify-center items-center text-center p-4">
      <div className="mb-8">
        <p className="text-lg md:text-xl text-muted-foreground">Oggi devi fare:</p>
        <p className="text-6xl md:text-8xl font-bold text-foreground animate-scale-in">
          {pushupCount}
        </p>
        <p className="text-xl md:text-2xl font-semibold uppercase text-muted-foreground">Flessioni</p>
      </div>
       <p className="mb-6 font-semibold text-lg">Completa la sfida scattando una foto!</p>
       <div className="flex flex-col gap-4 w-full max-w-sm">
         <Button
            variant="default"
            className="h-14 text-lg font-bold"
            onClick={() => setCameraOpen(true)}
            disabled={isUploading}
          >
            <Check className="mr-2 h-6 w-6" />
            HO FATTO
          </Button>
          <Button
            variant="secondary"
            className="h-14 text-lg font-bold"
            onClick={handleSkip}
            disabled={isUploading}
          >
            <X className="mr-2 h-6 w-6" />
            NON HO FATTO
        </Button>
       </div>
       <div className="absolute bottom-4">
         <Button
            variant="link"
            className="text-muted-foreground"
            onClick={handleTestSubmit}
            disabled={isUploading}
        >
            <Beaker className="mr-2 h-4 w-4" />
            Test: Completa Sfida con Foto Placeholder
        </Button>
       </div>
    </div>
  );
}

function Countdown() {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const midnight = new Date();
      midnight.setHours(24, 0, 0, 0);
      const diff = midnight.getTime() - now.getTime();

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft(`${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <Card className="py-2 px-4 inline-block bg-muted">
      <p className="text-xl font-mono font-semibold text-center tabular-nums text-foreground">
        {timeLeft}
      </p>
    </Card>
  )
}

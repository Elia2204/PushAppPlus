'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Camera, Check, RefreshCw, Send, X, Loader2, SwitchCamera } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useFirestore, addDocumentNonBlocking, updateDocumentNonBlocking, useMemoFirebase } from '@/firebase';
import { doc, collection, Timestamp } from 'firebase/firestore';
import type { User as FirebaseUser } from 'firebase/auth';
import type { UserProfile } from '@/lib/types';
import { isToday, isYesterday } from 'date-fns';
import { getStorage, ref, uploadString, getDownloadURL } from 'firebase/storage';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

type ResponseViewProps = {
  user: FirebaseUser;
};

export default function ResponseButtons({ user, userData, pushupCount, hasRespondedToday }: { user: FirebaseUser, userData: UserProfile | null, pushupCount: number, hasRespondedToday: boolean}) {
  const [cameraOpen, setCameraOpen] = useState(false);
  const [photo, setPhoto] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isInitializingCamera, setIsInitializingCamera] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | undefined>(undefined);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { toast } = useToast();
  const firestore = useFirestore();
  const storage = getStorage();

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user?.uid]);

  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    // Stop any existing camera tracks when the component unmounts or camera is closed
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  useEffect(() => {
    const getCameraPermission = async () => {
      if (!cameraOpen) {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
        return;
      }
      
      // Stop previous stream if it exists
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

  const takePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        // Flip the image horizontally for a mirror effect only if using the front camera
        if (facingMode === 'user') {
          context.translate(video.videoWidth, 0);
          context.scale(-1, 1);
        }
        context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setPhoto(dataUrl);
      }
      setCameraOpen(false);
    }
  };

  const handleFlipCamera = () => {
    setFacingMode(prev => (prev === 'user' ? 'environment' : 'user'));
  }
  
  const uploadAndSubmit = async () => {
    if (!photo || !userDocRef || !userData || !firestore) return;

    setIsUploading(true);
    toast({
        title: 'Caricamento in corso...',
        description: 'La tua foto viene caricata, attendi.',
    });

    try {
        const storageRef = ref(storage, `challenges/${user.uid}/${new Date().toISOString()}.jpg`);
        await uploadString(storageRef, photo, 'data_url');
        const photoUrl = await getDownloadURL(storageRef);

        const userUpdateData: any = {
            lastResponseTimestamp: new Date(),
            score: (userData.score || 0) + 1,
            avatarUrl: userData.avatarUrl || `https://i.pravatar.cc/150?u=${user.uid}`
        };

        const lastResponseDate = userData.lastResponseTimestamp?.toDate();
        if (lastResponseDate && isYesterday(lastResponseDate)) {
            userUpdateData.streak = (userData.streak || 0) + 1;
        } else if (!lastResponseDate || !isToday(lastResponseDate)) {
            userUpdateData.streak = 1;
        }
        
        await updateDocumentNonBlocking(userDocRef, userUpdateData);
        
        // Create activity log
        if (firestore) {
            const activityCollection = collection(firestore, 'activities');
            addDocumentNonBlocking(activityCollection, {
                userId: user.uid,
                userName: userData.name,
                userAvatar: userData.avatarUrl || `https://i.pravatar.cc/150?u=${user.uid}`,
                action: 'completed',
                photoUrl: photoUrl,
                challengeText: `${pushupCount} Flessioni`,
                timestamp: Timestamp.now(),
            });
        }
        
        toast({
            title: 'Sfida completata!',
            description: 'La tua attività è stata registrata con successo.',
            duration: 3000,
        });
        
        setPhoto(null);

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
    if (!userDocRef || !firestore || !userData) return;
    
    // Update user stats
    updateDocumentNonBlocking(userDocRef, {
        lastResponseTimestamp: new Date(),
        streak: 0,
    });
    
    // Create activity log
    const activityCollection = collection(firestore, 'activities');
    addDocumentNonBlocking(activityCollection, {
        userId: user.uid,
        userName: userData.name,
        userAvatar: userData.avatarUrl,
        action: 'skipped',
        challengeText: `${pushupCount} Flessioni`,
        timestamp: Timestamp.now(),
    });
    
    toast({
      title: 'Risposta salvata',
      description: 'Peccato! Ci vediamo alla prossima sfida.',
      duration: 3000,
    });
  };

  if (cameraOpen) {
    return (
      <div className="fixed inset-0 z-20 bg-background flex flex-col justify-center items-center p-4">
        <div className="relative w-full max-w-lg aspect-[4/3] rounded-lg border bg-muted overflow-hidden flex items-center justify-center">
            <video 
                ref={videoRef} 
                className={cn(
                    "h-full w-full object-cover transition-opacity duration-300",
                    isInitializingCamera ? 'opacity-0' : 'opacity-100',
                    facingMode === 'user' && 'transform scale-x-[-1]'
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
             {hasCameraPermission && (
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
              <Button variant="ghost" size="lg" onClick={() => setCameraOpen(false)}>
                <X className="mr-2 h-5 w-5" /> Annulla
              </Button>
              <Button onClick={takePhoto} className="h-16 w-16 rounded-full" disabled={!hasCameraPermission || isInitializingCamera}>
                <Camera className="h-8 w-8" />
              </Button>
               <div className="w-[88px]"></div>
           </div>
        </div>
        <canvas ref={canvasRef} className="hidden"></canvas>
      </div>
    );
  }

  if (photo) {
    return (
      <div className="h-[calc(100svh-10rem)] flex flex-col justify-center items-center text-center p-4">
        <img src={photo} alt="Challenge proof" className="w-full max-w-sm rounded-lg mb-4 aspect-[4/3] object-cover" />
        <p className="mb-6 font-semibold text-lg">Inviare questa foto come prova?</p>
        <div className="grid grid-cols-2 gap-4 w-full max-w-xs">
          <Button variant="outline" onClick={() => setPhoto(null)} disabled={isUploading}>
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
      {!hasRespondedToday ? (
        <>
          <div className="mb-8">
            <p className="text-lg md:text-xl text-muted-foreground">Oggi devi fare:</p>
            <p className="text-8xl md:text-9xl font-bold text-foreground animate-scale-in">
              {pushupCount}
            </p>
            <p className="text-xl md:text-2xl font-semibold uppercase text-muted-foreground">Flessioni</p>
          </div>
           <p className="mb-6 font-semibold text-lg">Completa la sfida scattando una foto!</p>
           <div className="flex flex-col gap-4 w-full max-w-sm">
             <Button
                variant="default"
                className="bg-[#32CD32] hover:bg-[#28a428] text-white h-14 text-lg font-bold"
                onClick={() => setCameraOpen(true)}
              >
                <Camera className="mr-2 h-6 w-6" />
                HO FATTO
              </Button>
              <Button
                variant="secondary"
                className="bg-[#DC143C] hover:bg-[#b01030] text-white h-14 text-lg font-bold"
                onClick={handleSkip}
              >
                <X className="mr-2 h-6 w-6" />
                NON HO FATTO
            </Button>
           </div>
        </>
      ) : (
        <div className="animate-scale-in">
          <h3 className="text-2xl font-bold text-foreground">Ben fatto!</h3>
          <p className="text-muted-foreground mt-2 mb-4">
            Torna domani per la prossima sfida.
          </p>
          <Countdown />
        </div>
      )}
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
    <Card className="py-2 px-4 inline-block bg-accent">
      <p className="text-xl font-mono font-semibold text-center tabular-nums text-accent-foreground">
        {timeLeft}
      </p>
    </Card>
  )
}

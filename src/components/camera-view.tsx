'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import type { User as FirebaseUser } from 'firebase/auth';
import { ChevronLeft, Camera, RefreshCcw, Loader2, Send } from 'lucide-react';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { completeChallenge } from '@/lib/actions';
import { useFirestore, useStorage } from '@/firebase';

interface CameraViewProps {
  user: FirebaseUser;
  challengeText: string;
  onBack: () => void;
}

export default function CameraView({ user, challengeText, onBack }: CameraViewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const db = useFirestore();
  const storage = useStorage();

  useEffect(() => {
    let stream: MediaStream;

    const getCameraPermission = async () => {
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            throw new Error("Camera API not available in this browser.");
        }
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setHasCameraPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Accesso Fotocamera Negato',
          description: 'Per favore, abilita i permessi per la fotocamera nelle impostazioni del browser.',
        });
      }
    };

    getCameraPermission();

    return () => {
      // Cleanup: stop all tracks on the stream when the component unmounts.
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [toast]);

  const takePhoto = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;

    // Set canvas dimensions to match video stream
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext('2d');
    if (context) {
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg');
      setPhoto(dataUrl);
    }
  }, []);

  const resetPhoto = () => {
    setPhoto(null);
  };

  const handleSubmit = async () => {
    if (!photo || !user || isSubmitting) return;
    setIsSubmitting(true);

    try {
        await completeChallenge({
            photoDataUrl: photo,
            user,
            challengeText,
            db,
            storage
        });
        
        toast({
            title: 'Successo!',
            description: 'La tua prova è stata inviata. Punti e streak aggiornati!',
        });
        
        // After successful submission, we cannot go back to the camera view.
        // We call onBack which will set the state in the parent, hiding this component.
        // The parent will then re-render and show the "completed today" message.
        onBack();

    } catch (error) {
        console.error("Submission failed:", error);
        toast({
            variant: 'destructive',
            title: 'Invio Fallito',
            description: 'Impossibile inviare la prova. Riprova.',
        });
    } finally {
        setIsSubmitting(false);
    }
  };


  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <header className="fixed top-0 left-0 right-0 z-10 flex items-center h-16 px-4 bg-background/80 backdrop-blur-sm border-b border-border">
        <Button variant="ghost" size="icon" onClick={onBack} disabled={isSubmitting}>
          <ChevronLeft className="h-6 w-6" />
        </Button>
        <h1 className="text-xl font-bold text-center w-full">
          Scatta una Foto Prova
        </h1>
        <div className="w-10"></div> {/* Spacer */}
      </header>

      <main className="flex-1 flex flex-col items-center justify-center w-full px-4 pt-16">
        <div className="w-full max-w-md aspect-video rounded-lg overflow-hidden bg-muted relative shadow-lg">
          {photo ? (
            <img src={photo} alt="Challenge proof" className="w-full h-full object-cover" />
          ) : (
            <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
          )}
          <canvas ref={canvasRef} className="hidden" />
        </div>

        {hasCameraPermission === false && (
            <Alert variant="destructive" className="mt-4 max-w-md">
              <AlertTitle>Accesso Fotocamera Richiesto</AlertTitle>
              <AlertDescription>
                Abilita i permessi della fotocamera per usare questa funzione. Potrebbe essere necessario ricaricare la pagina.
              </AlertDescription>
            </Alert>
        )}
      </main>

      <footer className="fixed bottom-0 left-0 right-0 w-full p-4 bg-background/80 backdrop-blur-sm border-t border-border">
        <div className="flex items-center justify-center gap-4 max-w-md mx-auto">
          {photo ? (
            <>
              <Button variant="outline" size="lg" className="flex-1" onClick={resetPhoto} disabled={isSubmitting}>
                <RefreshCcw className="mr-2 h-5 w-5" /> Scatta di Nuovo
              </Button>
              <Button size="lg" className="flex-1 bg-green-600 hover:bg-green-700" onClick={handleSubmit} disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Send className="mr-2 h-5 w-5" />}
                Invia Prova
              </Button>
            </>
          ) : (
            <Button size="lg" className="h-16 w-16 rounded-full" onClick={takePhoto} disabled={hasCameraPermission !== true}>
              <Camera className="h-7 w-7" />
            </Button>
          )}
        </div>
      </footer>
    </div>
  );
}

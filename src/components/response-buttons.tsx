'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

export default function ResponseButtons() {
  const [responded, setResponded] = useState<'idle' | 'completed' | 'skipped'>('idle');
  const { toast } = useToast();

  const handleResponse = (response: 'completed' | 'skipped') => {
    setResponded(response);
    toast({
      title: 'Risposta salvata!',
      description: `Hai registrato la tua attività.`,
      duration: 3000,
    });
  };

  return (
    <Card className="overflow-hidden shadow-lg bg-secondary/30 border-secondary">
      <CardHeader>
        <CardTitle className="text-center text-2xl md:text-3xl font-semibold">
          Hai completato l'attività di oggi?
        </CardTitle>
      </CardHeader>
      <CardContent>
        {responded === 'idle' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button
              className="h-32 md:h-40 text-3xl md:text-4xl font-bold transition-transform duration-200 hover:scale-105"
              onClick={() => handleResponse('completed')}
            >
              <Check className="mr-4 h-10 w-10" />
              FATTO
            </Button>
            <Button
              variant="destructive"
              className="h-32 md:h-40 text-3xl md:text-4xl font-bold transition-transform duration-200 hover:scale-105"
              onClick={() => handleResponse('skipped')}
            >
              <X className="mr-4 h-10 w-10" />
              NON FATTO
            </Button>
          </div>
        ) : (
          <div className="text-center py-10 animate-scale-in">
            <h3 className="text-2xl font-bold text-primary">Grazie!</h3>
            <p className="text-muted-foreground mt-2">
              La tua risposta è stata registrata. Ci vediamo alla prossima notifica!
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

'use client';
import { Card } from '@/components/ui/card';
import { FileCode } from 'lucide-react';

export default function Feed() {
  return (
    <div className="text-center py-8">
       <div className="inline-block bg-muted rounded-full p-4 mb-4">
          <FileCode className="h-8 w-8 text-muted-foreground" />
      </div>
      <h3 className="text-xl font-semibold">Feed in costruzione</h3>
      <p className="text-muted-foreground mt-2">
        Stiamo lavorando per migliorare questa sezione. Torna presto!
      </p>
    </div>
  );
}

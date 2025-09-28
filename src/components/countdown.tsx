'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';

export default function Countdown({ expiryTimestamp }: { expiryTimestamp: Date }) {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date();
      const diff = expiryTimestamp.getTime() - now.getTime();

      if (diff <= 0) {
        setTimeLeft('00:00:00');
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft(`${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`);
    };

    calculateTimeLeft(); // Initial calculation
    const timer = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(timer);
  }, [expiryTimestamp]);

  return (
    <Card className="py-2 px-4 inline-block bg-muted">
      <p className="text-xl font-mono font-semibold text-center tabular-nums text-foreground">
        {timeLeft}
      </p>
    </Card>
  );
}

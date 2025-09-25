'use client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { CheckCircle2, XCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { it } from 'date-fns/locale';
import { Activity } from '@/lib/types';

const staticFeedItems: Activity[] = [
    { id: '1', userId: '1', userName: 'Andrea', userAvatar: `https://i.pravatar.cc/150?u=andrea`, action: 'completed', timestamp: new Date(Date.now() - 1000 * 60 * 5) },
    { id: '2', userId: '2', userName: 'Beatrice', userAvatar: `https://i.pravatar.cc/150?u=beatrice`, action: 'completed', timestamp: new Date(Date.now() - 1000 * 60 * 12) },
    { id: '3', userId: '3', userName: 'Carlo', userAvatar: `https://i.pravatar.cc/150?u=carlo`, action: 'skipped', timestamp: new Date(Date.now() - 1000 * 60 * 30) },
    { id: '4', userId: '4', userName: 'Diana', userAvatar: `https://i.pravatar.cc/150?u=diana`, action: 'completed', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2) },
];

export default function Feed() {
  const feedItems = staticFeedItems;

  return (
    <Card className="shadow-lg bg-background/50 border-border/50">
      <CardHeader>
        <CardTitle>Feed Amici</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-4">
          {feedItems.map((item) => (
            <li key={item.id} className="flex items-center space-x-4 p-3 bg-background/40 rounded-lg">
              <Avatar>
                <AvatarImage src={item.userAvatar} alt={item.userName} data-ai-hint="person portrait"/>
                <AvatarFallback>{item.userName.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="font-medium">
                  {item.userName}{' '}
                  <span className="font-normal text-muted-foreground">
                    {item.action === 'completed' ? 'ha completato.' : 'non ha completato.'}
                  </span>
                </p>
                <p className="text-sm text-muted-foreground">
                  {formatDistanceToNow(item.timestamp, { addSuffix: true, locale: it })}
                </p>
              </div>
              {item.action === 'completed' ? (
                <CheckCircle2 className="h-6 w-6 text-green-500" />
              ) : (
                <XCircle className="h-6 w-6 text-destructive" />
              )}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

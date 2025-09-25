import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { feedItems } from '@/lib/data';
import { CheckCircle2, XCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { it } from 'date-fns/locale';

export default function Feed() {
  return (
    <Card className="shadow-lg bg-secondary/30 border-secondary">
      <CardHeader>
        <CardTitle>Feed Amici</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-4">
          {feedItems.map((item) => (
            <li key={item.id} className="flex items-center space-x-4 p-3 bg-background/40 rounded-lg">
              <Avatar>
                <AvatarImage src={item.user.avatarUrl} alt={item.user.name} data-ai-hint="person portrait"/>
                <AvatarFallback>{item.user.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="font-medium">
                  {item.user.name}{' '}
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

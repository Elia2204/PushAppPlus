import { User, FeedItem } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const getImage = (id: string) => PlaceHolderImages.find(img => img.id === id)?.imageUrl || '';

export const users: User[] = [
  { id: '1', name: 'Andrea', avatarUrl: getImage('andrea-avatar'), score: 23 },
  { id: '2', name: 'Beatrice', avatarUrl: getImage('beatrice-avatar'), score: 21 },
  { id: '3', name: 'Carlo', avatarUrl: getImage('carlo-avatar'), score: 18 },
  { id: '4', name: 'Diana', avatarUrl: getImage('diana-avatar'), score: 25 },
  { id: '5', name: 'Elena', avatarUrl: getImage('elena-avatar'), score: 15 },
  { id: '6', name: 'Fabio', avatarUrl: getImage('fabio-avatar'), score: 22 },
];

export const feedItems: FeedItem[] = [
  {
    id: '1',
    user: users[1], // Beatrice
    action: 'completed',
    timestamp: new Date(Date.now() - 1000 * 60 * 5), // 5 minutes ago
  },
  {
    id: '2',
    user: users[3], // Diana
    action: 'completed',
    timestamp: new Date(Date.now() - 1000 * 60 * 22), // 22 minutes ago
  },
  {
    id: '3',
    user: users[0], // Andrea
    action: 'skipped',
    timestamp: new Date(Date.now() - 1000 * 60 * 45), // 45 minutes ago
  },
  {
    id: '4',
    user: users[5], // Fabio
    action: 'completed',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
  },
  {
    id: '5',
    user: users[2], // Carlo
    action: 'completed',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4), // 4 hours ago
  },
    {
    id: '6',
    user: users[4], // Elena
    action: 'skipped',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 8), // 8 hours ago
  },
];

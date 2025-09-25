export type User = {
  id: string;
  name: string;
  avatarUrl: string;
  score: number;
};

export type FeedItem = {
  id: string;
  user: Pick<User, 'name' | 'avatarUrl'>;
  action: 'completed' | 'skipped';
  timestamp: Date;
};

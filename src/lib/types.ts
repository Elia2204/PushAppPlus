export type UserProfile = {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  score: number;
  streak: number;
  lastResponseTimestamp?: number;
};

export type Activity = {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  action: 'completed' | 'skipped';
  photoUrl?: string; // Optional, only for 'completed'
  challengeText: string;
  createdAt: number;
};

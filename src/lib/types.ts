export type ActivityChoice = 'Ciclismo' | 'Corsa' | 'Flessioni' | 'Sci';
export type League = 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'Diamond';

export type UserProfile = {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  score: number;
  streak: number;
  lastResponseTimestamp?: number;
  activity?: ActivityChoice;
  league?: League;
};

export type Comment = {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  text: string;
  createdAt: number;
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
  likes?: { [key: string]: boolean };
  comments?: { [key: string]: Comment };
};

export type Friendship = {
  [key: string]: boolean;
};

    
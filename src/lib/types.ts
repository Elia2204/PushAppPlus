export type ActivityChoice = 'Ciclismo' | 'Corsa' | 'Flessioni' | 'Sci';
export type League = 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'Diamond' | 'Master';

export type UserProfile = {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  score: number;
  streak: number;
  activity?: ActivityChoice | null; // Can be null for new users
  league?: League;
  lastResponseTimestamp?: number;
};

export type Comment = {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  text: string;
  createdAt: any; // Firestore Timestamp
};

export type Like = {
  userId: string;
  createdAt: any; // Firestore Timestamp
}

export type Activity = {
  id:string;
  userId: string;
  userName: string;
  userAvatar: string;
  action: 'completed' | 'skipped';
  photoUrl?: string; // Optional, only for 'completed'
  challengeText: string;
  createdAt: any; // Firestore Timestamp
  likesCount?: number;
  commentsCount?: number;
};

export type Friendship = {
  [key: string]: boolean;
};

    
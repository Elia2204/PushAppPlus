import { Timestamp } from "firebase/firestore";

export type UserProfile = {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  score: number;
  streak: number;
  lastResponseTimestamp?: Timestamp;
};

export type Activity = {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  action: 'completed';
  photoUrl: string;
  challengeText: string;
  timestamp: Timestamp;
};

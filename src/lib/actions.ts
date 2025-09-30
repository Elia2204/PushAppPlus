'use server';

import { ref as storageRef, uploadString, getDownloadURL } from 'firebase/storage';
import { doc, runTransaction, addDoc, collection, serverTimestamp, increment, writeBatch } from 'firebase/firestore';
import { v4 as uuidv4 } from 'uuid';
import type { User as FirebaseUser } from 'firebase/auth';
import type { FirebaseStorage } from 'firebase/storage';
import type { Firestore } from 'firebase/firestore';
import type { UserProfile } from './types';
import { LEAGUES } from '@/components/leagues/league-data';

interface CompleteChallengeParams {
  photoDataUrl: string;
  user: FirebaseUser;
  challengeText: string;
  storage: FirebaseStorage;
  db: Firestore;
}

const POINTS_PER_CHALLENGE = 10;

export async function completeChallenge({ photoDataUrl, user, challengeText, storage, db }: CompleteChallengeParams): Promise<void> {
  try {
    const photoId = uuidv4();
    const filePath = `challenges/${user.uid}/${photoId}.jpg`;
    const imageRef = storageRef(storage, filePath);
    
    const uploadResult = await uploadString(imageRef, photoDataUrl, 'data_url');
    const photoUrl = await getDownloadURL(uploadResult.ref);

    const userRef = doc(db, `users/${user.uid}`);
    const activitiesColRef = collection(db, 'activities');

    await runTransaction(db, async (transaction) => {
      const userDoc = await transaction.get(userRef);
      if (!userDoc.exists()) {
        throw new Error("User document does not exist!");
      }

      const userData = userDoc.data() as UserProfile;
      const now = Date.now();
      const lastResponse = userData.lastResponseTimestamp || 0;
      const oneDay = 24 * 60 * 60 * 1000;
      const isConsecutive = (now - lastResponse) < (2 * oneDay);

      const newScore = (userData.score || 0) + POINTS_PER_CHALLENGE;
      const currentLeagueIndex = LEAGUES.findIndex(l => l.name === userData.league);
      let newLeague = userData.league;

      if (currentLeagueIndex < LEAGUES.length - 1) {
        const nextLeague = LEAGUES[currentLeagueIndex + 1];
        if (newScore >= nextLeague.minScore) {
          newLeague = nextLeague.name;
        }
      }
      
      transaction.update(userRef, {
        score: newScore,
        streak: isConsecutive ? (userData.streak || 0) + 1 : 1,
        lastResponseTimestamp: now,
        league: newLeague,
      });

      const newActivityData = {
        userId: user.uid,
        userName: user.displayName || 'Utente Anonimo',
        userAvatar: user.photoURL || `https://i.pravatar.cc/150?u=${user.uid}`,
        action: 'completed' as const,
        photoUrl: photoUrl,
        challengeText: challengeText,
        createdAt: serverTimestamp(),
        likesCount: 0,
        commentsCount: 0,
      };

      // In Firestore, we use `addDoc` on a collection reference which is done outside the transaction's `set/update/delete` methods
      // but we create a new doc ref inside the transaction scope to ensure atomicity
      const newActivityRef = doc(collection(db, "activities"));
      transaction.set(newActivityRef, newActivityData);
    });

  } catch (error) {
    console.error('Failed to complete challenge:', error);
    throw new Error('Failed to process the challenge completion.');
  }
}

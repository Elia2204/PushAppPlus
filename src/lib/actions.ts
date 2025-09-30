'use server';

import { ref as storageRef, uploadString, getDownloadURL } from 'firebase/storage';
import { ref as databaseRef, runTransaction, push, set, serverTimestamp } from 'firebase/database';
import { v4 as uuidv4 } from 'uuid';
import type { User as FirebaseUser } from 'firebase/auth';
import type { FirebaseStorage } from 'firebase/storage';
import type { Database } from 'firebase/database';
import type { UserProfile } from './types';
import { LEAGUES } from '@/components/leagues/league-data';

interface CompleteChallengeParams {
  photoDataUrl: string;
  user: FirebaseUser;
  challengeText: string;
  storage: FirebaseStorage;
  db: Database;
}

// Determines the points awarded for completing a challenge.
const POINTS_PER_CHALLENGE = 10;

/**
 * Handles the complete process of a user submitting proof for a challenge.
 * 1. Uploads the photo to Firebase Storage.
 * 2. Creates a new activity record in the Realtime Database.
 * 3. Updates the user's score, streak and league in a single transaction.
 */
export async function completeChallenge({ photoDataUrl, user, challengeText, storage, db }: CompleteChallengeParams): Promise<void> {
  try {
    // 1. Upload Photo to Storage
    const photoId = uuidv4();
    const filePath = `challenges/${user.uid}/${photoId}.jpg`;
    const imageRef = storageRef(storage, filePath);
    
    // Upload the base64 string
    const uploadResult = await uploadString(imageRef, photoDataUrl, 'data_url');
    const photoUrl = await getDownloadURL(uploadResult.ref);

    // 2. Create Activity Record
    const activitiesRef = databaseRef(db, 'activities');
    const newActivityRef = push(activitiesRef);
    
    await set(newActivityRef, {
      id: newActivityRef.key,
      userId: user.uid,
      userName: user.displayName || 'Utente Anonimo',
      userAvatar: user.photoURL || `https://i.pravatar.cc/150?u=${user.uid}`,
      action: 'completed',
      photoUrl: photoUrl,
      challengeText: challengeText,
      createdAt: serverTimestamp(),
    });

    // 3. Update User Score and Streak
    const userRef = databaseRef(db, `users/${user.uid}`);
    
    await runTransaction(userRef, (currentData: UserProfile | null) => {
        if (currentData) {
            const now = Date.now();
            const lastResponse = currentData.lastResponseTimestamp || 0;
            const oneDay = 24 * 60 * 60 * 1000;
            const isConsecutive = (now - lastResponse) < (2 * oneDay); // Allow up to 48 hours for consecutive days

            const newScore = (currentData.score || 0) + POINTS_PER_CHALLENGE;

            // Check for league promotion
            const currentLeagueIndex = LEAGUES.findIndex(l => l.name === currentData.league);
            let newLeague = currentData.league;

            if (currentLeagueIndex < LEAGUES.length - 1) {
              const nextLeague = LEAGUES[currentLeagueIndex + 1];
              if (newScore >= nextLeague.minScore) {
                newLeague = nextLeague.name;
              }
            }
            
            return {
                ...currentData,
                score: newScore,
                streak: isConsecutive ? (currentData.streak || 0) + 1 : 1,
                lastResponseTimestamp: now,
                league: newLeague,
            };
        }
        return currentData; // Abort transaction if user data doesn't exist
    });

  } catch (error) {
    console.error('Failed to complete challenge:', error);
    // Re-throw the error to be caught by the calling function in the component
    throw new Error('Failed to process the challenge completion.');
  }
}

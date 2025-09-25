'use client';
import {
  Auth,
  signInAnonymously,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  updateProfile,
  AuthError,
  OAuthCredential
} from 'firebase/auth';

type ErrorCallback = (error: AuthError & { credential?: OAuthCredential }) => void;

/** Initiate anonymous sign-in (non-blocking). */
export function initiateAnonymousSignIn(authInstance: Auth, onError?: ErrorCallback): void {
  signInAnonymously(authInstance).catch(error => {
    console.error("Anonymous sign-in error", error);
    onError?.(error);
  });
}

/** Initiate email/password sign-up (non-blocking). */
export function initiateEmailSignUp(authInstance: Auth, email: string, password: string, name: string, onError?: ErrorCallback): void {
  createUserWithEmailAndPassword(authInstance, email, password)
    .then(userCredential => {
      // After creating the user, update their profile with the name.
      if (userCredential.user) {
        return updateProfile(userCredential.user, { displayName: name });
      }
    })
    .catch(error => {
       console.error("Email sign-up error", error);
       onError?.(error);
    });
}

/** Initiate email/password sign-in (non-blocking). */
export function initiateEmailSignIn(authInstance: Auth, email: string, password: string, onError?: ErrorCallback): void {
  signInWithEmailAndPassword(authInstance, email, password).catch(error => {
    console.error("Email sign-in error", error);
    onError?.(error);
  });
}

/** Initiate Google sign-in (non-blocking). */
export function initiateGoogleSignIn(authInstance: Auth, onError?: ErrorCallback): void {
    const provider = new GoogleAuthProvider();
    signInWithPopup(authInstance, provider)
      .catch(error => {
        // Handle account exists with different credential error
        if (error.code === 'auth/account-exists-with-different-credential') {
            const credential = GoogleAuthProvider.credentialFromError(error);
            // Pass both the error and the credential to the callback
            onError?.({ ...error, credential });
        } else {
            console.error("Google sign-in error", error);
            onError?.(error);
        }
    });
}

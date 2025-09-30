'use-client';

import { firebaseConfig } from '@/firebase/config';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, collection, doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, addDoc, writeBatch, runTransaction, query, where, orderBy, limit, serverTimestamp, increment } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const FIRESTORE_DATABASE_ID = 'data0ne';

let firebaseApp: FirebaseApp;
if (getApps().length) {
    firebaseApp = getApp();
} else {
    firebaseApp = initializeApp(firebaseConfig);
}

const auth = getAuth(firebaseApp);
const firestore = getFirestore(firebaseApp, FIRESTORE_DATABASE_ID);
const storage = getStorage(firebaseApp);

export { 
    firebaseApp, 
    auth, 
    firestore, 
    storage,
    collection, 
    doc, 
    getDoc, 
    getDocs, 
    setDoc, 
    updateDoc, 
    deleteDoc, 
    addDoc, 
    writeBatch, 
    runTransaction, 
    query, 
    where, 
    orderBy, 
    limit, 
    serverTimestamp, 
    increment
};

export * from './provider';
export * from './client-provider';
export * from './firestore/use-firestore-query';
export * from './firestore/use-firestore-document';
export * from './errors';
export * from './error-emitter';
export * from './auth/use-user';

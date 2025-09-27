'use client';
    
import { set, update, push, ref, DatabaseReference, serverTimestamp, remove } from 'firebase/database';

// DEPRECATED - prefer using direct SDK calls with await
export function setRtdbNonBlocking(dbRef: DatabaseReference, data: any) {
  set(dbRef, data).catch(error => {
    console.error("RealtimeDB Error (set):", error, "at path:", dbRef.toString());
    // Potentially emit a global error here if needed
  });
}

// DEPRECATED - prefer using direct SDK calls with await
export function updateRtdbNonBlocking(dbRef: DatabaseReference, data: any) {
  update(dbRef, data).catch(error => {
    console.error("RealtimeDB Error (update):", error, "at path:", dbRef.toString());
  });
}

// DEPRECATED - prefer using direct SDK calls with await
export function pushRtdbNonBlocking(dbRef: DatabaseReference, data: any) {
  try {
    const newRef = push(dbRef, data);
    return newRef;
  } catch (error) {
    console.error("RealtimeDB Error (push):", error, "at path:", dbRef.toString());
    return null;
  }
}

// DEPRECATED - prefer using direct SDK calls with await
export function removeRtdbNonBlocking(dbRef: DatabaseReference) {
    remove(dbRef).catch(error => {
        console.error("RealtimeDB Error (remove):", error, "at path:", dbRef.toString());
    });
}

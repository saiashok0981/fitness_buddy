import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { getFirestore, collection, addDoc, query, where, getDocs } from 'firebase/firestore';
import { getMessaging, getToken } from 'firebase/messaging';

// Replace with your Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyDW8T8JceYg_rhqpaE73pX_9gK7QDOATOo",
  authDomain: "fitness-buddy-2694a.firebaseapp.com",
  projectId: "fitness-buddy-2694a",
  storageBucket: "fitness-buddy-2694a.firebasestorage.app",
  messagingSenderId: "334769173055",
  appId: "1:334769173055:web:27b5a2f77d0205c117be8a"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const messaging = getMessaging(app);

// Real Firebase Service
export const FirebaseService = {
  // Auth methods
  signUp: async (email, password) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    return { uid: userCredential.user.uid, email: userCredential.user.email };
  },
  
  signIn: async (email, password) => {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return { uid: userCredential.user.uid, email: userCredential.user.email };
  },
  
  signOut: async () => {
    await signOut(auth);
  },
  
  // Firestore methods
  saveCheckIn: async (userId, date) => {
    await addDoc(collection(db, 'checkIns'), {
      userId,
      date: date.toISOString().split('T')[0],
      timestamp: new Date()
    });
  },
  
  getCheckIns: async (userId) => {
    const q = query(collection(db, 'checkIns'), where('userId', '==', userId));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => doc.data().date);
  },
  
  // Cloud Messaging
  requestNotificationPermission: async () => {
    try {
      const token = await getToken(messaging, {
        vapidKey: 'YOUR_VAPID_KEY' // Get from Firebase Console
      });
      console.log('FCM Token:', token);
      return true;
    } catch (err) {
      console.error('Notification permission denied', err);
      return false;
    }
  }
};
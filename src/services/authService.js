import { initializeApp, getApp, getApps } from 'firebase/app';
import { 
  initializeAuth, 
  getAuth, 
  getReactNativePersistence,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  onAuthStateChanged
} from 'firebase/auth';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';
import { 
  collection, 
  deleteDoc, 
  doc, 
  getDoc, 
  getDocs, 
  getFirestore, 
  initializeFirestore, 
  serverTimestamp, 
  setDoc,
  query,
  orderBy,
} from 'firebase/firestore';

function getFirebaseConfig() {
  const apiKey = process.env.EXPO_PUBLIC_FIREBASE_API_KEY;
  const authDomain = process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN;
  const projectId = process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID;
  const storageBucket = process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET;
  const messagingSenderId = process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID;
  const appId = process.env.EXPO_PUBLIC_FIREBASE_APP_ID;

  if (!apiKey || !projectId || !appId) return null;

  return {
    apiKey,
    authDomain,
    projectId,
    storageBucket,
    messagingSenderId,
    appId,
  };
}

function getFirebaseApp() {
  try {
    if (getApps().length === 0) {
      const cfg = getFirebaseConfig();
      if (!cfg) {
        throw new Error('Firebase not configured. Set EXPO_PUBLIC_FIREBASE_* env vars.');
      }
      const app = initializeApp(cfg);
      if (!app) {
        throw new Error('Failed to initialize Firebase app');
      }
      return app;
    }
    const app = getApp();
    if (!app) {
      throw new Error('Firebase app instance is null');
    }
    return app;
  } catch (e) {
    console.error('Error getting Firebase app:', e);
    throw e;
  }
}

// Lazy initialization of Auth to avoid race conditions
let cachedAuth = null;

function getFirebaseAuth() {
  // Return cached auth if available
  if (cachedAuth) {
    return cachedAuth;
  }

  // Start initialization
  try {
    const app = getFirebaseApp();
    if (!app) {
      throw new Error('Firebase app not initialized');
    }

    // In React Native with Expo, we MUST use initializeAuth with persistence
    // explicitly to avoid the "Component auth has not been registered" error
    try {
      cachedAuth = initializeAuth(app, {
        persistence: getReactNativePersistence(ReactNativeAsyncStorage),
      });
      console.log('Firebase Auth initialized with AsyncStorage');
      return cachedAuth;
    } catch (e) {
      const errorMessage = e.message || '';
      const errorCode = e.code || '';
      
      // Check if auth is already initialized
      if (errorCode === 'auth/already-initialized' || errorMessage.includes('already-initialized')) {
        // If already initialized, it's safe to call getAuth()
        try {
          cachedAuth = getAuth(app);
          console.log('Firebase Auth already initialized, using existing instance');
          return cachedAuth;
        } catch (getAuthError) {
          console.error('getAuth() failed after already-initialized error:', getAuthError);
          throw e; // Re-throw original error
        }
      } 
      // Check for "not registered" error - this usually means Firebase modules aren't loaded
      else if (errorMessage.includes('not been registered') || errorMessage.includes('Component auth')) {
        console.warn('Auth component not registered yet, trying getAuth() as fallback...');
        // Try getAuth as fallback - sometimes it works even if initializeAuth fails
        try {
          cachedAuth = getAuth(app);
          console.log('Firebase Auth initialized via getAuth() fallback');
          return cachedAuth;
        } catch (fallbackError) {
          console.error('Fallback getAuth() also failed:', fallbackError);
          // This is a critical error - Firebase Auth isn't properly set up
          throw new Error(`Firebase Auth component not registered. Please ensure Firebase SDK is properly installed and configured. Original error: ${errorMessage}`);
        }
      } 
      else {
        console.error('Failed to initialize Firebase Auth:', e);
        // Try getAuth as last resort
        try {
          cachedAuth = getAuth(app);
          console.log('Using getAuth() as fallback');
          return cachedAuth;
        } catch (fallbackError) {
          console.error('Fallback getAuth() also failed:', fallbackError);
          throw new Error(`Firebase Auth initialization failed: ${errorMessage}`);
        }
      }
    }
  } catch (e) {
    console.error('Error setting up Firebase Auth:', e);
    throw new Error(`Firebase Auth is not available: ${e.message}`);
  }
}

let cachedDb;
function getDb() {
  if (cachedDb) return cachedDb;
  const app = getFirebaseApp();
  try {
    cachedDb = initializeFirestore(app, {
      experimentalForceLongPolling: true,
    });
  } catch {
    cachedDb = getFirestore(app);
  }
  return cachedDb;
}

function toMessage(err, fallback) {
  const rawMsg = String(err?.message || '').trim();
  if (rawMsg.includes('Firebase not configured')) return rawMsg;
  if (rawMsg.includes('Username already in use')) return 'Username already in use';
  if (rawMsg.includes('Username is required')) return 'Username is required';
  const code = err?.code;
  if (code === 'auth/email-already-in-use') return 'Email already in use';
  if (code === 'auth/invalid-email') return 'Invalid email';
  if (code === 'auth/operation-not-allowed') return 'Email/password authentication is not enabled in Firebase';
  if (code === 'auth/weak-password') return 'Password should be at least 6 characters';
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return 'Invalid email or password';
  }
  if (code === 'auth/network-request-failed') return 'Network error. Check your internet connection';
  if (code === 'permission-denied') return 'Firestore permission denied. Check your Firestore rules';
  if (code === 'unavailable') return 'Firestore unavailable. Check your internet connection';
  if (code) return `${fallback} (${code})`;
  if (rawMsg) return `${fallback}: ${rawMsg}`;
  return fallback;
}

function normalizeUsername(username) {
  return String(username || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '_')
    .replace(/[^a-z0-9._-]/g, '');
}

function isEmailLike(value) {
  const v = String(value || '').trim();
  return v.includes('@');
}

function buildSyntheticEmailFromUsername(username) {
  const u = normalizeUsername(username);
  if (!u) return '';
  return `${u}@smartweather.local`;
}

async function getEmailForUsername(username) {
  const uname = normalizeUsername(username);
  if (!uname) return '';
  try {
    const snap = await getDoc(doc(getDb(), 'usernames', uname));
    if (!snap.exists()) return buildSyntheticEmailFromUsername(uname);
    const email = String(snap.data()?.email || '').trim().toLowerCase();
    return email || buildSyntheticEmailFromUsername(uname);
  } catch {
    return buildSyntheticEmailFromUsername(uname);
  }
}

function normalizeCity(city) {
  return {
    id: String(city?.id || '').trim(),
    name: String(city?.name || '').trim(),
    country: String(city?.country || '').trim(),
    latitude: Number(city?.latitude),
    longitude: Number(city?.longitude),
    admin1: String(city?.admin1 || '').trim(),
  };
}

function getCurrentUser() {
  const user = getFirebaseAuth().currentUser;
  if (!user) throw new Error('Not authenticated');
  return user;
}

export function observeAuthState(onChange) {
  let unsubscribe = () => {};
  try {
    const auth = getFirebaseAuth();
    unsubscribe = onAuthStateChanged(auth, (u) => {
      if (!u) {
        onChange(null);
        return;
      }

      // Extract email and displayName from user object immediately
      const email = String(u.email || '').trim().toLowerCase();
      const display = String(u.displayName || '').trim();

      // IMMEDIATELY call onChange with basic info to unblock UI
      // This prevents the app from hanging during registration
      const basicUser = { 
        id: u.uid, 
        username: display || email, 
        email: email 
      };
      onChange(basicUser);

      // Now fetch additional data from Firestore in the background (non-blocking)
      // This allows the UI to update immediately while we get the full profile
      (async () => {
        try {
          // Retry writing user profile if it failed during registration
          if (u.uid) {
            const userDocRef = doc(getDb(), 'users', u.uid);
            const userSnap = await getDoc(userDocRef);
            if (!userSnap.exists()) {
              await setDoc(userDocRef, {
                username: display || email,
                email: email,
                updatedAt: serverTimestamp()
              }, { merge: true });
            }
          }
        } catch {
          // Silent fail - profile creation is best effort
        }

        // If we don't have displayName, try to get username from Firestore
        // But don't block - use a short timeout
        if (!display) {
          try {
            const snapPromise = getDoc(doc(getDb(), 'users', u.uid));
            const timeoutPromise = new Promise((_, reject) => 
              setTimeout(() => reject(new Error('timeout')), 2000)
            );
            const snap = await Promise.race([snapPromise, timeoutPromise]);
            
            if (snap.exists()) {
              const username = String(snap.data()?.username || '').trim();
              if (username && username !== email) {
                // Update with the username from Firestore if we got it
                onChange({ id: u.uid, username: username || email, email });
              }
            }
          } catch {
            // Timeout or error - we already called onChange with basic info, so UI is unblocked
            // No need to update again
          }
        }
      })();
    });
  } catch {
    onChange(null);
  }
  return unsubscribe;
}

export async function registerUser({ email, password, username }) {
  try {
    const cleanedUsername = String(username || '').trim();
    const uname = normalizeUsername(cleanedUsername);
    const cleanedEmail = String(email || '').trim().toLowerCase();
    const emailToUse = cleanedEmail || buildSyntheticEmailFromUsername(uname);

    if (!uname) throw new Error('Username is required');

    const usernameDoc = doc(getDb(), 'usernames', uname);
    try {
      const existingUsername = await getDoc(usernameDoc);
      if (existingUsername.exists()) throw new Error('Username already in use');
    } catch (e) {
      // Ignore network/permission errors during username check
      // We'll proceed and worst case, we have a duplicate username in display only
      console.warn('Username check skipped due to error:', e);
    }

    const cred = await createUserWithEmailAndPassword(getFirebaseAuth(), emailToUse, String(password || ''));

    // Update profile in background (non-blocking)
    if (cleanedUsername) {
      updateProfile(cred.user, { displayName: cleanedUsername }).catch((e) => {
        console.warn('Update profile failed:', e);
      });
    }

    // Return immediately with user info - don't wait for Firestore
    // Firestore writes will happen in background and won't block the UI
    const userResult = { user: { id: cred.user.uid, username: cleanedUsername || emailToUse, email: emailToUse } };

    // Write to Firestore in background with timeout to prevent blocking
    // This ensures registration completes even if Firestore is slow/offline
    (async () => {
      try {
        // Add timeout to prevent hanging on Firestore operations
        const writePromise = Promise.all([
          setDoc(usernameDoc, { uid: cred.user.uid, email: emailToUse, updatedAt: serverTimestamp() }, { merge: true }),
          setDoc(
            doc(getDb(), 'users', cred.user.uid),
            { username: cleanedUsername || '', email: emailToUse, updatedAt: serverTimestamp() },
            { merge: true }
          )
        ]);
        
        // Timeout after 5 seconds - if Firestore is slow, we don't want to block
        const timeoutPromise = new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Firestore write timeout')), 5000)
        );
        
        await Promise.race([writePromise, timeoutPromise]);
        console.log('Firestore profile created successfully');
      } catch (e) {
        // Swallow ALL Firestore errors here. The user is already created in Auth.
        // Firestore will sync when connection is restored (offline persistence)
        console.warn('Firestore profile creation failed or timed out, will retry later:', e.message || e);
        // Note: Firestore has offline persistence, so writes will be queued and synced when online
      }
    })();

    return userResult;
  } catch (e) {
    console.error('Registration error details:', e);
    // Include raw error message for debugging
    throw new Error(`${toMessage(e, 'Registration failed')} \n[Debug: ${e.message}]`);
  }
}

export async function loginUser({ identifier, password }) {
  try {
    const raw = String(identifier || '').trim();
    const email = isEmailLike(raw) ? raw.toLowerCase() : await getEmailForUsername(raw);
    const cred = await signInWithEmailAndPassword(getFirebaseAuth(), email, String(password || ''));
    return { user: { id: cred.user.uid, username: cred.user.displayName || email, email: cred.user.email || email } };
  } catch (e) {
    throw new Error(toMessage(e, 'Login failed'));
  }
}

export async function logoutUser() {
  await signOut(getFirebaseAuth());
}

// ==== FAVORIS & RECHERCHES: MIGRATION VERS FIRESTORE ====

// Structure choisie dans Firestore :
// users/{uid}/favorites/{cityId}
// users/{uid}/searches/{cityId}

export async function fetchFavorites() {
  try {
    const user = getCurrentUser();
    const favCol = collection(getDb(), 'users', user.uid, 'favorites');
    const snap = await getDocs(favCol);
    return snap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    }));
  } catch (e) {
    console.error('Fetch favorites error (Firestore):', e);
    return [];
  }
}

export async function addFavorite(city) {
  const user = getCurrentUser();
  const normalized = normalizeCity(city);
  if (!normalized.id || !normalized.name || Number.isNaN(normalized.latitude) || Number.isNaN(normalized.longitude)) {
    throw new Error('Invalid city');
  }
  try {
    const ref = doc(getDb(), 'users', user.uid, 'favorites', normalized.id);
    await setDoc(
      ref,
      {
        ...normalized,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (e) {
    console.error('Add favorite error (Firestore):', e);
    throw e;
  }
}

export async function removeFavorite(cityId) {
  const user = getCurrentUser();
  const id = String(cityId || '').trim();
  if (!id) return;
  try {
    const ref = doc(getDb(), 'users', user.uid, 'favorites', id);
    await deleteDoc(ref);
  } catch (e) {
    console.error('Remove favorite error (Firestore):', e);
    throw e;
  }
}

// Save a searched city (Firestore)
export async function saveSearchedCity(city) {
  const normalized = normalizeCity(city);
  if (!normalized.id || !normalized.name || Number.isNaN(normalized.latitude) || Number.isNaN(normalized.longitude)) {
    return;
  }
  try {
    const user = getCurrentUser();
    const ref = doc(getDb(), 'users', user.uid, 'searches', normalized.id);
    await setDoc(
      ref,
      {
        ...normalized,
        searchedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (e) {
    // non-blocking
    console.warn('Save searched city failed (Firestore):', e.message || e);
  }
}

export async function fetchSearchedCities() {
  try {
    const user = getCurrentUser();
    const searchesCol = collection(getDb(), 'users', user.uid, 'searches');
    const qRef = query(searchesCol, orderBy('searchedAt', 'desc'));
    const snap = await getDocs(qRef);
    return snap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    }));
  } catch (e) {
    console.warn('Fetch searched cities failed (Firestore):', e.message || e);
    return [];
  }
}

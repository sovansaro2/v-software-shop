import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import {
  fetchAccountBundle,
  type AccountBundle,
  type UserPrivateContactRecord,
  type UserProfileRecord,
} from '../services/accountService';

interface AuthContextValue {
  authReady: boolean;
  user: User | null;
  profile: UserProfileRecord | null;
  privateContact: UserPrivateContactRecord | null;
  isAdmin: boolean;
  profileLoading: boolean;
  needsOnboarding: boolean;
  signInWithGoogle: () => Promise<User>;
  signOutUser: () => Promise<void>;
  refreshAccount: () => Promise<void>;
  applyAccountBundle: (bundle: AccountBundle) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function FirebaseAuthProvider({ children }: { children: ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfileRecord | null>(null);
  const [privateContact, setPrivateContact] =
    useState<UserPrivateContactRecord | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);

  const loadAccount = useCallback(async (firebaseUser: User) => {
    setProfileLoading(true);
    try {
      const bundle = await fetchAccountBundle(firebaseUser);
      setProfile(bundle.profile);
      setPrivateContact(bundle.privateContact);
      setIsAdmin(bundle.isAdmin);
    } finally {
      setProfileLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (!nextUser) {
        setProfile(null);
        setPrivateContact(null);
        setIsAdmin(false);
        setProfileLoading(false);
        return;
      }

      void loadAccount(nextUser);
    });

    return unsubscribe;
  }, [loadAccount]);

  const signInWithGoogle = useCallback(async () => {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  }, []);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
  }, []);

  const refreshAccount = useCallback(async () => {
    if (!auth.currentUser) return;
    await loadAccount(auth.currentUser);
  }, [loadAccount]);

  const applyAccountBundle = useCallback((bundle: AccountBundle) => {
    setProfile(bundle.profile);
    setPrivateContact(bundle.privateContact);
    setIsAdmin(bundle.isAdmin);
  }, []);

  const needsOnboarding = Boolean(
    authReady && user && !profileLoading && (!profile || !profile.onboardingCompleted)
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      authReady,
      user,
      profile,
      privateContact,
      isAdmin,
      profileLoading,
      needsOnboarding,
      signInWithGoogle,
      signOutUser,
      refreshAccount,
      applyAccountBundle,
    }),
    [
      authReady,
      user,
      profile,
      privateContact,
      isAdmin,
      profileLoading,
      needsOnboarding,
      signInWithGoogle,
      signOutUser,
      refreshAccount,
      applyAccountBundle,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside FirebaseAuthProvider');
  }
  return ctx;
}

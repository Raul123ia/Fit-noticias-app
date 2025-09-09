'use client';
import { createContext, useState, useEffect, ReactNode, useMemo } from 'react';
import { User, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut as firebaseSignOut, Auth, getAuth } from 'firebase/auth';
import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getFirestore, Firestore } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { useRouter } from 'next/navigation';

// Firebase configuration - Hardcoded directly here to ensure it's available.
const firebaseConfig = {
  projectId: "fit-noticias",
  appId: "1:1024975292701:web:102036e4b6c139520979f4",
  storageBucket: "fit-noticias.firebasestorage.app",
  apiKey: "AIzaSyDIRv5u7Rt_E6wWXSEHN7s6Vlp3yT8SB80",
  authDomain: "fit-noticias.firebaseapp.com",
  messagingSenderId: "1024975292701",
};

interface FirebaseServices {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
}

interface AuthContextType {
  user: User | null;
  isAdmin: boolean;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<any>;
  signUp: (email: string, password: string) => Promise<any>;
  signOut: () => Promise<void>;
  db: Firestore | null;
}

export const AuthContext = createContext<AuthContextType>({
  user: null,
  isAdmin: false,
  loading: true,
  signIn: async () => {},
  signUp: async () => {},
  signOut: async () => {},
  db: null,
});

interface AuthProviderProps {
  children: ReactNode;
}

// This function ensures we initialize firebase only once
const getFirebaseServices = (): FirebaseServices => {
    const app = initializeApp(firebaseConfig);
    const auth = getAuth(app);
    const db = getFirestore(app);
    return { app, auth, db };
};


export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [firebaseServices, setFirebaseServices] = useState<FirebaseServices | null>(null);
  const router = useRouter();

  useEffect(() => {
    // Initialize Firebase on the client side only
    if (typeof window !== 'undefined' && !firebaseServices) {
        setFirebaseServices(getFirebaseServices());
    }
  }, [firebaseServices]);

  useEffect(() => {
    if (firebaseServices) {
        const unsubscribe = onAuthStateChanged(firebaseServices.auth, (user) => {
          setUser(user);
          setIsAdmin(user?.email === 'admin@fit.com');
          setLoading(false);
        });
        return () => unsubscribe();
    }
  }, [firebaseServices]);
  
  const signIn = async (email: string, password: string) => {
    if (!firebaseServices) throw new Error("Firebase not initialized");
    return signInWithEmailAndPassword(firebaseServices.auth, email, password);
  };

  const signUp = async (email: string, password: string) => {
    if (!firebaseServices) throw new Error("Firebase not initialized");
    return createUserWithEmailAndPassword(firebaseServices.auth, email, password);
  };

  const signOut = async () => {
    if (!firebaseServices) throw new Error("Firebase not initialized");
    await firebaseSignOut(firebaseServices.auth);
    router.push('/login');
  };
  
  const contextValue = useMemo(() => ({
    user,
    isAdmin,
    loading,
    signIn,
    signUp,
    signOut,
    db: firebaseServices?.db || null
  }), [user, isAdmin, loading, firebaseServices]);

  if (loading || !firebaseServices) {
    return (
        <div className="flex min-h-screen w-full flex-col bg-muted/40">
             <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6 justify-between">
                <div className="hidden md:flex md:items-center md:gap-5">
                    <Skeleton className="h-6 w-24" />
                    <Skeleton className="h-6 w-20" />
                    <Skeleton className="h-6 w-20" />
                    <Skeleton className="h-6 w-24" />
                    <Skeleton className="h-6 w-20" />
                </div>
                 <Skeleton className="h-8 w-8 rounded-full ml-auto" />
             </header>
             <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
                <Skeleton className="w-full h-64" />
                <Skeleton className="w-full h-96" />
             </main>
        </div>
    );
  }

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

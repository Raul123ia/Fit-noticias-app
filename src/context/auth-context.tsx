'use client';
import { createContext, useState, useEffect, ReactNode } from 'react';
import { User, onAuthStateChanged, getAuth } from 'firebase/auth';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { Skeleton } from '@/components/ui/skeleton';

// Hardcoded config to fix initialization errors.
const firebaseConfig = {
  projectId: "fit-noticias",
  appId: "1:1024975292701:web:102036e4b6c139520979f4",
  storageBucket: "fit-noticias.firebasestorage.app",
  apiKey: "AIzaSyDIRv5u7Rt_E6wWXSEHN7s6Vlp3yT8SB80",
  authDomain: "fit-noticias.firebaseapp.com",
  messagingSenderId: "1024975292701",
};

// Initialize Firebase
let app: FirebaseApp;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApp();
}

export const auth = getAuth(app);


interface AuthContextType {
  user: User | null;
  loading: boolean;
}

export const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
});

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
        <div className="flex min-h-screen w-full flex-col bg-muted/40">
             <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6 justify-between">
                <div className="flex items-center gap-5">
                    <Skeleton className="h-8 w-20" />
                    <Skeleton className="h-8 w-20" />
                    <Skeleton className="h-8 w-20" />
                </div>
                <Skeleton className="h-8 w-8 rounded-full" />
             </header>
             <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
                <Skeleton className="w-full h-96" />
                <Skeleton className="w-full h-64" />
             </main>
        </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {children}
    </AuthContext.Provider>
  );
}
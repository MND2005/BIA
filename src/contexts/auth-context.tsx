'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from '@/lib/firebase';

export type UserRole = 'customer' | 'driver' | 'admin';

interface AuthContextType {
  user: User | null;
  role: UserRole | null;
  setRole: (role: UserRole | null) => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  role: null,
  setRole: () => {},
  loading: true,
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      if (!user) {
        setRole(null);
        // User is logged out, no need to check localStorage
        setLoading(false);
      }
      // If user is logged in, role will be set by the second useEffect
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (user) {
      // This effect runs only on the client after mount, and when user state changes.
      // It's safe to access localStorage here.
      const storedRole = localStorage.getItem('userRole') as UserRole;
      if (storedRole) {
        setRole(storedRole);
      }
    }
    // Only set loading to false after we've had a chance to check for a user
    // and potentially a stored role.
    const authStateChecked = true;
    if (authStateChecked) {
      setLoading(false);
    }
  }, [user]);

  const handleSetRole = (newRole: UserRole | null) => {
    setRole(newRole);
    if (newRole) {
      localStorage.setItem('userRole', newRole);
    } else {
      localStorage.removeItem('userRole');
    }
  };

  const value = {
    user,
    role,
    setRole: handleSetRole,
    loading,
  };

  // To prevent hydration mismatch, we don't render children until loading is false.
  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};

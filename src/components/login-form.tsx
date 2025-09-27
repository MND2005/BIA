'use client';

import {
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { auth } from '@/lib/firebase';
import { useAuth, UserRole } from '@/contexts/auth-context';

export function LoginForm({ role }: { role: UserRole }) {
  const { setRole } = useAuth();
  const router = useRouter();

  const handleSignIn = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      setRole(role);
      router.push(`/${role}/dashboard`);
    } catch (error) {
      console.error('Error signing in with Google', error);
    }
  };

  const pageTitle = `Sign in as ${role.charAt(0).toUpperCase() + role.slice(1)}`;

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>{pageTitle}</CardTitle>
          <CardDescription>
            Use your Google account to continue.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button className="w-full" onClick={handleSignIn}>
            Sign in with Google
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

export const signOut = async () => {
    await firebaseSignOut(auth);
    localStorage.removeItem('userRole');
  };

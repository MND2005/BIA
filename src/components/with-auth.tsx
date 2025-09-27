'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, UserRole } from '@/contexts/auth-context';
import { Loader2 } from 'lucide-react';

export function withAuth(Component: React.ComponentType, allowedRoles: UserRole[]) {
  return function AuthenticatedComponent(props: any) {
    const { user, role, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
      if (!loading) {
        if (!user) {
          router.replace('/'); 
        } else if (role && !allowedRoles.includes(role)) {
          router.replace(`/${role}/dashboard`);
        }
      }
    }, [user, role, loading, router]);

    if (loading || !user || !role || !allowedRoles.includes(role)) {
      return (
        <div className="flex h-screen items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      );
    }

    return <Component {...props} />;
  };
}

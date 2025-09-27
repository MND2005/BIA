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
          // If not loading and no user, redirect to home.
          // This should handle cases where a user logs out.
          router.replace('/'); 
        } else if (role && !allowedRoles.includes(role)) {
          // If there's a role but it's not allowed for this page,
          // redirect to that role's dashboard.
          router.replace(`/${role}/dashboard`);
        }
      }
    }, [user, role, loading, router, allowedRoles]);

    // While loading, or if the user/role is not yet available or correct, show a loader.
    // This prevents rendering the component with incorrect state and avoids hydration errors.
    if (loading || !user || !role || !allowedRoles.includes(role)) {
      return (
        <div className="flex h-screen items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      );
    }

    // Once everything is loaded and verified, render the actual component.
    return <Component {...props} />;
  };
}

'use client';

import DashboardLayout from '@/components/dashboard-layout';
import { withAuth } from '@/components/with-auth';
import { useAuth } from '@/contexts/auth-context';
import { Bell, Home, List, User } from 'lucide-react';
import Link from 'next/link';

function CustomerDashboard() {
  const { user } = useAuth();

  return (
    <DashboardLayout>
      <div className="grid gap-4 pb-20 md:pb-4">
        <h1 className="text-2xl font-bold">Welcome, {user?.displayName}!</h1>
        <p>This is your customer dashboard.</p>
      </div>

      {/* Bottom Navigation for Mobile */}
      <div className="fixed bottom-0 left-0 right-0 border-t bg-background p-2 md:hidden">
        <div className="flex justify-around">
          <Link
            href="/customer/dashboard"
            className="flex flex-col items-center gap-1 text-primary"
          >
            <Home className="h-6 w-6" />
            <span className="text-xs">Home</span>
          </Link>
          <Link
            href="#"
            className="flex flex-col items-center gap-1 text-muted-foreground"
          >
            <List className="h-6 w-6" />
            <span className="text-xs">Activities</span>
          </Link>
          <Link
            href="#"
            className="flex flex-col items-center gap-1 text-muted-foreground"
          >
            <Bell className="h-6 w-6" />
            <span className="text-xs">Notifications</span>
          </Link>
          <Link
            href="#"
            className="flex flex-col items-center gap-1 text-muted-foreground"
          >
            <User className="h-6 w-6" />
            <span className="text-xs">Profile</span>
          </Link>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default withAuth(CustomerDashboard, ['customer']);


'use client';

import DashboardLayout from '@/components/dashboard-layout';
import { withAuth } from '@/components/with-auth';
import { useAuth } from '@/contexts/auth-context';
import { Bell, Home, List, User } from 'lucide-react';
import Link from 'next/link';
import { RideRequestMap } from '@/components/ride-request-map';

function CustomerDashboard() {
  const { user } = useAuth();

  const navLinks = [
    { href: '/customer/dashboard', icon: Home, label: 'Home', active: true },
    { href: '#', icon: List, label: 'Activities' },
    { href: '#', icon: Bell, label: 'Notifications' },
    { href: '#', icon: User, label: 'Profile' },
  ];

  const DesktopNav = () => (
     <nav className="hidden md:flex items-center gap-4">
        {navLinks.map((link) => (
        <Link
            key={link.label}
            href={link.href}
            className={`flex items-center gap-2 px-3 py-2 rounded-md transition-colors text-sm font-medium ${
            link.active
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
            }`}
        >
            <link.icon className="h-4 w-4" />
            <span>{link.label}</span>
        </Link>
        ))}
    </nav>
  );

  return (
    <DashboardLayout desktopNav={<DesktopNav />}>
      <div className="grid gap-4 pb-24 md:pb-4">
        <h1 className="text-2xl font-bold">Welcome, {user?.displayName}!</h1>
        <RideRequestMap />
      </div>

      {/* Bottom Navigation for Mobile */}
      <div className="fixed bottom-0 left-0 right-0 border-t bg-background p-2 md:hidden z-20">
        <div className="flex justify-around">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className={`flex flex-col items-center gap-1 ${
                link.active ? 'text-primary' : 'text-muted-foreground'
              }`}
            >
              <link.icon className="h-6 w-6" />
              <span className="text-xs">{link.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}

export default withAuth(CustomerDashboard, ['customer']);

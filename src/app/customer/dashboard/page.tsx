
'use client';

import DashboardLayout from '@/components/dashboard-layout';
import { withAuth } from '@/components/with-auth';
import { useAuth } from '@/contexts/auth-context';
import { Bell, Home, List, User } from 'lucide-react';
import Link from 'next/link';

function CustomerDashboard() {
  const { user } = useAuth();

  const navLinks = [
    { href: '/customer/dashboard', icon: Home, label: 'Home', active: true },
    { href: '#', icon: List, label: 'Activities' },
    { href: '#', icon: Bell, label: 'Notifications' },
    { href: '#', icon: User, label: 'Profile' },
  ];

  return (
    <DashboardLayout>
      <div className="hidden md:flex justify-center sticky top-0 py-4 z-10">
        <nav className="flex items-center gap-4 px-6 py-3 bg-background/80 backdrop-blur-sm rounded-full shadow-lg border">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className={`flex items-center gap-2 px-4 py-2 rounded-full transition-colors ${
                link.active
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              }`}
            >
              <link.icon className="h-5 w-5" />
              <span>{link.label}</span>
            </Link>
          ))}
        </nav>
      </div>

      <div className="grid gap-4 pb-24 md:pb-4">
        <h1 className="text-2xl font-bold">Welcome, {user?.displayName}!</h1>
        <p>This is your customer dashboard.</p>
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

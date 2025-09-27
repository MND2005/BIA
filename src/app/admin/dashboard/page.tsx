'use client';

import DashboardLayout from '@/components/dashboard-layout';
import { withAuth } from '@/components/with-auth';
import { useAuth } from '@/contexts/auth-context';

function AdminDashboard() {
  const { user } = useAuth();

  return (
    <DashboardLayout>
      <div className="grid gap-4">
        <h1 className="text-2xl font-bold">Welcome, {user?.displayName}!</h1>
        <p>This is the admin dashboard.</p>
      </div>
    </DashboardLayout>
  );
}

export default withAuth(AdminDashboard, ['admin']);

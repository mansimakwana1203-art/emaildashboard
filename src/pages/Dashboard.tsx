import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StatCard } from "@/components/dashboard/StatCard";
import { RecentEmailsTable } from "@/components/dashboard/RecentEmailsTable";
import { EmailChart } from "@/components/dashboard/EmailChart";
import { TeamPerformance } from "@/components/dashboard/TeamPerformance";
import { Mail, CheckCircle2, XCircle, Users } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function Dashboard() {
  const [stats, setStats] = useState({ total: 0, success: 0, failed: 0 });
  const [role, setRole] = useState("member");

  useEffect(() => {
    async function getStats() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Get user role
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();
      
      const userRole = profile?.role || 'member';
      setRole(userRole);

      // Build stats query
      let query = supabase.from('email_logs').select('*', { count: 'exact', head: true });
      
      // If not manager, only count their own emails
      if (userRole !== 'manager') {
        query = query.eq('sender_id', user.id);
      }

      const { count: total } = await query;
      const { count: success } = await query.eq('status', 'sent');
      const { count: failed } = await query.in('status', ['failed', 'invalid']);

      setStats({
        total: total || 0,
        success: success || 0,
        failed: failed || 0,
      });
    }

    getStats();
  }, []);

  const successRate = stats.total > 0 ? ((stats.success / stats.total) * 100).toFixed(1) : "0";

  return (
    <DashboardLayout title="Dashboard" subtitle="Activity Overview">
      <div className="space-y-6">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Total Sent" value={stats.total.toLocaleString()} icon={Mail} variant="primary" />
          <StatCard title="Success" value={stats.success.toLocaleString()} change={`${successRate}%`} icon={CheckCircle2} variant="success" />
          <StatCard title="Failed" value={stats.failed.toLocaleString()} icon={XCircle} variant="danger" />
          <StatCard title="Role" value={role.toUpperCase()} icon={Users} variant="warning" />
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2"><EmailChart /></div>
          <div><TeamPerformance /></div>
        </div>
        <RecentEmailsTable />
      </div>
    </DashboardLayout>
  );
}
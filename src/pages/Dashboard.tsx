import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StatCard } from "@/components/dashboard/StatCard";
import { EmailChart } from "@/components/dashboard/EmailChart";
import { TeamPerformance } from "@/components/dashboard/TeamPerformance";
import { Mail, CheckCircle2, XCircle, Users } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { Card } from "@/components/ui/card";

export default function Dashboard() {
  const [stats, setStats] = useState({ total: 0, success: 0, failed: 0 });
  const [role, setRole] = useState("member");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function getDashboardData() {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();

if (!user) {
  setLoading(false);
  return;
}

      // 1. IDENTIFY REAL ROLE (Check specific tables)
      let currentRole = "member";
      const { data: admin } = await supabase.from("admins_table").select("id").eq("id", user.id).maybeSingle();
      const { data: manager } = await supabase.from("managers_table").select("id").eq("id", user.id).maybeSingle();

      if (admin) currentRole = "admin";
      else if (manager) currentRole = "manager";
      setRole(currentRole);

      // 2. FETCH REAL STATS BASED ON ROLE
      let statsQuery = supabase.from("email_logs").select("status");

      if (currentRole === 'admin') {
        // Admin: No filter (sees everything)
      } else if (currentRole === 'manager') {
        // Manager: Own + Team
        const { data: team } = await supabase.from('members_table').select('id').eq('manager_id', user.id);
        const teamIds = team?.map(m => m.id) || [];
        statsQuery = statsQuery.in('sender_id', [user.id, ...teamIds]);
      } else {
        // Member: Own only
        statsQuery = statsQuery.eq('sender_id', user.id);
      }

      const { data: logs, error } = await statsQuery;

      if (!error && logs) {
        const total = logs.length;
        const success = logs.filter(l => l.status === 'sent').length;
        const failed = logs.filter(l => l.status === 'failed' || l.status === 'invalid').length;
        setStats({ total, success, failed });
      }
      setLoading(false);
    }

    getDashboardData();
  }, []);

  const successRate = stats.total > 0 ? ((stats.success / stats.total) * 100).toFixed(1) : "0";

  return (
    <DashboardLayout title="Dashboard" subtitle="Activity Overview">
      <div className="space-y-6">
        {/* Stats Cards Row */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <StatCard 
            title="Total Sent" 
            value={loading ? "..." : stats.total.toLocaleString()} 
            icon={Mail} 
            variant="primary" 
          />
          <StatCard 
            title="Success" 
            value={loading ? "..." : stats.success.toLocaleString()} 
            change={`${successRate}%`} 
            icon={CheckCircle2} 
            variant="success" 
          />
          <StatCard 
            title="Failed" 
            value={loading ? "..." : stats.failed.toLocaleString()} 
            icon={XCircle} 
            variant="danger" 
          />
          <StatCard 
            title="Role" 
            value={role.toUpperCase()} 
            icon={Users} 
            variant="warning" 
          />
        </div>
        
        {/* Charts Section */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <EmailChart />
          </div>
          <div>
            {/* Logic: Only Admin and Manager see Team Performance */}
            {(role === 'admin' || role === 'manager') ? (
              <TeamPerformance />
            ) : (
              <Card className="p-6 h-full flex flex-col items-center justify-center text-center border-dashed">
                <Users className="h-8 w-8 text-muted-foreground mb-2" />
                <p className="text-sm font-medium text-muted-foreground">
                  Team performance stats are restricted to Managers and Admins.
                </p>
              </Card>
            )}
          </div>
        </div>
        
        {/* Recent Sending History has been removed as requested */}
      </div>
    </DashboardLayout>
  );
}
import { useEffect, useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/lib/supabase";
import { Loader2 } from "lucide-react";

export function TeamPerformance() {
  const [performanceData, setPerformanceData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function getPerformance() {
      setLoading(true);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }

      // 1. Identify User Role to filter view
      let currentUserRole = "member";
      const { data: adminCheck } = await supabase.from("admins_table").select("id").eq("id", user.id).maybeSingle();
      const { data: managerCheck } = await supabase.from("managers_table").select("id").eq("id", user.id).maybeSingle();

      if (adminCheck) currentUserRole = "admin";
      else if (managerCheck) currentUserRole = "manager";

      // 2. Fetch data from ALL role tables as seen in your screenshots
      const [membersRes, managersRes, adminsRes] = await Promise.all([
        supabase.from("members_table").select("id, full_name, email, manager_id"),
        supabase.from("managers_table").select("id, full_name, email"),
        supabase.from("admins_table").select("id, full_name, email")
      ]);

      // 3. Combine into a single lookup map for names
      const allUsersMap = new Map();
      
      membersRes.data?.forEach(m => allUsersMap.set(m.id, { name: m.full_name, email: m.email, manager_id: m.manager_id }));
      managersRes.data?.forEach(m => allUsersMap.set(m.id, { name: m.full_name, email: m.email }));
      adminsRes.data?.forEach(a => allUsersMap.set(a.id, { name: a.full_name, email: a.email }));

      // 4. Determine which IDs to display based on permissions
      let visibleIds: string[] = [];
      if (currentUserRole === "admin") {
        // Admins see everyone (Neel, Diya, Team, Mansi)
        visibleIds = Array.from(allUsersMap.keys());
      } else if (currentUserRole === "manager") {
        // Managers see themselves + their assigned members
        const myTeam = membersRes.data?.filter(m => m.manager_id === user.id) || [];
        visibleIds = [user.id, ...myTeam.map(m => m.id)];
      } else {
        visibleIds = [user.id];
      }

      // 5. Get activity logs for the last month
      const oneMonthAgo = new Date();
      oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);

      const { data: logs } = await supabase
        .from("email_logs")
        .select("sender_id, status")
        .gte("created_at", oneMonthAgo.toISOString())
        .in("sender_id", visibleIds);

      // 6. Calculate stats for each user
      const results = visibleIds.map((id) => {
        const info = allUsersMap.get(id);
        const userLogs = logs?.filter((log) => log.sender_id === id) || [];
        
        const totalSent = userLogs.length;
        const successCount = userLogs.filter((log) => log.status === "sent").length;
        const successRate = totalSent > 0 ? Math.round((successCount / totalSent) * 100) : 0;

        return {
          id,
          full_name: info?.name || info?.email?.split("@")[0] || "Unknown User",
          emails_sent: totalSent,
          success_rate: successRate,
        };
      });

      // Sort: Most active users at the top
      results.sort((a, b) => b.emails_sent - a.emails_sent);
      setPerformanceData(results);
      setLoading(false);
    }

    getPerformance();

    // Real-time subscription to update bars when emails are sent
    const channel = supabase
      .channel("dashboard-performance")
      .on("postgres_changes", { event: "*", schema: "public", table: "email_logs" }, () => getPerformance())
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  if (loading) return <div className="flex justify-center p-8"><Loader2 className="animate-spin text-primary" /></div>;

  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <h3 className="font-semibold text-foreground mb-4">Live Team Performance</h3>
      <div className="space-y-4">
        {performanceData.map((member) => (
          <div key={member.id} className="flex items-center gap-4">
            <Avatar className="h-10 w-10">
              <AvatarFallback className="bg-primary/10 text-primary text-sm font-medium">
                {member.full_name?.[0]?.toUpperCase()}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <p className="text-sm font-medium text-foreground truncate">
                  {member.full_name}
                </p>
                <span className="text-sm text-muted-foreground">
                  {member.emails_sent} sent
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Progress value={member.success_rate} className="h-2 flex-1" />
                <span className="text-xs font-medium text-emerald-500">
                  {member.success_rate}%
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
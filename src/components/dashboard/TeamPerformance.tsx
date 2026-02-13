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
      const { data } = await supabase
        .from('profiles')
        .select('full_name, emails_sent, success_rate')
        .order('emails_sent', { ascending: false });
      
      setPerformanceData(data || []);
      setLoading(false);
    }
    getPerformance();

    // Subscribe to live changes
    const channel = supabase.channel('realtime-performance')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, () => getPerformance())
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  if (loading) return <Loader2 className="animate-spin mx-auto mt-10" />;

  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <h3 className="font-semibold text-foreground mb-4">Live Team Performance</h3>
      <div className="space-y-4">
        {performanceData.map((member) => (
          <div key={member.full_name} className="flex items-center gap-4">
            <Avatar className="h-10 w-10">
              <AvatarFallback className="bg-primary/10 text-primary text-sm font-medium">
                {member.full_name?.[0]}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <p className="text-sm font-medium text-foreground truncate">{member.full_name}</p>
                <span className="text-sm text-muted-foreground">{member.emails_sent || 0} sent</span>
              </div>
              <div className="flex items-center gap-2">
                <Progress value={member.success_rate || 0} className="h-2 flex-1" />
                <span className="text-xs font-medium text-emerald-500">{member.success_rate || 0}%</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
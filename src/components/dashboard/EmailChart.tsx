import { useEffect, useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { supabase } from "@/lib/supabase";
import { Loader2 } from "lucide-react";

export function EmailChart() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLiveStats = async () => {
    // 1. Fetch logs from the last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const { data: logs, error } = await supabase
      .from("email_logs")
      .select("status, created_at")
      .gte("created_at", sevenDaysAgo.toISOString())
      .is("deleted_at", null);

    if (error) {
      console.error("Error fetching chart data:", error);
      return;
    }

    // 2. Process data to group by day
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return days[d.getDay()];
    }).reverse();

    const chartMap = last7Days.reduce((acc, day) => {
      acc[day] = { name: day, sent: 0, failed: 0 };
      return acc;
    }, {} as any);

    logs.forEach((log) => {
      const dayName = days[new Date(log.created_at).getDay()];
      if (chartMap[dayName]) {
        if (log.status === "sent") chartMap[dayName].sent++;
        if (log.status === "failed") chartMap[dayName].failed++;
      }
    });

    setData(Object.values(chartMap));
    setLoading(false);
  };

  useEffect(() => {
    fetchLiveStats();

    // 3. LISTEN FOR REAL-TIME UPDATES
    const channel = supabase
      .channel("chart-updates")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "email_logs" },
        () => fetchLiveStats()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  if (loading) {
    return (
      <div className="h-[300px] flex items-center justify-center">
        <Loader2 className="animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="chart-container bg-card p-6 rounded-xl border">
      <h3 className="font-semibold text-foreground mb-4">Live Email Volume (Last 7 Days)</h3>
      <div className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorSent" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(217, 91%, 50%)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(217, 91%, 50%)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorFailed" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(0, 84%, 60%)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(0, 84%, 60%)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(220, 13%, 91%)" />
            <XAxis
              dataKey="name"
              stroke="hsl(220, 9%, 46%)"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              dy={10}
            />
            <YAxis
              stroke="hsl(220, 9%, 46%)"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(0, 0%, 100%)",
                border: "1px solid hsl(220, 13%, 91%)",
                borderRadius: "8px",
              }}
            />
            <Area
              type="monotone"
              dataKey="sent"
              stroke="hsl(217, 91%, 50%)"
              strokeWidth={2}
              fill="url(#colorSent)"
              name="Sent"
            />
            <Area
              type="monotone"
              dataKey="failed"
              stroke="hsl(0, 84%, 60%)"
              strokeWidth={2}
              fill="url(#colorFailed)"
              name="Failed"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
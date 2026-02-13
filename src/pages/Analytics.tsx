import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from "recharts";
import { supabase } from "@/lib/supabase";
import { Loader2, Mail, Newspaper, BarChart as BarChartIcon } from "lucide-react";

export default function Analytics() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    newsletterCount: 0,
    plainTextCount: 0,
    delivered: 0,
    failed: 0,
  });

  useEffect(() => {
    fetchRealTimeStats();
  }, []);

  async function fetchRealTimeStats() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("email_logs")
        .select("body, status");

      if (error) throw error;

      if (data) {
        const newsletter = data.filter(log => log.body?.includes("<div")).length;
        const plainText = data.length - newsletter;
        const delivered = data.filter(log => log.status === 'sent' || log.status === 'delivered').length;
        const failed = data.filter(log => log.status === 'failed').length;

        setStats({
          total: data.length,
          newsletterCount: newsletter,
          plainTextCount: plainText,
          delivered: delivered,
          failed: failed
        });
      }
    } catch (error) {
      console.error("Error fetching stats:", error);
    } finally {
      setLoading(false);
    }
  }

  const typeData = [
    { name: "Newsletters", value: stats.newsletterCount, color: "#3b82f6" },
    { name: "Plain Text", value: stats.plainTextCount, color: "#94a3b8" },
  ];

  const statusData = [
    { name: "Success", value: stats.delivered, color: "#10b981" },
    { name: "Failed", value: stats.failed, color: "#ef4444" },
  ];

  if (loading) {
    return (
      <DashboardLayout title="Analytics" subtitle="Loading real-time data...">
        <div className="flex h-96 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Analytics" subtitle="Real-time performance metrics">
      <div className="space-y-6">
        {/* Quick Stats Grid */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Sent</p>
                  <h3 className="text-3xl font-bold">{stats.total}</h3>
                </div>
                <BarChartIcon className="h-8 w-8 text-primary opacity-50" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-blue-500/5 border-blue-500/20">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Newsletters</p>
                  <h3 className="text-3xl font-bold text-blue-600">{stats.newsletterCount}</h3>
                </div>
                <Newspaper className="h-8 w-8 text-blue-500 opacity-50" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-500/5 border-slate-500/20">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Plain Text</p>
                  <h3 className="text-3xl font-bold text-slate-600">{stats.plainTextCount}</h3>
                </div>
                <Mail className="h-8 w-8 text-slate-500 opacity-50" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Email Type Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Email Type Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={typeData}
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {typeData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Delivery Success Rate */}
          <Card>
            <CardHeader>
              <CardTitle>Delivery Success Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusData}
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button"; // Added Button
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from "recharts";
import { supabase } from "@/lib/supabase";
import { 
  Loader2, 
  BarChart as BarChartIcon, 
  AlertCircle, 
  CheckCircle2, 
  XCircle, 
  Download // Added Download Icon
} from "lucide-react";

export default function Analytics() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    newsletterCount: 0,
    plainTextCount: 0,
    delivered: 0,
    failed: 0,
    invalid: 0,
  });

  useEffect(() => {
    fetchRealTimeStats();
  }, []);

  async function fetchRealTimeStats() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("email_logs")
        .select("body, status")
        .is("deleted_at", null);

      if (error) throw error;

      if (data) {
        const newsletter = data.filter(log => log.body?.includes("<div") || log.body?.includes("<table")).length;
        const plainText = data.length - newsletter;
        const delivered = data.filter(log => log.status === 'sent' || log.status === 'delivered').length;
        const failed = data.filter(log => log.status === 'failed').length;
        const invalid = data.filter(log => log.status === 'invalid').length;

        setStats({
          total: data.length,
          newsletterCount: newsletter,
          plainTextCount: plainText,
          delivered: delivered,
          failed: failed,
          invalid: invalid
        });
      }
    } catch (error) {
      console.error("Error fetching stats:", error);
    } finally {
      setLoading(false);
    }
  }

  // --- NEW: Export Function ---
  const exportReport = () => {
    const csvRows = [
      ["Metric", "Value"],
      ["Total Processed", stats.total],
      ["Successfully Delivered", stats.delivered],
      ["Invalid Emails", stats.invalid],
      ["Failed Attempts", stats.failed],
      ["Newsletter Format", stats.newsletterCount],
      ["Plain Text Format", stats.plainTextCount],
      ["Generated Date", new Date().toLocaleString()]
    ];

    const csvContent = "data:text/csv;charset=utf-8," 
      + csvRows.map(e => e.join(",")).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `HGS_Mail_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const typeData = [
    { name: "Newsletters", value: stats.newsletterCount, color: "#3b82f6" },
    { name: "Plain Text", value: stats.plainTextCount, color: "#94a3b8" },
  ];

  const statusData = [
    { name: "Success", value: stats.delivered, color: "#10b981" },
    { name: "Failed", value: stats.failed, color: "#ef4444" },
    { name: "Invalid", value: stats.invalid, color: "#f59e0b" },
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
    <DashboardLayout 
      title="Analytics" 
      subtitle="Real-time performance metrics"
    >
      <div className="space-y-6">
        {/* Header Action */}
        <div className="flex justify-end">
          <Button onClick={exportReport} className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white shadow-lg transition-all hover:scale-105">
            <Download className="mr-2 h-4 w-4" />
            Download CSV Report
          </Button>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="bg-primary/5 border-primary/20 shadow-sm rounded-3xl">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Processed</p>
                  <h3 className="text-3xl font-black text-slate-800">{stats.total}</h3>
                </div>
                <BarChartIcon className="h-8 w-8 text-primary opacity-20" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-emerald-500/5 border-emerald-500/20 shadow-sm rounded-3xl">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Success</p>
                  <h3 className="text-3xl font-black text-emerald-600">{stats.delivered}</h3>
                </div>
                <CheckCircle2 className="h-8 w-8 text-emerald-500 opacity-20" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-amber-500/5 border-amber-500/20 shadow-sm rounded-3xl">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Invalid</p>
                  <h3 className="text-3xl font-black text-amber-600">{stats.invalid}</h3>
                </div>
                <AlertCircle className="h-8 w-8 text-amber-500 opacity-20" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-red-500/5 border-red-500/20 shadow-sm rounded-3xl">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Failed</p>
                  <h3 className="text-3xl font-black text-red-600">{stats.failed}</h3>
                </div>
                <XCircle className="h-8 w-8 text-red-500 opacity-20" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Format Distribution Chart */}
          <Card className="rounded-[32px] border-slate-100 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-bold">Format Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={typeData} innerRadius={70} outerRadius={100} paddingAngle={8} dataKey="value">
                      {typeData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                    <Legend iconType="circle" />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Delivery Status Breakdown Chart */}
          <Card className="rounded-[32px] border-slate-100 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-bold">Delivery Status Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={statusData} innerRadius={70} outerRadius={100} paddingAngle={8} dataKey="value">
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                    <Legend iconType="circle" />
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
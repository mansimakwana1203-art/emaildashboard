import { CRMLayout } from "@/components/crm/CRMLayout";
import { KPICard } from "@/components/crm/KPICard";
import { getLeadStats, mockLeads, mockUsers, stageLabels } from "@/data/mockCrmData";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";
import { TrendingUp, DollarSign, Users, Target, Clock, Award } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

// Mock trend data
const monthlyData = [
  { month: 'Jan', leads: 12, won: 3, value: 125000 },
  { month: 'Feb', leads: 19, won: 5, value: 180000 },
  { month: 'Mar', leads: 15, won: 4, value: 145000 },
  { month: 'Apr', leads: 22, won: 7, value: 220000 },
  { month: 'May', leads: 18, won: 6, value: 190000 },
  { month: 'Jun', leads: 25, won: 8, value: 280000 },
];

const stageDistribution = Object.entries(stageLabels)
  .filter(([key]) => !['closed_won', 'closed_lost'].includes(key))
  .map(([key, label]) => ({
    name: label,
    value: mockLeads.filter(l => l.stage === key).length,
  }));

const teamPerformance = mockUsers
  .filter(u => u.role !== 'viewer')
  .map(user => ({
    name: user.name.split(' ')[0],
    leads: mockLeads.filter(l => l.accountManager === user.name).length,
    won: mockLeads.filter(l => l.accountManager === user.name && l.stage === 'closed_won').length,
    value: mockLeads
      .filter(l => l.accountManager === user.name && l.stage === 'closed_won')
      .reduce((sum, l) => sum + l.dealValue, 0),
  }));

const COLORS = ['#3b82f6', '#8b5cf6', '#f59e0b', '#10b981', '#ef4444', '#6366f1'];

export default function CRMAnalytics() {
  const stats = getLeadStats();

  return (
    <CRMLayout
      title="Analytics"
      subtitle="Sales performance metrics and insights"
    >
      <div className="space-y-6 animate-fade-in">
        {/* Top KPIs */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          <KPICard
            title="Total Revenue"
            value={`$${(stats.wonValue / 1000).toFixed(0)}K`}
            icon={DollarSign}
            variant="success"
            trend={{ value: "+18% vs last quarter", positive: true }}
          />
          <KPICard
            title="Avg Deal Size"
            value={`$${(stats.wonValue / Math.max(stats.closedWon, 1) / 1000).toFixed(0)}K`}
            icon={Target}
            variant="info"
          />
          <KPICard
            title="Conversion Rate"
            value={`${stats.winRate}%`}
            icon={TrendingUp}
            variant="success"
          />
          <KPICard
            title="Active Reps"
            value={mockUsers.filter(u => u.status === 'active' && u.role !== 'viewer').length}
            icon={Users}
            variant="default"
          />
          <KPICard
            title="Avg Sales Cycle"
            value="18 days"
            icon={Clock}
            variant="warning"
          />
          <KPICard
            title="Top Performer"
            value="Sarah J."
            icon={Award}
            variant="success"
          />
        </div>

        {/* Charts Row 1 */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Monthly Trends */}
          <Card>
            <CardHeader>
              <CardTitle>Monthly Performance</CardTitle>
              <CardDescription>Leads and revenue over time</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyData}>
                    <defs>
                      <linearGradient id="colorLeads" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="colorWon" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="month" className="text-xs" />
                    <YAxis className="text-xs" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="leads"
                      stroke="#3b82f6"
                      fillOpacity={1}
                      fill="url(#colorLeads)"
                      name="New Leads"
                    />
                    <Area
                      type="monotone"
                      dataKey="won"
                      stroke="#10b981"
                      fillOpacity={1}
                      fill="url(#colorWon)"
                      name="Won Deals"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Pipeline Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Pipeline Distribution</CardTitle>
              <CardDescription>Leads by stage</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stageDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {stageDistribution.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Team Performance */}
        <Card>
          <CardHeader>
            <CardTitle>Team Performance</CardTitle>
            <CardDescription>Sales representative comparison</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={teamPerformance} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" horizontal={false} />
                  <XAxis type="number" className="text-xs" />
                  <YAxis dataKey="name" type="category" className="text-xs" width={80} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                    formatter={(value, name) => {
                      if (name === 'value') return [`$${Number(value).toLocaleString()}`, 'Revenue'];
                      return [value, name === 'leads' ? 'Total Leads' : 'Won Deals'];
                    }}
                  />
                  <Legend />
                  <Bar dataKey="leads" fill="#3b82f6" name="Total Leads" radius={[0, 4, 4, 0]} />
                  <Bar dataKey="won" fill="#10b981" name="Won Deals" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Revenue Table */}
        <Card>
          <CardHeader>
            <CardTitle>Revenue by Team Member</CardTitle>
            <CardDescription>Closed deal values per representative</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {teamPerformance.map((member, index) => (
                <div key={member.name} className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium">{member.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {member.leads} leads • {member.won} won
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-lg">${member.value.toLocaleString()}</p>
                    <p className="text-sm text-muted-foreground">Total Revenue</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </CRMLayout>
  );
}

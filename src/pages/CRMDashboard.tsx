import { CRMLayout } from "@/components/crm/CRMLayout";
import { KPICard } from "@/components/crm/KPICard";
import { SalesFunnel } from "@/components/crm/SalesFunnel";
import { InteractionChart } from "@/components/crm/InteractionChart";
import { RecentActivity } from "@/components/crm/RecentActivity";
import { getLeadStats } from "@/data/mockCrmData";
import { Users, TrendingUp, TrendingDown, DollarSign, Target, Activity } from "lucide-react";

export default function CRMDashboard() {
  const stats = getLeadStats();

  return (
    <CRMLayout
      title="Dashboard"
      subtitle="Real-time overview of your sales pipeline"
    >
      <div className="space-y-6 animate-fade-in">
        {/* KPI Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
          <KPICard
            title="Total Leads"
            value={stats.totalLeads}
            subtitle={`${stats.activeLeads} active`}
            icon={Users}
            variant="info"
            trend={{ value: "+12% this month", positive: true }}
          />
          <KPICard
            title="Closed Won"
            value={stats.closedWon}
            subtitle={`$${stats.wonValue.toLocaleString()}`}
            icon={TrendingUp}
            variant="success"
            trend={{ value: "+23% vs last month", positive: true }}
          />
          <KPICard
            title="Closed Lost"
            value={stats.closedLost}
            subtitle="Opportunities lost"
            icon={TrendingDown}
            variant="danger"
            trend={{ value: "-8% improvement", positive: true }}
          />
          <KPICard
            title="Pipeline Value"
            value={`$${(stats.totalPipelineValue / 1000).toFixed(0)}K`}
            subtitle="Active opportunities"
            icon={DollarSign}
            variant="warning"
          />
          <KPICard
            title="Win Rate"
            value={`${stats.winRate}%`}
            subtitle="Conversion rate"
            icon={Target}
            variant="success"
          />
          <KPICard
            title="Active Deals"
            value={stats.activeLeads}
            subtitle="In pipeline"
            icon={Activity}
            variant="default"
          />
        </div>

        {/* Charts Section */}
        <div className="grid gap-6 lg:grid-cols-2">
          <SalesFunnel />
          <InteractionChart />
        </div>

        {/* Recent Activity */}
        <RecentActivity />
      </div>
    </CRMLayout>
  );
}

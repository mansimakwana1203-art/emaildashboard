import { CRMLayout } from "@/components/crm/CRMLayout";
import { AddLeadForm } from "@/components/crm/AddLeadForm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getLeadStats, mockLeads, stageLabels } from "@/data/mockCrmData";
import { TrendingUp, Users, DollarSign, Clock } from "lucide-react";

export default function AddLeadPage() {
  const stats = getLeadStats();
  const recentLeads = mockLeads.slice(0, 3);

  return (
    <CRMLayout
      title="Add New Lead"
      subtitle="Create a new lead in your pipeline"
    >
      <div className="grid gap-6 lg:grid-cols-3 animate-fade-in">
        {/* Main Form Area */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Lead Information</CardTitle>
              <CardDescription>
                Fill in the details below to add a new lead to your CRM.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <AddLeadForm />
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Pipeline Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Total Leads</span>
                </div>
                <span className="font-semibold">{stats.totalLeads}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-green-500" />
                  <span className="text-sm">Win Rate</span>
                </div>
                <span className="font-semibold text-green-600">{stats.winRate}%</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Pipeline Value</span>
                </div>
                <span className="font-semibold">${(stats.totalPipelineValue / 1000).toFixed(0)}K</span>
              </div>
            </CardContent>
          </Card>

          {/* Recent Leads */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Recently Added</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {recentLeads.map((lead) => (
                <div key={lead.id} className="flex items-start justify-between">
                  <div>
                    <p className="font-medium text-sm">
                      {lead.firstName} {lead.lastName}
                    </p>
                    <p className="text-xs text-muted-foreground">{lead.company}</p>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {stageLabels[lead.stage]}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Tips */}
          <Card className="bg-primary/5 border-primary/20">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Pro Tips
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground space-y-2">
              <p>• Add detailed notes to help your team understand the lead better</p>
              <p>• Assign the right account manager for faster follow-ups</p>
              <p>• Set accurate deal values for better forecasting</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </CRMLayout>
  );
}

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, RefreshCw, MoreVertical } from "lucide-react";
import { toast } from "sonner";

interface Campaign {
  id: string;
  name: string;
  subject: string;
  created_at: string;
  user_id: string;
}

interface CampaignStats extends Campaign {
  total: number;
  sent: number;
  failed: number;
  pending: number;
}

export default function CampaignHistory() {
  const [campaigns, setCampaigns] = useState<CampaignStats[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCampaigns = async () => {
    setLoading(true);

    try {
      // 1. Get current logged-in user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // 2. Identify Role strictly
let userRole: 'admin' | 'manager' | 'member' = 'member'; // Default to member

const { data: adminData } = await supabase.from("admins_table").select("id").eq("id", user.id);
const { data: managerData } = await supabase.from("managers_table").select("id").eq("id", user.id);

if (adminData && adminData.length > 0) {
  userRole = 'admin';
  console.log("Role identified: Admin");
} else if (managerData && managerData.length > 0) {
  userRole = 'manager';
  console.log("Role identified: Manager");
} else {
  userRole = 'member';
  console.log("Role identified: Member");
}

// 3. Apply the Query
let campaignQuery = supabase
  .from("campaigns")
  .select(`*, campaign_emails (status)`)
  .order("created_at", { ascending: false });

if (userRole === 'member') {
  // FORCE filter for members
  campaignQuery = campaignQuery.eq('user_id', user.id);
} else if (userRole === 'manager') {
  const { data: team } = await supabase.from('members_table').select('id').eq('manager_id', user.id);
  const memberIds = team?.map(m => m.id) || [];
  campaignQuery = campaignQuery.in('user_id', [user.id, ...memberIds]);
}
// Admin (userRole === 'admin') has no filter applied
      const { data, error } = await campaignQuery;
      if (error) throw error;

      // 4. Map the data to calculate stats (Original Logic)
      const final: CampaignStats[] = (data || []).map((campaign: any) => {
        const emails = campaign.campaign_emails || [];
        return {
          ...campaign,
          total: emails.length,
          sent: emails.filter((e: any) => e.status === "sent").length,
          failed: emails.filter((e: any) => e.status === "failed").length,
          pending: emails.filter((e: any) => e.status === "pending").length,
        };
      });

      setCampaigns(final);

    } catch (err: any) {
      console.error(err);
      toast.error("Failed to load campaigns");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const getStatus = (campaign: CampaignStats) => {
    if (campaign.pending > 0) return "Processing";
    if (campaign.total > 0 && campaign.pending === 0) return "Completed";
    return "Draft";
  };

  const getProgress = (campaign: CampaignStats) => {
    if (campaign.total === 0) return 0;
    return Math.round((campaign.sent / campaign.total) * 100);
  };

  return (
    <DashboardLayout
      title="Campaign History"
      subtitle="View and manage your bulk email campaign history."
    >
      <div className="space-y-6">
        <div className="flex justify-end">
          <Button variant="outline" onClick={fetchCampaigns} disabled={loading}>
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </Button>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <Loader2 className="animate-spin mx-auto h-6 w-6 text-primary" />
          </div>
        ) : campaigns.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            No campaigns found.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {campaigns.map((campaign) => (
              <Card
                key={campaign.id}
                className="shadow-sm hover:shadow-md transition rounded-xl border"
              >
                <CardContent className="p-6 space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-lg">{campaign.name}</h3>
                      <Badge
                        variant="outline"
                        className={`mt-1 ${
                          getStatus(campaign) === "Completed"
                            ? "bg-green-50 text-green-600 border-green-200"
                            : getStatus(campaign) === "Processing"
                            ? "bg-yellow-50 text-yellow-600 border-yellow-200"
                            : "bg-gray-100 text-gray-600 border-gray-200"
                        }`}
                      >
                        {getStatus(campaign)}
                      </Badge>
                    </div>
                    <MoreVertical className="h-4 w-4 text-muted-foreground cursor-pointer" />
                  </div>

                  <div className="bg-muted/50 rounded-md p-3 text-sm text-muted-foreground line-clamp-2">
                    "{campaign.subject}"
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground text-xs">Bulk Count</p>
                      <p className="font-semibold text-lg">{campaign.total}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-xs">Date</p>
                      <p className="text-sm">
                        {new Date(campaign.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-green-600 font-medium">
                      {campaign.sent} Sent
                    </div>
                    <div className="text-red-500 font-medium">
                      {campaign.failed} Failed
                    </div>
                  </div>

                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all"
                      style={{ width: `${getProgress(campaign)}%` }}
                    />
                  </div>

                  <div className="flex justify-between text-xs text-muted-foreground pt-2 border-t">
                    <span>ID: #{campaign.id.slice(0, 6)}</span>
                    <span className="cursor-pointer hover:underline">
                      Process History
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import {
  Mail,
  UserPlus,
  Settings,
  Upload,
  LogIn,
  LogOut,
  Search,
  Filter,
  Loader2,
} from "lucide-react";
import { supabase } from "@/lib/supabase"; // Ensure your supabase client is imported
import { formatDistanceToNow } from "date-fns"; // Helpful for "2 min ago" strings

const actionConfig = {
  sent_email: { icon: Mail, color: "bg-primary/10 text-primary", label: "Email" },
  user_added: { icon: UserPlus, color: "bg-success/10 text-success", label: "User" },
  settings_change: { icon: Settings, color: "bg-warning/10 text-warning", label: "Settings" },
  bulk_upload: { icon: Upload, color: "bg-accent/10 text-accent", label: "Upload" },
  login: { icon: LogIn, color: "bg-muted text-muted-foreground", label: "Login" },
  logout: { icon: LogOut, color: "bg-muted text-muted-foreground", label: "Logout" },
};

export default function Activity() {
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");

  useEffect(() => {
    fetchActivities();
  }, []);

  async function fetchActivities() {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("activity_logs")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setActivities(data || []);
    } catch (error: any) {
      console.error("Error fetching activity:", error.message);
    } finally {
      setLoading(false);
    }
  }

  const filteredActivities = activities.filter((activity) => {
    const searchStr = searchQuery.toLowerCase();
    const matchesSearch =
      activity.user_email?.toLowerCase().includes(searchStr) ||
      activity.description?.toLowerCase().includes(searchStr) ||
      activity.target?.toLowerCase().includes(searchStr);
    const matchesType = typeFilter === "all" || activity.action === typeFilter;
    return matchesSearch && matchesType;
  });

  return (
    <DashboardLayout
      title="Activity Log"
      subtitle="Complete audit trail of all actions"
    >
      <div className="space-y-6 animate-fade-in">
        {/* Filters */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search activities..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-full sm:w-48">
              <Filter className="mr-2 h-4 w-4" />
              <SelectValue placeholder="Filter by type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Activities</SelectItem>
              <SelectItem value="sent_email">Emails Sent</SelectItem>
              <SelectItem value="user_added">User Added</SelectItem>
              <SelectItem value="bulk_upload">Bulk Upload</SelectItem>
              <SelectItem value="settings_change">Settings</SelectItem>
              <SelectItem value="login">Login</SelectItem>
              <SelectItem value="logout">Logout</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Activity Timeline */}
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="divide-y divide-border">
            {loading ? (
              <div className="flex items-center justify-center p-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : filteredActivities.length === 0 ? (
              <div className="p-12 text-center text-muted-foreground">
                No activities found.
              </div>
            ) : (
              filteredActivities.map((activity) => {
                const config = actionConfig[activity.action as keyof typeof actionConfig] || actionConfig.login;
                const Icon = config.icon;
                
                return (
                  <div
                    key={activity.id}
                    className="flex items-start gap-4 p-4 hover:bg-muted/30 transition-colors"
                  >
                    <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${config.color}`}>
                      <Icon className="h-5 w-5" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <Avatar className="h-6 w-6">
                              <AvatarFallback className="text-[10px] bg-secondary text-secondary-foreground">
                                {activity.user_email?.substring(0, 2).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <span className="font-medium text-foreground">
                              {activity.user_email}
                            </span>
                            <Badge variant="outline" className="text-xs">
                              {config.label}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {activity.description}
                            {activity.target && (
                              <span className="font-medium text-foreground">
                                {" "} — {activity.target}
                              </span>
                            )}
                          </p>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <p className="text-sm text-muted-foreground">
                            {formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            IP: {activity.ip_address}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
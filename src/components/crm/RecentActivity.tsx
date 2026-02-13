import { mockActivities, mockLeads, mockUsers } from "@/data/mockCrmData";
import { cn } from "@/lib/utils";
import { Mail, Phone, Calendar, Monitor, RotateCw } from "lucide-react";

const activityIcons = {
  email: Mail,
  phone: Phone,
  meeting: Calendar,
  demo: Monitor,
  follow_up: RotateCw,
};

const activityColors = {
  email: 'bg-blue-100 text-blue-600',
  phone: 'bg-green-100 text-green-600',
  meeting: 'bg-purple-100 text-purple-600',
  demo: 'bg-amber-100 text-amber-600',
  follow_up: 'bg-gray-100 text-gray-600',
};

export function RecentActivity() {
  const enrichedActivities = mockActivities.map(activity => {
    const lead = mockLeads.find(l => l.id === activity.leadId);
    const user = mockUsers.find(u => u.id === activity.userId);
    return { ...activity, lead, user };
  }).slice(0, 5);

  return (
    <div className="rounded-xl border bg-card p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold">Recent Activity</h3>
        <p className="text-sm text-muted-foreground">Latest team interactions</p>
      </div>

      <div className="space-y-4">
        {enrichedActivities.map((activity) => {
          const Icon = activityIcons[activity.type];
          return (
            <div 
              key={activity.id} 
              className="flex items-start gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors"
            >
              <div className={cn(
                "flex h-10 w-10 items-center justify-center rounded-full shrink-0",
                activityColors[activity.type]
              )}>
                <Icon className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium line-clamp-2">
                  {activity.description}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-muted-foreground">
                    {activity.user?.name}
                  </span>
                  <span className="text-xs text-muted-foreground">•</span>
                  <span className="text-xs text-muted-foreground">
                    {activity.lead?.company}
                  </span>
                </div>
                {activity.outcome && (
                  <p className="text-xs text-primary mt-1">{activity.outcome}</p>
                )}
              </div>
              <span className="text-xs text-muted-foreground shrink-0">
                {new Date(activity.timestamp).toLocaleTimeString('en-US', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Kanban,
  Table2,
  PlusCircle,
  UserCog,
  BarChart3,
  Settings,
  Rocket,
  Bell,
  HelpCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Leads Board", href: "/kanban", icon: Kanban },
  { name: "Leads Table", href: "/leads", icon: Table2 },
  { name: "Add Lead", href: "/add-lead", icon: PlusCircle },
  { name: "Users & Roles", href: "/users", icon: UserCog },
  { name: "Analytics", href: "/analytics", icon: BarChart3 },
  { name: "Settings", href: "/settings", icon: Settings },
];

export function CRMSidebar() {
  const location = useLocation();

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 bg-sidebar border-r border-sidebar-border">
      <div className="flex h-full flex-col">
        {/* Logo */}
        <div className="flex h-16 items-center gap-3 px-6 border-b border-sidebar-border">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent">
            <Rocket className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-sidebar-foreground">Email Booster</h1>
            <p className="text-xs text-sidebar-foreground/50">CRM Platform</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
          <p className="px-4 text-xs font-semibold text-sidebar-foreground/50 uppercase tracking-wider mb-2">
            Main Menu
          </p>
          {navigation.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.name}
                to={item.href}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-lg text-sidebar-foreground/70 transition-all duration-200 hover:bg-sidebar-accent hover:text-sidebar-foreground",
                  isActive && "bg-sidebar-accent text-sidebar-primary font-medium"
                )}
              >
                <item.icon className="h-5 w-5" />
                <span>{item.name}</span>
                {item.name === "Leads Board" && (
                  <Badge variant="secondary" className="ml-auto text-xs bg-primary/20 text-primary">
                    10
                  </Badge>
                )}
              </Link>
            );
          })}

          <div className="pt-4">
            <p className="px-4 text-xs font-semibold text-sidebar-foreground/50 uppercase tracking-wider mb-2">
              Quick Actions
            </p>
            <button className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sidebar-foreground/70 transition-all duration-200 hover:bg-sidebar-accent hover:text-sidebar-foreground">
              <Bell className="h-5 w-5" />
              <span>Notifications</span>
              <Badge variant="destructive" className="ml-auto text-xs">
                3
              </Badge>
            </button>
            <button className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sidebar-foreground/70 transition-all duration-200 hover:bg-sidebar-accent hover:text-sidebar-foreground">
              <HelpCircle className="h-5 w-5" />
              <span>Help Center</span>
            </button>
          </div>
        </nav>

        {/* User Card */}
        <div className="border-t border-sidebar-border p-4">
          <div className="flex items-center gap-3 rounded-lg bg-sidebar-accent p-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/20">
              <Users className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-sidebar-foreground truncate">
                Admin User
              </p>
              <p className="text-xs text-sidebar-foreground/50">Super Admin</p>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}

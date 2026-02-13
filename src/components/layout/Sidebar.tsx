import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Mail,
  Upload,
  BarChart3,
  Settings,
  Activity,
} from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Team Members", href: "/team", icon: Users },
  { name: "Email History", href: "/emails", icon: Mail },
  { name: "Bulk Send", href: "/bulk-send", icon: Upload },
  { name: "Analytics", href: "/analytics", icon: BarChart3 },
  { name: "Activity Log", href: "/activity", icon: Activity },
];

export function Sidebar() {
  const location = useLocation();

  return (
    <aside className="fixed left-0 top-0 z-0 h-screen w-64 bg-sidebar border-r border-sidebar-border-2">
      <div className="flex h-full flex-col">
        {/* Logo Section - White background removed */}
        <div className="flex h-20  items-center  px-6 border-b border-sidebar-border/5">
       
          <div className="flex items-center w-full">
            {/* We use h-10 to keep it clear, and w-auto to let the full 
               horizontal logo (HGS Heptagon...) show without being squashed.
            */}
            <img 
              src="/log.png" 
              alt="HGS Logo" 
              className="h-40 w-auto object-contain object-right-5 " 
            />
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 px-3 py-4">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`sidebar-link flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                  isActive 
                    ? "bg-primary/10 text-primary font-semibold" 
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-white"
                }`}
              >
                <item.icon className={`h-5 w-5 ${isActive ? "text-primary" : ""}`} />
                <span className="text-sm">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Status Footer */}
        <div className="p-4 border-t border-sidebar-border/5">
          <div className="flex items-center gap-4 px-4 py-10">
        

          </div>
        </div>
      </div>
    </aside>
  );
}
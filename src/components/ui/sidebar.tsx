import React from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { 
  LayoutDashboard, 
  Users, 
  Mail, 
  ListChecks, 
  Send, 
  BarChart3, 
  Activity 
} from "lucide-react";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const router = useRouter();

  const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
    { icon: Users, label: "Team Members", href: "/team" },
    { icon: Mail, label: "Email History", href: "/history" },
    // NEW ITEM ADDED HERE
    { icon: ListChecks, label: "Email List", href: "/list" }, 
    { icon: Send, label: "Bulk Send", href: "/bulk-send" },
    { icon: BarChart3, label: "Analytics", href: "/analytics" },
    { icon: Activity, label: "Activity Log", href: "/activity" },
  ];

  return (
    <div className="fixed left-0 top-0 h-full w-64 bg-slate-900 text-white p-4">
      <div className="mb-8 px-2">
        <h1 className="text-xl font-bold text-blue-400">HGS Mail</h1>
      </div>
      <nav className="space-y-1">
        {menuItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-3 px-3 py-2 rounded-lg transition-colors",
              router.pathname === item.href 
                ? "bg-blue-600 text-white" 
                : "text-slate-400 hover:bg-slate-800 hover:text-white"
            )}
          >
            <item.icon className="w-5 h-5" />
            <span className="font-medium">{item.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
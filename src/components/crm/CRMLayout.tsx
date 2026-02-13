import { ReactNode } from "react";
import { CRMSidebar } from "./CRMSidebar";
import { CRMHeader } from "./CRMHeader";

interface CRMLayoutProps {
  children: ReactNode;
  title: string;
  subtitle?: string;
}

export function CRMLayout({ children, title, subtitle }: CRMLayoutProps) {
  return (
    <div className="min-h-screen bg-background">
      <CRMSidebar />
      <div className="ml-64">
        <CRMHeader title={title} subtitle={subtitle} />
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}

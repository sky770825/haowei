import { useState } from "react";
import { AdminSidebar, MobileAdminHeader } from "./AdminSidebar";
import { cn } from "@/lib/utils";

interface AdminLayoutProps {
  children: React.ReactNode;
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="h-screen max-h-screen bg-background flex w-full overflow-hidden">
      <AdminSidebar collapsed={collapsed} onCollapse={setCollapsed} />
      <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
        <MobileAdminHeader />
        <main className="flex-1 min-h-0 flex flex-col overflow-hidden">
          <div className="flex-1 min-h-0 overflow-auto p-4 md:p-6 flex flex-col">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  FileText,
  ShoppingCart,
  Calendar,
  Package,
  CreditCard,
  FileEdit,
  Inbox,
  ClipboardList,
  ChevronLeft,
  Menu,
  Home,
  LogOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useState } from "react";

const menuItems = [
  { href: "/admin", label: "儀表板", icon: LayoutDashboard },
  { href: "/admin/cases", label: "案件池", icon: Inbox },
  { href: "/admin/customers", label: "客戶管理", icon: Users },
  { href: "/admin/quotes", label: "報價管理", icon: FileText },
  { href: "/admin/orders", label: "訂單/工程", icon: ShoppingCart },
  { href: "/admin/schedule", label: "排程派工", icon: Calendar },
  { href: "/admin/inventory", label: "材料庫存", icon: Package },
  { href: "/admin/billing", label: "收款帳務", icon: CreditCard },
  { href: "/admin/labor-reports", label: "勞報單", icon: ClipboardList },
  { href: "/admin/content", label: "內容編輯", icon: FileEdit },
];

interface AdminSidebarProps {
  collapsed: boolean;
  onCollapse: (collapsed: boolean) => void;
}

export function AdminSidebar({ collapsed, onCollapse }: AdminSidebarProps) {
  const location = useLocation();

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden lg:flex flex-col h-screen bg-sidebar border-r border-sidebar-border transition-all duration-300",
          collapsed ? "w-16" : "w-64"
        )}
      >
        {/* Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-sidebar-border">
          {!collapsed && (
            <span className="text-lg font-bold text-sidebar-foreground">
              安居後台
            </span>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onCollapse(!collapsed)}
            className="text-sidebar-foreground hover:bg-sidebar-accent"
          >
            {collapsed ? <Menu className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
          </Button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto scrollbar-thin">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.href}
                to={item.href}
                className={cn(
                  "sidebar-item",
                  isActive && "active"
                )}
                title={collapsed ? item.label : undefined}
              >
                <item.icon className="h-5 w-5 flex-shrink-0" />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-2 border-t border-sidebar-border space-y-1">
          <Link
            to="/"
            className="sidebar-item"
            title={collapsed ? "回到前台" : undefined}
          >
            <Home className="h-5 w-5 flex-shrink-0" />
            {!collapsed && <span>回到前台</span>}
          </Link>
          <button className="sidebar-item w-full">
            <LogOut className="h-5 w-5 flex-shrink-0" />
            {!collapsed && <span>登出</span>}
          </button>
        </div>
      </aside>
    </>
  );
}

export function MobileAdminHeader() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  return (
    <>
      <header className="lg:hidden sticky top-0 z-40 h-14 flex items-center justify-between px-4 border-b border-border bg-sidebar">
        <span className="text-lg font-bold text-sidebar-foreground">安居後台</span>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsOpen(!isOpen)}
          className="text-sidebar-foreground"
        >
          {isOpen ? <ChevronLeft className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </header>

      {/* Mobile Menu Overlay */}
      {isOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/50" onClick={() => setIsOpen(false)}>
          <nav
            className="absolute left-0 top-0 bottom-0 w-64 bg-sidebar p-4 space-y-1 animate-slide-in-right"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-12 flex items-center mb-4">
              <span className="text-lg font-bold text-sidebar-foreground">安居後台</span>
            </div>
            {menuItems.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  onClick={() => setIsOpen(false)}
                  className={cn("sidebar-item", isActive && "active")}
                >
                  <item.icon className="h-5 w-5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <div className="pt-4 border-t border-sidebar-border mt-4 space-y-1">
              <Link to="/" className="sidebar-item" onClick={() => setIsOpen(false)}>
                <Home className="h-5 w-5" />
                <span>回到前台</span>
              </Link>
              <button className="sidebar-item w-full">
                <LogOut className="h-5 w-5" />
                <span>登出</span>
              </button>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}

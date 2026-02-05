import { useQuery } from "@tanstack/react-query";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Calendar,
  Clock,
  Users,
  AlertTriangle,
  Package,
  DollarSign,
  ArrowRight,
  Wrench,
  Inbox,
  FileText,
} from "lucide-react";
import { Link } from "react-router-dom";
import { StatusBadge } from "@/components/ui/status-badge";
import { mockBookings, mockWorkOrders, mockPayments, mockInventory } from "@/data/mockData";
import { supabase } from "@/integrations/supabase/client";
import { MOCK_CASES } from "@/mock/cases";

const statCards = [
  {
    title: "今日預約",
    value: mockBookings.filter((b) => b.status === "confirmed").length,
    icon: Calendar,
    color: "text-info",
    bgColor: "bg-info/10",
    link: "/admin/schedule",
  },
  {
    title: "待派工",
    value: mockWorkOrders.filter((w) => w.status === "scheduled").length,
    icon: Users,
    color: "text-warning",
    bgColor: "bg-warning/10",
    link: "/admin/schedule",
  },
  {
    title: "未收款",
    value: mockPayments.filter((p) => p.status === "pending").length,
    icon: DollarSign,
    color: "text-destructive",
    bgColor: "bg-destructive/10",
    link: "/admin/billing",
  },
  {
    title: "低庫存",
    value: mockInventory.filter((i) => i.status !== "inStock").length,
    icon: Package,
    color: "text-accent",
    bgColor: "bg-accent/10",
    link: "/admin/inventory",
  },
];

const AdminDashboard = () => {
  const { data: caseCounts } = useQuery({
    queryKey: ["case-funnel"],
    queryFn: async () => {
      const { data, error } = await supabase.from("cases").select("status");
      const list = !error && data && data.length > 0 ? data : MOCK_CASES.map((c) => ({ status: c.status }));
      const counts = list.reduce<Record<string, number>>((acc, row) => {
        const status = (row as { status: string }).status;
        if (status) acc[status] = (acc[status] ?? 0) + 1;
        return acc;
      }, {});
      return {
        new_inquiry: counts.new_inquiry ?? 0,
        qualified: counts.qualified ?? 0,
        quoting: counts.quoting ?? 0,
        quoted_pending_booking: counts.quoted_pending_booking ?? 0,
        closed: counts.closed ?? 0,
        ...counts,
      };
    },
  });

  const quotedPending = caseCounts?.quoted_pending_booking ?? 0;

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* 頁面標題 */}
        <div>
          <h1 className="text-2xl font-bold text-foreground">儀表板</h1>
          <p className="text-muted-foreground">歡迎回來，這是今日的營運概況</p>
        </div>

        {/* 統計卡片 */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((stat) => (
            <Link key={stat.title} to={stat.link}>
              <Card className="stat-card card-hover">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">{stat.title}</p>
                      <p className="text-3xl font-bold text-foreground mt-1">
                        {stat.value}
                      </p>
                    </div>
                    <div className={`h-12 w-12 rounded-lg ${stat.bgColor} flex items-center justify-center`}>
                      <stat.icon className={`h-6 w-6 ${stat.color}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* 案件漏斗 + 已報價未預定 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <Inbox className="h-5 w-5" />
                案件漏斗
              </CardTitle>
              <Link to="/admin/cases">
                <Button variant="ghost" size="sm">
                  案件池 <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4 text-sm">
                <span>新詢價 <strong>{caseCounts?.new_inquiry ?? 0}</strong></span>
                <span>已篩選 <strong>{caseCounts?.qualified ?? 0}</strong></span>
                <span>報價中 <strong>{caseCounts?.quoting ?? 0}</strong></span>
                <span>已報價待預定 <strong>{caseCounts?.quoted_pending_booking ?? 0}</strong></span>
                <span>已結案 <strong>{caseCounts?.closed ?? 0}</strong></span>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <FileText className="h-5 w-5" />
                已報價未預定
              </CardTitle>
              <Link to="/admin/cases?status=quoted_pending_booking">
                <Button variant="ghost" size="sm">
                  查看 <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{quotedPending}</p>
              <p className="text-sm text-muted-foreground">可追蹤提醒（1/3/7/14 天）</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 今日預約 */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg font-semibold">今日預約</CardTitle>
              <Link to="/admin/schedule">
                <Button variant="ghost" size="sm">
                  查看全部 <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="space-y-3">
              {mockBookings.slice(0, 3).map((booking) => (
                <div
                  key={booking.id}
                  className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Clock className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">{booking.customerName}</p>
                      <p className="text-sm text-muted-foreground">
                        {booking.timeSlot} | {booking.address.substring(0, 15)}...
                      </p>
                    </div>
                  </div>
                  <StatusBadge
                    variant={booking.status === "confirmed" ? "confirmed" : "pending"}
                  >
                    {booking.status === "confirmed" ? "已確認" : "待確認"}
                  </StatusBadge>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* 進行中工單 */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg font-semibold">進行中工單</CardTitle>
              <Link to="/admin/orders">
                <Button variant="ghost" size="sm">
                  查看全部 <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="space-y-3">
              {mockWorkOrders.map((wo) => (
                <div
                  key={wo.id}
                  className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-accent/10 flex items-center justify-center">
                      <Wrench className="h-5 w-5 text-accent" />
                    </div>
                    <div>
                      <p className="font-medium">{wo.customerName}</p>
                      <p className="text-sm text-muted-foreground">
                        {wo.assignee} | {wo.scheduledDate}
                      </p>
                    </div>
                  </div>
                  <StatusBadge variant={wo.status}>
                    {wo.status === "onSite" ? "施工中" : wo.status === "scheduled" ? "已排程" : wo.status}
                  </StatusBadge>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* 待收款項 */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg font-semibold">待收款項</CardTitle>
              <Link to="/admin/billing">
                <Button variant="ghost" size="sm">
                  查看全部 <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="space-y-3">
              {mockPayments
                .filter((p) => p.status === "pending")
                .map((payment) => (
                  <div
                    key={payment.id}
                    className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                  >
                    <div>
                      <p className="font-medium">{payment.customerName}</p>
                      <p className="text-sm text-muted-foreground">
                        訂單 {payment.orderId} | 到期 {payment.dueDate}
                      </p>
                    </div>
                    <p className="text-lg font-bold text-destructive">
                      ${payment.amount.toLocaleString()}
                    </p>
                  </div>
                ))}
            </CardContent>
          </Card>

          {/* 庫存警告 */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg font-semibold">庫存警告</CardTitle>
              <Link to="/admin/inventory">
                <Button variant="ghost" size="sm">
                  查看全部 <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="space-y-3">
              {mockInventory
                .filter((i) => i.status !== "inStock")
                .map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`h-10 w-10 rounded-lg flex items-center justify-center ${
                          item.status === "outOfStock"
                            ? "bg-destructive/10"
                            : "bg-warning/10"
                        }`}
                      >
                        <AlertTriangle
                          className={`h-5 w-5 ${
                            item.status === "outOfStock"
                              ? "text-destructive"
                              : "text-warning"
                          }`}
                        />
                      </div>
                      <div>
                        <p className="font-medium">{item.name}</p>
                        <p className="text-sm text-muted-foreground">
                          庫存: {item.quantity} {item.unit} (最低: {item.minStock})
                        </p>
                      </div>
                    </div>
                    <StatusBadge variant={item.status}>
                      {item.status === "outOfStock" ? "缺貨" : "低庫存"}
                    </StatusBadge>
                  </div>
                ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;

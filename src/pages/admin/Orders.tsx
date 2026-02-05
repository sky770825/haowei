import { useState, useMemo } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { DataTable, Column } from "@/components/shared/DataTable";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Eye, Wrench, CheckCircle, Search, List, LayoutGrid, LayoutList, ShoppingCart } from "lucide-react";
import { DrawerModal } from "@/components/shared/DrawerModal";
import { StatusBadge, orderStatusLabels, paymentStatusLabels } from "@/components/ui/status-badge";
import { mockOrders, Order } from "@/data/mockData";
import { toast } from "@/hooks/use-toast";

type ViewMode = "list" | "grid" | "cards";

const OrdersManagement = () => {
  const [orders, setOrders] = useState(mockOrders);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [searchQuery, setSearchQuery] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>("all");
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<string>("all");

  const filteredOrders = useMemo(() => {
    let list = orders;
    if (orderStatusFilter !== "all") list = list.filter((o) => o.status === orderStatusFilter);
    if (paymentStatusFilter !== "all") list = list.filter((o) => o.paymentStatus === paymentStatusFilter);
    if (!searchQuery.trim()) return list;
    const q = searchQuery.trim().toLowerCase();
    return list.filter((o) => {
      const id = (o.id ?? "").toLowerCase();
      const customer = (o.customerName ?? "").toLowerCase();
      const address = (o.address ?? "").toLowerCase();
      return id.includes(q) || customer.includes(q) || address.includes(q);
    });
  }, [orders, orderStatusFilter, paymentStatusFilter, searchQuery]);

  const columns: Column<Order>[] = [
    {
      key: "id",
      label: "訂單編號",
      sortable: true,
      render: (value, row) => (
        <div>
          <p className="font-medium">{value}</p>
          <p className="text-sm text-muted-foreground">{row.customerName}</p>
        </div>
      ),
    },
    {
      key: "address",
      label: "地址",
      render: (value) => (
        <p className="max-w-[180px] sm:max-w-[200px] md:max-w-[240px] truncate text-sm">{value}</p>
      ),
    },
    {
      key: "total",
      label: "金額",
      sortable: true,
      render: (value, row) => (
        <div>
          <p className="font-medium">${value.toLocaleString()}</p>
          <p className="text-xs text-muted-foreground">
            已付 ${row.paidAmount.toLocaleString()}
          </p>
        </div>
      ),
    },
    {
      key: "status",
      label: "訂單狀態",
      render: (value) => {
        const statusInfo = orderStatusLabels[value];
        return (
          <StatusBadge variant={statusInfo?.variant}>
            {statusInfo?.label}
          </StatusBadge>
        );
      },
    },
    {
      key: "paymentStatus",
      label: "付款狀態",
      render: (value) => {
        const statusInfo = paymentStatusLabels[value];
        return (
          <StatusBadge variant={statusInfo?.variant}>
            {statusInfo?.label}
          </StatusBadge>
        );
      },
    },
    {
      key: "id",
      label: "操作",
      render: (_, row) => (
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedOrder(row);
              setIsModalOpen(true);
            }}
          >
            <Eye className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              toast({ title: "已建立工單", description: "請至「排程派工」查看與指派。" });
            }}
          >
            <Wrench className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  const getStageProgress = (order: Order) => {
    const completed = order.stages.filter((s) => s.status === "completed").length;
    return (completed / order.stages.length) * 100;
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* 頁面標題 */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">訂單/工程管理</h1>
            <p className="text-muted-foreground">管理訂單進度與工程階段</p>
          </div>
          <Button
            className="btn-gradient-primary"
            onClick={() => toast({ title: "新增訂單", description: "建議由「報價管理」核准後轉為訂單，或聯絡開發人員串接 API。" })}
          >
            <Plus className="h-4 w-4 mr-2" />
            新增訂單
          </Button>
        </div>

        {/* 統計卡片 */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "進行中", value: filteredOrders.filter((o) => o.status === "inProgress").length, color: "text-accent" },
            { label: "待確認", value: filteredOrders.filter((o) => o.status === "new").length, color: "text-info" },
            { label: "已完成", value: filteredOrders.filter((o) => o.status === "completed").length, color: "text-success" },
            { label: "待收款", value: filteredOrders.filter((o) => o.paymentStatus !== "paid").length, color: "text-warning" },
          ].map((stat) => (
            <Card key={stat.label}>
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* 資料列表：篩選 + 搜尋 + 檢視模式 */}
        <Card>
          <CardHeader className="space-y-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <CardTitle className="flex items-center gap-2">
                <ShoppingCart className="h-5 w-5" />
                訂單列表
              </CardTitle>
              <div className="flex flex-wrap items-center gap-2">
                <Select value={orderStatusFilter} onValueChange={setOrderStatusFilter}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue placeholder="訂單狀態" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部狀態</SelectItem>
                    {Object.entries(orderStatusLabels).map(([value, { label }]) => (
                      <SelectItem key={value} value={value}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={paymentStatusFilter} onValueChange={setPaymentStatusFilter}>
                  <SelectTrigger className="w-[130px]">
                    <SelectValue placeholder="付款狀態" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部</SelectItem>
                    {Object.entries(paymentStatusLabels).map(([value, { label }]) => (
                      <SelectItem key={value} value={value}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <ToggleGroup
                  type="single"
                  value={viewMode}
                  onValueChange={(v) => v && setViewMode(v as ViewMode)}
                  className="shrink-0"
                >
                  <ToggleGroupItem value="list" aria-label="列表" title="列表">
                    <List className="h-4 w-4" />
                  </ToggleGroupItem>
                  <ToggleGroupItem value="grid" aria-label="網格" title="網格">
                    <LayoutGrid className="h-4 w-4" />
                  </ToggleGroupItem>
                  <ToggleGroupItem value="cards" aria-label="卡片" title="卡片">
                    <LayoutList className="h-4 w-4" />
                  </ToggleGroupItem>
                </ToggleGroup>
              </div>
            </div>
            <div className="relative max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="搜尋訂單編號、客戶名稱…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </CardHeader>
          <CardContent>
            {filteredOrders.length === 0 ? (
              <p className="text-muted-foreground py-8 text-center">尚無訂單</p>
            ) : viewMode === "list" ? (
              <DataTable
                data={filteredOrders}
                columns={columns}
                searchable={false}
                onRowClick={(row) => {
                  setSelectedOrder(row);
                  setIsModalOpen(true);
                }}
              />
            ) : viewMode === "grid" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {filteredOrders.map((row) => (
                  <button
                    key={row.id}
                    type="button"
                    onClick={() => { setSelectedOrder(row); setIsModalOpen(true); }}
                    className="text-left p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
                  >
                    <p className="font-medium truncate">{row.id}</p>
                    <p className="text-sm text-muted-foreground truncate">{row.customerName}</p>
                    <p className="text-sm mt-1 font-medium">${row.total.toLocaleString()}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <StatusBadge variant={orderStatusLabels[row.status]?.variant} className="text-xs">
                        {orderStatusLabels[row.status]?.label}
                      </StatusBadge>
                      <StatusBadge variant={paymentStatusLabels[row.paymentStatus]?.variant} className="text-xs">
                        {paymentStatusLabels[row.paymentStatus]?.label}
                      </StatusBadge>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredOrders.map((row) => (
                  <button
                    key={row.id}
                    type="button"
                    onClick={() => { setSelectedOrder(row); setIsModalOpen(true); }}
                    className="text-left p-5 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold">{row.id}</p>
                      <div className="flex gap-1">
                        <StatusBadge variant={orderStatusLabels[row.status]?.variant} className="text-xs">
                          {orderStatusLabels[row.status]?.label}
                        </StatusBadge>
                        <StatusBadge variant={paymentStatusLabels[row.paymentStatus]?.variant} className="text-xs">
                          {paymentStatusLabels[row.paymentStatus]?.label}
                        </StatusBadge>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{row.customerName}</p>
                    <p className="text-xs text-muted-foreground truncate mt-1" title={row.address}>{row.address}</p>
                    <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                      <span className="text-muted-foreground">訂單金額</span>
                      <span>${row.total.toLocaleString()}</span>
                      <span className="text-muted-foreground">已付</span>
                      <span>${row.paidAmount.toLocaleString()}</span>
                    </div>
                    <div className="mt-3 flex justify-end">
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Eye className="h-3 w-3" />
                        查看詳情
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* 訂單詳情 Modal */}
      <DrawerModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={`訂單 ${selectedOrder?.id}`}
        description={`${selectedOrder?.customerName} | ${selectedOrder?.address}`}
        className="max-w-2xl"
      >
        {selectedOrder && (
          <div className="space-y-6">
            {/* 狀態摘要 */}
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge variant={orderStatusLabels[selectedOrder.status]?.variant} size="lg">
                {orderStatusLabels[selectedOrder.status]?.label}
              </StatusBadge>
              <StatusBadge variant={paymentStatusLabels[selectedOrder.paymentStatus]?.variant} size="lg">
                {paymentStatusLabels[selectedOrder.paymentStatus]?.label}
              </StatusBadge>
            </div>

            {/* 金額資訊 */}
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-muted/50 rounded-lg p-4 text-center">
                <p className="text-sm text-muted-foreground">訂單金額</p>
                <p className="text-xl font-bold">${selectedOrder.total.toLocaleString()}</p>
              </div>
              <div className="bg-muted/50 rounded-lg p-4 text-center">
                <p className="text-sm text-muted-foreground">已付款</p>
                <p className="text-xl font-bold text-success">${selectedOrder.paidAmount.toLocaleString()}</p>
              </div>
              <div className="bg-muted/50 rounded-lg p-4 text-center">
                <p className="text-sm text-muted-foreground">待收款</p>
                <p className="text-xl font-bold text-destructive">
                  ${(selectedOrder.total - selectedOrder.paidAmount).toLocaleString()}
                </p>
              </div>
            </div>

            {/* 工程進度 */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium">工程進度</h4>
                <span className="text-sm text-muted-foreground">
                  {Math.round(getStageProgress(selectedOrder))}%
                </span>
              </div>
              <Progress value={getStageProgress(selectedOrder)} className="h-2 mb-4" />
              
              <div className="space-y-3">
                {selectedOrder.stages.map((stage, index) => (
                  <div
                    key={stage.id}
                    className="flex items-center gap-4 p-3 bg-muted/50 rounded-lg"
                  >
                    <div
                      className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-medium ${
                        stage.status === "completed"
                          ? "bg-success text-success-foreground"
                          : stage.status === "inProgress"
                          ? "bg-accent text-accent-foreground"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {stage.status === "completed" ? (
                        <CheckCircle className="h-4 w-4" />
                      ) : (
                        index + 1
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{stage.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {stage.status === "completed"
                          ? "已完成"
                          : stage.status === "inProgress"
                          ? "進行中"
                          : "待進行"}
                      </p>
                    </div>
                    <Select defaultValue={stage.status}>
                      <SelectTrigger className="w-full min-w-[100px] sm:w-[120px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">待進行</SelectItem>
                        <SelectItem value="inProgress">進行中</SelectItem>
                        <SelectItem value="completed">已完成</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                ))}
              </div>
            </div>

            {/* 操作按鈕 */}
            <div className="flex flex-wrap gap-2">
              <Button
                className="btn-gradient-primary"
                onClick={() => {
                  toast({ title: "已建立工單", description: "請至「排程派工」查看與指派。" });
                }}
              >
                <Wrench className="h-4 w-4 mr-2" />
                建立工單
              </Button>
              <Button
                variant="outline"
                onClick={() => toast({ title: "已更新狀態", description: "訂單狀態已儲存（模擬）。" })}
              >
                更新狀態
              </Button>
            </div>
          </div>
        )}
      </DrawerModal>
    </AdminLayout>
  );
};

export default OrdersManagement;

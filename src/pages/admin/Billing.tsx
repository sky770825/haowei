import { useState, useMemo } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { DataTable, Column } from "@/components/shared/DataTable";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Download, CheckCircle, DollarSign, Clock, AlertCircle, Search, List, LayoutGrid, LayoutList, Receipt } from "lucide-react";
import { DrawerModal } from "@/components/shared/DrawerModal";
import { StatusBadge } from "@/components/ui/status-badge";
import { mockPayments, Payment } from "@/data/mockData";
import { toast } from "@/hooks/use-toast";

type ViewMode = "list" | "grid" | "cards";

const PAYMENT_METHODS = [
  { value: "銀行轉帳", label: "銀行轉帳" },
  { value: "現金", label: "現金" },
  { value: "支票", label: "支票" },
  { value: "信用卡", label: "信用卡" },
];

const BillingPage = () => {
  const [payments, setPayments] = useState(mockPayments);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [newOrderId, setNewOrderId] = useState("");
  const [newCustomerName, setNewCustomerName] = useState("");
  const [newAmount, setNewAmount] = useState("");
  const [newMethod, setNewMethod] = useState("銀行轉帳");
  const [newDueDate, setNewDueDate] = useState(() => new Date().toISOString().split("T")[0]);

  const filteredPayments = useMemo(() => {
    let list = payments;
    if (statusFilter !== "all") list = list.filter((p) => p.status === statusFilter);
    if (!searchQuery.trim()) return list;
    const q = searchQuery.trim().toLowerCase();
    return list.filter((p) => {
      const orderId = (p.orderId ?? "").toLowerCase();
      const customer = (p.customerName ?? "").toLowerCase();
      return orderId.includes(q) || customer.includes(q);
    });
  }, [payments, statusFilter, searchQuery]);

  const columns: Column<Payment>[] = [
    {
      key: "orderId",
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
      key: "amount",
      label: "金額",
      sortable: true,
      render: (value) => (
        <p className="font-medium">${value.toLocaleString()}</p>
      ),
    },
    {
      key: "method",
      label: "付款方式",
    },
    {
      key: "status",
      label: "狀態",
      render: (value) => (
        <StatusBadge
          variant={value === "confirmed" ? "paid" : value === "pending" ? "unpaid" : "partial"}
        >
          {value === "confirmed" ? "已收款" : value === "pending" ? "待收款" : "處理中"}
        </StatusBadge>
      ),
    },
    {
      key: "dueDate",
      label: "到期日",
      sortable: true,
      render: (value, row) => (
        <div>
          <p>{value}</p>
          {row.paidDate && (
            <p className="text-xs text-success">已付 {row.paidDate}</p>
          )}
        </div>
      ),
    },
    {
      key: "id",
      label: "操作",
      render: (_, row) => (
        <div className="flex gap-2">
          {row.status === "pending" && (
            <Button
              variant="outline"
              size="sm"
              className="text-success"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedPayment(row);
                setIsModalOpen(true);
              }}
            >
              <CheckCircle className="h-4 w-4" />
            </Button>
          )}
          {row.status === "confirmed" && (
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                const text = `收據\n訂單：${row.orderId}\n客戶：${row.customerName}\n金額：$${row.amount.toLocaleString()}\n付款方式：${row.method}\n收款日期：${row.paidDate ?? row.dueDate}`;
                const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `收據_${row.orderId}.txt`;
                a.click();
                URL.revokeObjectURL(url);
                toast({ title: "收據已下載" });
              }}
            >
              <Download className="h-4 w-4" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  const getStats = () => {
    const pending = filteredPayments.filter((p) => p.status === "pending");
    const confirmed = filteredPayments.filter((p) => p.status === "confirmed");
    return {
      pendingCount: pending.length,
      pendingAmount: pending.reduce((sum, p) => sum + p.amount, 0),
      confirmedCount: confirmed.length,
      confirmedAmount: confirmed.reduce((sum, p) => sum + p.amount, 0),
    };
  };

  const stats = getStats();

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* 頁面標題 */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">收款與帳務</h1>
            <p className="text-muted-foreground">管理請款、收款與對帳</p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => {
                const headers = "訂單編號,客戶名稱,金額,付款方式,狀態,到期日,已付日期\n";
                const rows = filteredPayments
                  .map((p) => `${p.orderId},${p.customerName},${p.amount},${p.method},${p.status},${p.dueDate},${p.paidDate ?? ""}`)
                  .join("\n");
                const blob = new Blob(["\uFEFF" + headers + rows], { type: "text/csv;charset=utf-8" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `對帳表_${new Date().toISOString().slice(0, 10)}.csv`;
                a.click();
                URL.revokeObjectURL(url);
                toast({ title: "已匯出對帳表" });
              }}
            >
              <Download className="h-4 w-4 mr-2" />
              匯出對帳
            </Button>
            <Button className="btn-gradient-primary" onClick={() => setIsAddModalOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              新增請款
            </Button>
          </div>
        </div>

        {/* 統計卡片 */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4 flex items-center gap-4">
              <div className="h-12 w-12 rounded-lg bg-destructive/10 flex items-center justify-center">
                <Clock className="h-6 w-6 text-destructive" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">待收款</p>
                <p className="text-2xl font-bold text-destructive">{stats.pendingCount} 筆</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-4">
              <div className="h-12 w-12 rounded-lg bg-warning/10 flex items-center justify-center">
                <AlertCircle className="h-6 w-6 text-warning" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">待收金額</p>
                <p className="text-2xl font-bold text-warning">${stats.pendingAmount.toLocaleString()}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-4">
              <div className="h-12 w-12 rounded-lg bg-success/10 flex items-center justify-center">
                <CheckCircle className="h-6 w-6 text-success" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">已收款</p>
                <p className="text-2xl font-bold text-success">{stats.confirmedCount} 筆</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-4">
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <DollarSign className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">已收金額</p>
                <p className="text-2xl font-bold text-primary">${stats.confirmedAmount.toLocaleString()}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 資料列表：篩選 + 搜尋 + 檢視模式 */}
        <Card>
          <CardHeader className="space-y-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <CardTitle className="flex items-center gap-2">
                <Receipt className="h-5 w-5" />
                收款列表
              </CardTitle>
              <div className="flex flex-wrap items-center gap-2">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue placeholder="狀態" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部狀態</SelectItem>
                    <SelectItem value="pending">待收款</SelectItem>
                    <SelectItem value="received">處理中</SelectItem>
                    <SelectItem value="confirmed">已收款</SelectItem>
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
            {filteredPayments.length === 0 ? (
              <p className="text-muted-foreground py-8 text-center">尚無收款紀錄</p>
            ) : viewMode === "list" ? (
              <DataTable
                data={filteredPayments}
                columns={columns}
                searchable={false}
                onRowClick={(row) => {
                  setSelectedPayment(row);
                  setIsModalOpen(true);
                }}
              />
            ) : viewMode === "grid" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {filteredPayments.map((row) => (
                  <button
                    key={row.id}
                    type="button"
                    onClick={() => { setSelectedPayment(row); setIsModalOpen(true); }}
                    className="text-left p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
                  >
                    <p className="font-medium truncate">{row.orderId}</p>
                    <p className="text-sm text-muted-foreground truncate">{row.customerName}</p>
                    <p className="text-sm mt-1 font-medium">${row.amount.toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground mt-1">{row.method}</p>
                    <StatusBadge
                      variant={row.status === "confirmed" ? "paid" : row.status === "pending" ? "unpaid" : "partial"}
                      className="mt-2 text-xs"
                    >
                      {row.status === "confirmed" ? "已收款" : row.status === "pending" ? "待收款" : "處理中"}
                    </StatusBadge>
                  </button>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredPayments.map((row) => (
                  <button
                    key={row.id}
                    type="button"
                    onClick={() => { setSelectedPayment(row); setIsModalOpen(true); }}
                    className="text-left p-5 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold">{row.orderId}</p>
                      <StatusBadge
                        variant={row.status === "confirmed" ? "paid" : row.status === "pending" ? "unpaid" : "partial"}
                      >
                        {row.status === "confirmed" ? "已收款" : row.status === "pending" ? "待收款" : "處理中"}
                      </StatusBadge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{row.customerName}</p>
                    <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                      <span className="text-muted-foreground">金額</span>
                      <span className="font-medium">${row.amount.toLocaleString()}</span>
                      <span className="text-muted-foreground">付款方式</span>
                      <span>{row.method}</span>
                      <span className="text-muted-foreground">到期日</span>
                      <span>{row.dueDate}</span>
                      {row.paidDate && (
                        <>
                          <span className="text-muted-foreground">已付日期</span>
                          <span className="text-success">{row.paidDate}</span>
                        </>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* 新增請款 Modal */}
      <DrawerModal
        open={isAddModalOpen}
        onOpenChange={(open) => {
          setIsAddModalOpen(open);
          if (!open) {
            setNewOrderId("");
            setNewCustomerName("");
            setNewAmount("");
            setNewMethod("銀行轉帳");
            setNewDueDate(new Date().toISOString().split("T")[0]);
          }
        }}
        title="新增請款"
        description="建立一筆請款紀錄，狀態為待收款"
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>訂單編號 *</Label>
            <Input
              value={newOrderId}
              onChange={(e) => setNewOrderId(e.target.value)}
              placeholder="例：O003"
            />
          </div>
          <div className="space-y-2">
            <Label>客戶名稱 *</Label>
            <Input
              value={newCustomerName}
              onChange={(e) => setNewCustomerName(e.target.value)}
              placeholder="例：王小明"
            />
          </div>
          <div className="space-y-2">
            <Label>請款金額 *</Label>
            <Input
              type="number"
              min="1"
              value={newAmount}
              onChange={(e) => setNewAmount(e.target.value)}
              placeholder="例：20000"
            />
          </div>
          <div className="space-y-2">
            <Label>付款方式</Label>
            <Select value={newMethod} onValueChange={setNewMethod}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PAYMENT_METHODS.map((m) => (
                  <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>到期日 *</Label>
            <Input
              type="date"
              value={newDueDate}
              onChange={(e) => setNewDueDate(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={() => setIsAddModalOpen(false)}>
              取消
            </Button>
            <Button
              className="btn-gradient-primary"
              onClick={() => {
                const orderId = newOrderId.trim();
                const customerName = newCustomerName.trim();
                const amount = Number(newAmount);
                const dueDate = newDueDate.trim();
                if (!orderId || !customerName) {
                  toast({ title: "請填寫訂單編號與客戶名稱", variant: "destructive" });
                  return;
                }
                if (!Number.isFinite(amount) || amount <= 0) {
                  toast({ title: "請填寫正確的請款金額", variant: "destructive" });
                  return;
                }
                if (!dueDate) {
                  toast({ title: "請選擇到期日", variant: "destructive" });
                  return;
                }
                const newPayment: Payment = {
                  id: `P${Date.now()}`,
                  orderId,
                  customerName,
                  amount,
                  method: newMethod,
                  status: "pending",
                  dueDate,
                };
                setPayments((prev) => [newPayment, ...prev]);
                toast({ title: "已新增請款", description: `訂單 ${orderId} - ${customerName}` });
                setIsAddModalOpen(false);
                setNewOrderId("");
                setNewCustomerName("");
                setNewAmount("");
                setNewMethod("銀行轉帳");
                setNewDueDate(new Date().toISOString().split("T")[0]);
              }}
            >
              <Plus className="h-4 w-4 mr-2" />
              建立請款
            </Button>
          </div>
        </div>
      </DrawerModal>

      {/* 確認收款 Modal */}
      <DrawerModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title="確認收款"
        description={selectedPayment ? `訂單 ${selectedPayment.orderId} - ${selectedPayment.customerName}` : "確認收款"}
      >
        {selectedPayment ? (
          <div className="space-y-4">
            <div className="bg-muted/50 rounded-lg p-4 text-center">
              <p className="text-sm text-muted-foreground">收款金額</p>
              <p className="text-3xl font-bold text-primary">
                ${selectedPayment.amount.toLocaleString()}
              </p>
            </div>

            <div className="space-y-2">
              <Label>付款方式</Label>
              <Select defaultValue="transfer">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="transfer">銀行轉帳</SelectItem>
                  <SelectItem value="cash">現金</SelectItem>
                  <SelectItem value="check">支票</SelectItem>
                  <SelectItem value="card">信用卡</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>收款日期</Label>
              <Input type="date" defaultValue={new Date().toISOString().split("T")[0]} />
            </div>

            <div className="space-y-2">
              <Label>備註</Label>
              <Input placeholder="選填，例如：帳號後五碼" />
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setIsModalOpen(false)}>
                取消
              </Button>
              <Button
                className="btn-gradient-primary"
                onClick={() => {
                  if (!selectedPayment) return;
                  setPayments((prev) =>
                    prev.map((p) =>
                      p.id === selectedPayment.id
                        ? { ...p, status: "confirmed" as const, paidDate: new Date().toISOString().split("T")[0] }
                        : p
                    )
                  );
                  toast({ title: "收款已確認" });
                  setIsModalOpen(false);
                  setSelectedPayment(null);
                }}
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                確認收款
              </Button>
            </div>
          </div>
        ) : (
          <p className="text-muted-foreground text-sm">請從列表選擇一筆待收款以確認收款。</p>
        )}
      </DrawerModal>
    </AdminLayout>
  );
};

export default BillingPage;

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
import { Plus, Eye, Send, CheckCircle, XCircle, ArrowRight, Search, List, LayoutGrid, LayoutList, FileText } from "lucide-react";
import { DrawerModal } from "@/components/shared/DrawerModal";
import { StatusBadge, quoteStatusLabels } from "@/components/ui/status-badge";
import { mockQuotes, Quote, serviceTypes } from "@/data/mockData";
import { toast } from "@/hooks/use-toast";

type ViewMode = "list" | "grid" | "cards";

const QuotesManagement = () => {
  const [quotes, setQuotes] = useState(mockQuotes);
  const [selectedQuote, setSelectedQuote] = useState<Quote | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filteredQuotes = useMemo(() => {
    let list = quotes;
    if (statusFilter !== "all") list = list.filter((q) => q.status === statusFilter);
    if (!searchQuery.trim()) return list;
    const q = searchQuery.trim().toLowerCase();
    return list.filter((x) => {
      const id = (x.id ?? "").toLowerCase();
      const customer = (x.customerName ?? "").toLowerCase();
      return id.includes(q) || customer.includes(q);
    });
  }, [quotes, statusFilter, searchQuery]);

  const columns: Column<Quote>[] = [
    {
      key: "id",
      label: "報價單號",
      sortable: true,
      render: (value, row) => (
        <div>
          <p className="font-medium">{value}</p>
          <p className="text-sm text-muted-foreground">{row.customerName}</p>
        </div>
      ),
    },
    {
      key: "total",
      label: "金額",
      sortable: true,
      render: (value) => (
        <p className="font-medium">${value.toLocaleString()}</p>
      ),
    },
    {
      key: "status",
      label: "狀態",
      render: (value) => {
        const statusInfo = quoteStatusLabels[value];
        return (
          <StatusBadge variant={statusInfo?.variant}>
            {statusInfo?.label}
          </StatusBadge>
        );
      },
    },
    {
      key: "createdAt",
      label: "建立日期",
      sortable: true,
    },
    {
      key: "validUntil",
      label: "有效期限",
      sortable: true,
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
              setSelectedQuote(row);
              setIsModalOpen(true);
            }}
          >
            <Eye className="h-4 w-4" />
          </Button>
          {row.status === "pending" && (
            <>
              <Button
                variant="outline"
                size="sm"
                className="text-success hover:text-success"
                onClick={(e) => {
                  e.stopPropagation();
                  setQuotes((prev) => prev.map((q) => (q.id === row.id ? { ...q, status: "approved" as const } : q)));
                  toast({ title: "報價已核准" });
                }}
              >
                <CheckCircle className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="text-destructive hover:text-destructive"
                onClick={(e) => {
                  e.stopPropagation();
                  setQuotes((prev) => prev.map((q) => (q.id === row.id ? { ...q, status: "rejected" as const } : q)));
                  toast({ title: "報價已拒絕" });
                }}
              >
                <XCircle className="h-4 w-4" />
              </Button>
            </>
          )}
          {row.status === "approved" && (
            <Button
              variant="outline"
              size="sm"
              className="text-primary hover:text-primary"
              onClick={(e) => {
                e.stopPropagation();
                toast({ title: "已轉為訂單", description: "請至「訂單/工程管理」查看。" });
              }}
            >
              <ArrowRight className="h-4 w-4" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* 頁面標題 */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">報價管理</h1>
            <p className="text-muted-foreground">審核、調整與管理所有報價單</p>
          </div>
          <Button
            className="btn-gradient-primary"
            onClick={() => toast({ title: "新增報價", description: "建議由「客戶管理」為客戶建立報價，或聯絡開發人員串接 API。" })}
          >
            <Plus className="h-4 w-4 mr-2" />
            新增報價
          </Button>
        </div>

        {/* 統計卡片 */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "待審核", value: filteredQuotes.filter((q) => q.status === "pending").length, color: "text-warning" },
            { label: "已核准", value: filteredQuotes.filter((q) => q.status === "approved").length, color: "text-success" },
            { label: "已拒絕", value: filteredQuotes.filter((q) => q.status === "rejected").length, color: "text-destructive" },
            { label: "總報價額", value: `$${filteredQuotes.reduce((sum, q) => sum + q.total, 0).toLocaleString()}`, color: "text-primary" },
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
                <FileText className="h-5 w-5" />
                報價列表
              </CardTitle>
              <div className="flex flex-wrap items-center gap-2">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue placeholder="狀態" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部狀態</SelectItem>
                    <SelectItem value="draft">草稿</SelectItem>
                    <SelectItem value="pending">待審核</SelectItem>
                    <SelectItem value="approved">已核准</SelectItem>
                    <SelectItem value="rejected">已拒絕</SelectItem>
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
                placeholder="搜尋報價單號、客戶名稱…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </CardHeader>
          <CardContent>
            {filteredQuotes.length === 0 ? (
              <p className="text-muted-foreground py-8 text-center">尚無報價單</p>
            ) : viewMode === "list" ? (
              <DataTable
                data={filteredQuotes}
                columns={columns}
                searchable={false}
                onRowClick={(row) => {
                  setSelectedQuote(row);
                  setIsModalOpen(true);
                }}
              />
            ) : viewMode === "grid" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {filteredQuotes.map((row) => (
                  <button
                    key={row.id}
                    type="button"
                    onClick={() => { setSelectedQuote(row); setIsModalOpen(true); }}
                    className="text-left p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
                  >
                    <p className="font-medium truncate">{row.id}</p>
                    <p className="text-sm text-muted-foreground truncate">{row.customerName}</p>
                    <p className="text-sm mt-1 font-medium">${row.total.toLocaleString()}</p>
                    <StatusBadge variant={quoteStatusLabels[row.status]?.variant} className="mt-2 text-xs">
                      {quoteStatusLabels[row.status]?.label}
                    </StatusBadge>
                  </button>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredQuotes.map((row) => (
                  <button
                    key={row.id}
                    type="button"
                    onClick={() => { setSelectedQuote(row); setIsModalOpen(true); }}
                    className="text-left p-5 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold">{row.id}</p>
                      <StatusBadge variant={quoteStatusLabels[row.status]?.variant}>
                        {quoteStatusLabels[row.status]?.label}
                      </StatusBadge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{row.customerName}</p>
                    <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                      <span className="text-muted-foreground">總計</span>
                      <span className="font-medium">${row.total.toLocaleString()}</span>
                      <span className="text-muted-foreground">建立日期</span>
                      <span>{row.createdAt}</span>
                      <span className="text-muted-foreground">有效期限</span>
                      <span>{row.validUntil}</span>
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

      {/* 報價詳情 Modal */}
      <DrawerModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={`報價單 ${selectedQuote?.id}`}
        description={`客戶：${selectedQuote?.customerName}`}
        className="max-w-2xl"
      >
        {selectedQuote && (
          <div className="space-y-6">
            {/* 狀態 */}
            <div className="flex items-center justify-between">
              <StatusBadge variant={quoteStatusLabels[selectedQuote.status]?.variant} size="lg">
                {quoteStatusLabels[selectedQuote.status]?.label}
              </StatusBadge>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">有效期限</p>
                <p className="font-medium">{selectedQuote.validUntil}</p>
              </div>
            </div>

            {/* 項目明細 */}
            <div>
              <h4 className="font-medium mb-3">項目明細</h4>
              <div className="bg-muted/50 rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left p-3">項目</th>
                      <th className="text-center p-3">數量</th>
                      <th className="text-right p-3">單價</th>
                      <th className="text-right p-3">小計</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedQuote.items.map((item) => (
                      <tr key={item.id} className="border-b border-border last:border-0">
                        <td className="p-3">{item.name}</td>
                        <td className="text-center p-3">{item.quantity} {item.unit}</td>
                        <td className="text-right p-3">${item.unitPrice.toLocaleString()}</td>
                        <td className="text-right p-3 font-medium">${item.total.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 金額摘要 */}
            <div className="bg-card border border-border rounded-lg p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span>小計</span>
                <span>${selectedQuote.subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm text-success">
                <span>折扣</span>
                <span>-${selectedQuote.discount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-lg font-bold pt-2 border-t border-border">
                <span>總計</span>
                <span className="text-primary">${selectedQuote.total.toLocaleString()}</span>
              </div>
            </div>

            {/* 操作按鈕 */}
            <div className="flex flex-wrap gap-2">
              {selectedQuote.status === "pending" && (
                <>
                  <Button
                    className="btn-gradient-primary"
                    onClick={() => {
                      if (!selectedQuote) return;
                      setQuotes((prev) => prev.map((q) => (q.id === selectedQuote.id ? { ...q, status: "approved" as const } : q)));
                      toast({ title: "報價已核准" });
                      setIsModalOpen(false);
                      setSelectedQuote(null);
                    }}
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    核准
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => {
                      if (!selectedQuote) return;
                      setQuotes((prev) => prev.map((q) => (q.id === selectedQuote.id ? { ...q, status: "rejected" as const } : q)));
                      toast({ title: "報價已拒絕" });
                      setIsModalOpen(false);
                      setSelectedQuote(null);
                    }}
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    拒絕
                  </Button>
                </>
              )}
              {selectedQuote.status === "approved" && (
                <Button
                  className="btn-gradient-accent"
                  onClick={() => {
                    toast({ title: "已轉為訂單", description: "請至「訂單/工程管理」查看。" });
                    setIsModalOpen(false);
                  }}
                >
                  <ArrowRight className="h-4 w-4 mr-2" />
                  轉為訂單
                </Button>
              )}
              <Button
                variant="outline"
                onClick={() => toast({ title: "已發送", description: `報價單 ${selectedQuote?.id} 已發送給客戶（模擬）。` })}
              >
                <Send className="h-4 w-4 mr-2" />
                發送給客戶
              </Button>
            </div>
          </div>
        )}
      </DrawerModal>
    </AdminLayout>
  );
};

export default QuotesManagement;

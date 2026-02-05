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
import { Plus, PackagePlus, PackageMinus, ClipboardList, AlertTriangle, Package, Search, List, LayoutGrid, LayoutList } from "lucide-react";
import { DrawerModal } from "@/components/shared/DrawerModal";
import { StatusBadge, inventoryStatusLabels } from "@/components/ui/status-badge";
import { mockInventory, InventoryItem } from "@/data/mockData";
import { toast } from "@/hooks/use-toast";

type ViewMode = "list" | "grid" | "cards";

const InventoryPage = () => {
  const [inventory, setInventory] = useState(mockInventory);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<"view" | "in" | "out">("view");
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [transactionQty, setTransactionQty] = useState<string>("");

  const filteredInventory = useMemo(() => {
    let list = inventory;
    if (categoryFilter !== "all") list = list.filter((i) => i.category === categoryFilter);
    if (statusFilter !== "all") list = list.filter((i) => i.status === statusFilter);
    if (!searchQuery.trim()) return list;
    const q = searchQuery.trim().toLowerCase();
    return list.filter((i) => {
      const name = (i.name ?? "").toLowerCase();
      const sku = (i.sku ?? "").toLowerCase();
      const category = (i.category ?? "").toLowerCase();
      return name.includes(q) || sku.includes(q) || category.includes(q);
    });
  }, [inventory, categoryFilter, statusFilter, searchQuery]);

  const columns: Column<InventoryItem>[] = [
    {
      key: "name",
      label: "品名",
      sortable: true,
      render: (value, row) => (
        <div>
          <p className="font-medium">{value}</p>
          <p className="text-sm text-muted-foreground">{row.sku}</p>
        </div>
      ),
    },
    {
      key: "category",
      label: "分類",
    },
    {
      key: "quantity",
      label: "庫存量",
      sortable: true,
      render: (value, row) => (
        <div>
          <p className="font-medium">
            {value} {row.unit}
          </p>
          <p className="text-xs text-muted-foreground">最低 {row.minStock}</p>
        </div>
      ),
    },
    {
      key: "unitCost",
      label: "單位成本",
      sortable: true,
      render: (value) => `$${value.toLocaleString()}`,
    },
    {
      key: "status",
      label: "狀態",
      render: (value) => {
        const statusInfo = inventoryStatusLabels[value];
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
              setSelectedItem(row);
              setModalType("in");
              setTransactionQty("");
              setIsModalOpen(true);
            }}
          >
            <PackagePlus className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedItem(row);
              setModalType("out");
              setTransactionQty("");
              setIsModalOpen(true);
            }}
          >
            <PackageMinus className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  const getStats = () => {
    const total = filteredInventory.length;
    const lowStock = filteredInventory.filter((i) => i.status === "lowStock").length;
    const outOfStock = filteredInventory.filter((i) => i.status === "outOfStock").length;
    const totalValue = filteredInventory.reduce((sum, i) => sum + i.quantity * i.unitCost, 0);
    return { total, lowStock, outOfStock, totalValue };
  };

  const stats = getStats();

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* 頁面標題 */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">材料庫存</h1>
            <p className="text-muted-foreground">管理材料入庫、出庫與盤點</p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => toast({ title: "盤點", description: "已記錄盤點作業（模擬），實際請依庫存系統操作。" })}
            >
              <ClipboardList className="h-4 w-4 mr-2" />
              盤點
            </Button>
            <Button
              className="btn-gradient-primary"
              onClick={() => toast({ title: "新增材料", description: "請聯絡開發人員串接新增材料 API。" })}
            >
              <Plus className="h-4 w-4 mr-2" />
              新增材料
            </Button>
          </div>
        </div>

        {/* 統計卡片 */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4 flex items-center gap-4">
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <Package className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">材料種類</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-4">
              <div className="h-12 w-12 rounded-lg bg-warning/10 flex items-center justify-center">
                <AlertTriangle className="h-6 w-6 text-warning" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">低庫存</p>
                <p className="text-2xl font-bold text-warning">{stats.lowStock}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-4">
              <div className="h-12 w-12 rounded-lg bg-destructive/10 flex items-center justify-center">
                <AlertTriangle className="h-6 w-6 text-destructive" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">缺貨</p>
                <p className="text-2xl font-bold text-destructive">{stats.outOfStock}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">庫存總值</p>
              <p className="text-2xl font-bold text-primary">${stats.totalValue.toLocaleString()}</p>
            </CardContent>
          </Card>
        </div>

        {/* 資料列表：篩選 + 搜尋 + 檢視模式 */}
        <Card>
          <CardHeader className="space-y-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                庫存列表
              </CardTitle>
              <div className="flex flex-wrap items-center gap-2">
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="w-[120px]">
                    <SelectValue placeholder="分類" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部分類</SelectItem>
                    <SelectItem value="扶手">扶手</SelectItem>
                    <SelectItem value="地磚">地磚</SelectItem>
                    <SelectItem value="照明">照明</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[120px]">
                    <SelectValue placeholder="庫存狀態" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部</SelectItem>
                    {Object.entries(inventoryStatusLabels).map(([value, { label }]) => (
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
                placeholder="搜尋品名、SKU、分類…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </CardHeader>
          <CardContent>
            {filteredInventory.length === 0 ? (
              <p className="text-muted-foreground py-8 text-center">尚無材料資料</p>
            ) : viewMode === "list" ? (
              <DataTable
                data={filteredInventory}
                columns={columns}
                searchable={false}
                onRowClick={(row) => {
                  setSelectedItem(row);
                  setModalType("view");
                  setIsModalOpen(true);
                }}
              />
            ) : viewMode === "grid" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {filteredInventory.map((row) => (
                  <button
                    key={row.id}
                    type="button"
                    onClick={() => {
                      setSelectedItem(row);
                      setModalType("view");
                      setIsModalOpen(true);
                    }}
                    className="text-left p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
                  >
                    <p className="font-medium truncate">{row.name}</p>
                    <p className="text-sm text-muted-foreground truncate">{row.sku}</p>
                    <p className="text-sm mt-1">
                      {row.quantity} {row.unit}
                      <span className="text-muted-foreground text-xs ml-1">/ 最低 {row.minStock}</span>
                    </p>
                    <StatusBadge variant={inventoryStatusLabels[row.status]?.variant} className="mt-2 text-xs">
                      {inventoryStatusLabels[row.status]?.label}
                    </StatusBadge>
                  </button>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredInventory.map((row) => (
                  <button
                    key={row.id}
                    type="button"
                    onClick={() => {
                      setSelectedItem(row);
                      setModalType("view");
                      setIsModalOpen(true);
                    }}
                    className="text-left p-5 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold">{row.name}</p>
                      <StatusBadge variant={inventoryStatusLabels[row.status]?.variant}>
                        {inventoryStatusLabels[row.status]?.label}
                      </StatusBadge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{row.sku} · {row.category}</p>
                    <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                      <span className="text-muted-foreground">庫存量</span>
                      <span>{row.quantity} {row.unit}</span>
                      <span className="text-muted-foreground">最低庫存</span>
                      <span>{row.minStock} {row.unit}</span>
                      <span className="text-muted-foreground">單位成本</span>
                      <span>${row.unitCost.toLocaleString()}</span>
                    </div>
                    <div className="mt-3 flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-xs"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedItem(row);
                          setModalType("in");
                          setTransactionQty("");
                          setIsModalOpen(true);
                        }}
                      >
                        <PackagePlus className="h-3 w-3 mr-1" />
                        入庫
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-xs"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedItem(row);
                          setModalType("out");
                          setTransactionQty("");
                          setIsModalOpen(true);
                        }}
                      >
                        <PackageMinus className="h-3 w-3 mr-1" />
                        出庫
                      </Button>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* 入庫/出庫 Modal */}
      <DrawerModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={
          modalType === "in"
            ? "入庫"
            : modalType === "out"
            ? "出庫"
            : selectedItem?.name || "材料詳情"
        }
        description={
          modalType === "view"
            ? `SKU: ${selectedItem?.sku}`
            : `${selectedItem?.name} - 目前庫存: ${selectedItem?.quantity} ${selectedItem?.unit}`
        }
      >
        {selectedItem && modalType !== "view" && (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>數量 ({selectedItem.unit})</Label>
              <Input
                type="number"
                min="1"
                placeholder="請輸入數量"
                value={transactionQty}
                onChange={(e) => setTransactionQty(e.target.value)}
              />
            </div>
            {modalType === "out" && (
              <div className="space-y-2">
                <Label>領料工單</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="選擇工單" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="W001">W001 - 王小明</SelectItem>
                    <SelectItem value="W002">W002 - 王小明</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
            {modalType === "in" && (
              <div className="space-y-2">
                <Label>供應商</Label>
                <Input placeholder="供應商名稱" />
              </div>
            )}
            <div className="space-y-2">
              <Label>備註</Label>
              <Input placeholder="選填" />
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setIsModalOpen(false)}>
                取消
              </Button>
              <Button
                className={modalType === "in" ? "btn-gradient-primary" : "bg-accent text-accent-foreground"}
                onClick={() => {
                  const qty = Math.floor(Number(transactionQty)) || 0;
                  if (qty <= 0) {
                    toast({ title: "請輸入有效數量", variant: "destructive" });
                    return;
                  }
                  if (modalType === "out" && qty > selectedItem.quantity) {
                    toast({ title: "出庫數量不可大於現有庫存", variant: "destructive" });
                    return;
                  }
                  setInventory((prev) =>
                    prev.map((item) => {
                      if (item.id !== selectedItem.id) return item;
                      const newQty = modalType === "in" ? item.quantity + qty : Math.max(0, item.quantity - qty);
                      const status: InventoryItem["status"] =
                        newQty <= 0 ? "outOfStock" : newQty < item.minStock ? "lowStock" : "inStock";
                      return { ...item, quantity: newQty, status };
                    })
                  );
                  toast({ title: modalType === "in" ? "入庫成功" : "出庫成功" });
                  setIsModalOpen(false);
                  setTransactionQty("");
                }}
              >
                {modalType === "in" ? (
                  <>
                    <PackagePlus className="h-4 w-4 mr-2" />
                    確認入庫
                  </>
                ) : (
                  <>
                    <PackageMinus className="h-4 w-4 mr-2" />
                    確認出庫
                  </>
                )}
              </Button>
            </div>
          </div>
        )}

        {selectedItem && modalType === "view" && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-muted/50 rounded-lg p-4">
                <p className="text-sm text-muted-foreground">分類</p>
                <p className="font-medium">{selectedItem.category}</p>
              </div>
              <div className="bg-muted/50 rounded-lg p-4">
                <p className="text-sm text-muted-foreground">庫存量</p>
                <p className="font-medium">
                  {selectedItem.quantity} {selectedItem.unit}
                </p>
              </div>
              <div className="bg-muted/50 rounded-lg p-4">
                <p className="text-sm text-muted-foreground">最低庫存</p>
                <p className="font-medium">
                  {selectedItem.minStock} {selectedItem.unit}
                </p>
              </div>
              <div className="bg-muted/50 rounded-lg p-4">
                <p className="text-sm text-muted-foreground">單位成本</p>
                <p className="font-medium">${selectedItem.unitCost.toLocaleString()}</p>
              </div>
            </div>
            <div className="bg-muted/50 rounded-lg p-4">
              <p className="text-sm text-muted-foreground mb-2">庫存狀態</p>
              <StatusBadge variant={selectedItem.status} size="lg">
                {inventoryStatusLabels[selectedItem.status]?.label}
              </StatusBadge>
            </div>
            <div className="flex gap-2">
              <Button
                className="flex-1 btn-gradient-primary"
                onClick={() => setModalType("in")}
              >
                <PackagePlus className="h-4 w-4 mr-2" />
                入庫
              </Button>
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setModalType("out")}
              >
                <PackageMinus className="h-4 w-4 mr-2" />
                出庫
              </Button>
            </div>
          </div>
        )}
      </DrawerModal>
    </AdminLayout>
  );
};

export default InventoryPage;

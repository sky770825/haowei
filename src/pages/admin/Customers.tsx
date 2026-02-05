import { useState, useMemo } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { DataTable, Column } from "@/components/shared/DataTable";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, FileText, ShoppingCart, Phone, Mail, MapPin, Search, List, LayoutGrid, LayoutList, Users } from "lucide-react";
import { DrawerModal } from "@/components/shared/DrawerModal";
import { mockCustomers, Customer } from "@/data/mockData";
import { toast } from "@/hooks/use-toast";

type ViewMode = "list" | "grid" | "cards";
const TAG_OPTIONS = [
  { value: "all", label: "全部標籤" },
  { value: "VIP", label: "VIP" },
  { value: "老客戶", label: "老客戶" },
  { value: "新客戶", label: "新客戶" },
  { value: "企業客戶", label: "企業客戶" },
];

const CustomersCRM = () => {
  const [customers, setCustomers] = useState(mockCustomers);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isNewCustomer, setIsNewCustomer] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [searchQuery, setSearchQuery] = useState("");
  const [tagFilter, setTagFilter] = useState<string>("all");

  const filteredCustomers = useMemo(() => {
    let list = customers;
    if (tagFilter !== "all") {
      list = list.filter((c) => c.tags.includes(tagFilter));
    }
    if (!searchQuery.trim()) return list;
    const q = searchQuery.trim().toLowerCase();
    return list.filter((c) => {
      const name = (c.name ?? "").toLowerCase();
      const phone = (c.phone ?? "").toLowerCase();
      const address = (c.address ?? "").toLowerCase();
      const tagsStr = (c.tags ?? []).join(" ").toLowerCase();
      return name.includes(q) || phone.includes(q) || address.includes(q) || tagsStr.includes(q);
    });
  }, [customers, tagFilter, searchQuery]);

  const columns: Column<Customer>[] = [
    {
      key: "name",
      label: "姓名",
      sortable: true,
      render: (value, row) => (
        <div>
          <p className="font-medium">{value}</p>
          <p className="text-sm text-muted-foreground">{row.phone}</p>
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
      key: "tags",
      label: "標籤",
      render: (value: string[]) => (
        <div className="flex gap-1 flex-wrap">
          {value.map((tag) => (
            <Badge key={tag} variant="secondary" className="text-xs">
              {tag}
            </Badge>
          ))}
        </div>
      ),
    },
    {
      key: "createdAt",
      label: "建立日期",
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
              toast({ title: "建立報價", description: `為 ${row.name} 建立報價單，請至「報價管理」新增。` });
            }}
          >
            <FileText className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              toast({ title: "建立訂單", description: `為 ${row.name} 建立訂單，請至「訂單/工程管理」操作。` });
            }}
          >
            <ShoppingCart className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  const handleRowClick = (customer: Customer) => {
    setSelectedCustomer(customer);
    setIsNewCustomer(false);
    setIsModalOpen(true);
  };

  const handleNewCustomer = () => {
    setSelectedCustomer({
      id: "",
      name: "",
      phone: "",
      email: "",
      address: "",
      tags: [],
      notes: "",
      createdAt: new Date().toISOString().split("T")[0],
    });
    setIsNewCustomer(true);
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!selectedCustomer) return;
    if (!selectedCustomer.name?.trim() || !selectedCustomer.phone?.trim()) {
      toast({ title: "請填寫姓名與電話", variant: "destructive" });
      return;
    }
    if (isNewCustomer) {
      const newId = `C${String(Date.now()).slice(-6)}`;
      setCustomers((prev) => [{ ...selectedCustomer, id: newId, createdAt: new Date().toISOString().split("T")[0] }, ...prev]);
      toast({ title: "客戶已新增", description: `${selectedCustomer.name} 的資料已儲存` });
    } else {
      setCustomers((prev) => prev.map((c) => (c.id === selectedCustomer.id ? { ...selectedCustomer } : c)));
      toast({ title: "客戶資料已更新", description: `${selectedCustomer.name} 的資料已儲存` });
    }
    setIsModalOpen(false);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* 頁面標題 */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">客戶管理</h1>
            <p className="text-muted-foreground">管理客戶資料與互動紀錄</p>
          </div>
          <Button onClick={handleNewCustomer} className="btn-gradient-primary">
            <Plus className="h-4 w-4 mr-2" />
            新增客戶
          </Button>
        </div>

        {/* 資料列表：搜尋 + 檢視模式 + 表格/網格/卡片 */}
        <Card>
          <CardHeader className="space-y-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                客戶列表
              </CardTitle>
              <div className="flex flex-wrap items-center gap-2">
                <Select value={tagFilter} onValueChange={setTagFilter}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue placeholder="標籤" />
                  </SelectTrigger>
                  <SelectContent>
                    {TAG_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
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
                placeholder="搜尋客戶姓名、電話、地址…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </CardHeader>
          <CardContent>
            {filteredCustomers.length === 0 ? (
              <p className="text-muted-foreground py-8 text-center">尚無客戶資料</p>
            ) : viewMode === "list" ? (
              <DataTable
                data={filteredCustomers}
                columns={columns}
                searchable={false}
                onRowClick={handleRowClick}
              />
            ) : viewMode === "grid" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {filteredCustomers.map((row) => (
                  <button
                    key={row.id}
                    type="button"
                    onClick={() => handleRowClick(row)}
                    className="text-left p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
                  >
                    <p className="font-medium truncate">{row.name}</p>
                    <p className="text-sm text-muted-foreground truncate">{row.phone}</p>
                    <p className="text-xs text-muted-foreground truncate mt-1 max-w-full" title={row.address}>
                      {row.address || "—"}
                    </p>
                    <div className="flex gap-1 flex-wrap mt-2">
                      {row.tags.slice(0, 2).map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredCustomers.map((row) => (
                  <button
                    key={row.id}
                    type="button"
                    onClick={() => handleRowClick(row)}
                    className="text-left p-5 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold">{row.name}</p>
                      <span className="text-xs text-muted-foreground">{row.createdAt}</span>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                      <span className="text-muted-foreground">電話</span>
                      <span>{row.phone}</span>
                      <span className="text-muted-foreground">Email</span>
                      <span className="truncate">{row.email || "—"}</span>
                      <span className="text-muted-foreground">地址</span>
                      <span className="truncate col-span-1" title={row.address}>{row.address || "—"}</span>
                    </div>
                    <div className="flex gap-1 flex-wrap mt-3">
                      {row.tags.map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* 客戶編輯 Modal */}
      <DrawerModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={isNewCustomer ? "新增客戶" : "編輯客戶"}
        description={isNewCustomer ? "填寫客戶基本資料" : `編輯 ${selectedCustomer?.name} 的資料`}
        className="max-w-2xl"
      >
        {selectedCustomer && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>姓名 *</Label>
                <Input
                  value={selectedCustomer.name}
                  onChange={(e) =>
                    setSelectedCustomer({ ...selectedCustomer, name: e.target.value })
                  }
                  placeholder="客戶姓名"
                />
              </div>
              <div className="space-y-2">
                <Label>電話 *</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    value={selectedCustomer.phone}
                    onChange={(e) =>
                      setSelectedCustomer({ ...selectedCustomer, phone: e.target.value })
                    }
                    placeholder="0912-345-678"
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    value={selectedCustomer.email}
                    onChange={(e) =>
                      setSelectedCustomer({ ...selectedCustomer, email: e.target.value })
                    }
                    placeholder="email@example.com"
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>標籤</Label>
                <Input
                  value={selectedCustomer.tags.join(", ")}
                  onChange={(e) =>
                    setSelectedCustomer({
                      ...selectedCustomer,
                      tags: e.target.value.split(",").map((t) => t.trim()),
                    })
                  }
                  placeholder="VIP, 老客戶 (以逗號分隔)"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>地址</Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  value={selectedCustomer.address}
                  onChange={(e) =>
                    setSelectedCustomer({ ...selectedCustomer, address: e.target.value })
                  }
                  placeholder="完整地址"
                  className="pl-10"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>備註</Label>
              <Textarea
                value={selectedCustomer.notes}
                onChange={(e) =>
                  setSelectedCustomer({ ...selectedCustomer, notes: e.target.value })
                }
                placeholder="客戶偏好、特殊需求..."
                rows={3}
              />
            </div>

            {!isNewCustomer && (
              <div className="pt-4 border-t border-border">
                <h4 className="font-medium mb-3">互動紀錄</h4>
                <div className="bg-muted/50 rounded-lg p-4 text-sm text-muted-foreground">
                  <p>2024-06-01: 建立報價單 Q001</p>
                  <p>2024-06-05: 報價核准，轉訂單 O001</p>
                  <p>2024-06-10: 施工進行中</p>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setIsModalOpen(false)}>
                取消
              </Button>
              <Button onClick={handleSave} className="btn-gradient-primary">
                {isNewCustomer ? "新增" : "儲存"}
              </Button>
            </div>
          </div>
        )}
      </DrawerModal>
    </AdminLayout>
  );
};

export default CustomersCRM;

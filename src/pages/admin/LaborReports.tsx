import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { DataTable, Column } from "@/components/shared/DataTable";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PenLine, Eye, Link2, Copy, Plus, List, LayoutGrid, LayoutList, Search } from "lucide-react";
import type { LaborReportWithVendor } from "@/mock/laborReports";
import type { VendorLinkRow } from "@/mock/laborReports";
import { MOCK_LABOR_REPORTS } from "@/mock/laborReports";
import { fetchVendorLaborLinks } from "@/lib/vendorLaborLinks";
import { generateSlug } from "@/lib/slug";
import { toast } from "@/hooks/use-toast";

type LaborReportRow = LaborReportWithVendor;

type ViewMode = "list" | "grid" | "cards";

const categoryLabels: Record<string, string> = {
  "9A9B": "9A/9B",
  "50": "50",
};

function getLaborReportFormUrl(slug: string): string {
  if (typeof window === "undefined") return `${slug}`;
  return `${window.location.origin}/l/${slug}`;
}

const LaborReportsManagement = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [vendorFilter, setVendorFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [searchQuery, setSearchQuery] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);

  const { data: links = [], isLoading: linksLoading } = useQuery({
    queryKey: ["vendor_labor_links"],
    queryFn: fetchVendorLaborLinks,
  });

  const { data: reportCounts } = useQuery({
    queryKey: ["labor_reports_by_vendor_mock"],
    queryFn: async () => {
      const map: Record<string, number> = {};
      MOCK_LABOR_REPORTS.forEach((r) => {
        if (r.vendor_link_id) map[r.vendor_link_id] = (map[r.vendor_link_id] ?? 0) + 1;
      });
      return map;
    },
  });

  const { data: reportsRaw = [], isLoading: reportsLoading } = useQuery({
    queryKey: ["labor_reports_mock"],
    queryFn: async () => MOCK_LABOR_REPORTS,
  });

  const vendors = links.map((v) => ({ id: v.id, name: v.name }));
  const reportsByVendor =
    vendorFilter === "all"
      ? reportsRaw
      : reportsRaw.filter((r) => r.vendor_link_id === vendorFilter);

  const filteredReports = useMemo(() => {
    if (!searchQuery.trim()) return reportsByVendor;
    const q = searchQuery.trim().toLowerCase();
    return reportsByVendor.filter((r) => {
      const vendorName = (r.vendor_labor_links?.name ?? "").toLowerCase();
      return (
        (r.form_number ?? "").toLowerCase().includes(q) ||
        (r.name ?? "").toLowerCase().includes(q) ||
        (r.phone ?? "").toLowerCase().includes(q) ||
        (r.case_number ?? "").toLowerCase().includes(q) ||
        vendorName.includes(q)
      );
    });
  }, [reportsByVendor, searchQuery]);

  const reports = filteredReports;

  const handleDialogOpenChange = (open: boolean) => {
    setDialogOpen(open);
    if (!open) {
      setNewName("");
      setNewSlug("");
      setSlugTouched(false);
    } else if (!slugTouched) {
      setNewSlug(generateSlug(8));
    }
  };

  const handleAddVendor = (e: React.FormEvent) => {
    e.preventDefault();
    const s = newSlug.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-") || generateSlug(8);
    if (!newName.trim()) {
      toast({ title: "請輸入廠商名稱", variant: "destructive" });
      return;
    }
    const newLink: VendorLinkRow = {
      id: `local-${Date.now()}`,
      name: newName.trim(),
      slug: s,
      notes: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    queryClient.setQueryData<VendorLinkRow[]>(["vendor_labor_links"], (prev = []) => [
      newLink,
      ...prev,
    ]);
    setDialogOpen(false);
    setNewName("");
    setNewSlug("");
    setSlugTouched(false);
    toast({ title: "已新增廠商連結（僅前端暫存）" });
  };

  const handleCopyLink = (slugVal: string) => {
    const url = getLaborReportFormUrl(slugVal);
    navigator.clipboard.writeText(url).then(
      () => toast({ title: "已複製連結", description: url }),
      () => toast({ title: "複製失敗", variant: "destructive" })
    );
  };

  const columns: Column<LaborReportRow>[] = [
    {
      key: "form_number",
      label: "勞報單單號",
      sortable: true,
      render: (value) => <span className="font-medium">{value}</span>,
    },
    {
      key: "form_date",
      label: "填表日期",
      render: (value) => (
        <span className="text-sm">{value ? new Date(value).toLocaleDateString("zh-TW") : "—"}</span>
      ),
    },
    {
      key: "vendor_link_id",
      label: "廠商",
      render: (_, row) => (
        <span className="text-sm">{row.vendor_labor_links?.name ?? "—"}</span>
      ),
    },
    {
      key: "name",
      label: "姓名",
      sortable: true,
    },
    {
      key: "phone",
      label: "電話",
      render: (value) => <span className="text-sm">{value || "—"}</span>,
    },
    {
      key: "category",
      label: "類別",
      render: (value) => (
        <Badge variant="outline">{categoryLabels[value] ?? value}</Badge>
      ),
    },
    {
      key: "case_number",
      label: "案場編號",
      render: (value) => <span className="text-sm">{value || "—"}</span>,
    },
    {
      key: "created_at",
      label: "進件時間",
      render: (value) => (
        <span className="text-sm text-muted-foreground">
          {value ? new Date(value).toLocaleDateString("zh-TW", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "—"}
        </span>
      ),
    },
    {
      key: "id",
      label: "操作",
      render: (_, row) => (
        <Button
          variant="outline"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/admin/labor-reports/${row.id}`);
          }}
        >
          <Eye className="h-4 w-4" />
        </Button>
      ),
    },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6 p-4 md:p-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">勞報單</h1>
          <p className="text-muted-foreground">
            廠商連結提供給廠商填寫勞報單，提交後於下方列表依廠商查看
          </p>
        </div>

        {/* 廠商連結區塊（與列表同一頁） */}
        <Card>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4 space-y-0 pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Link2 className="h-4 w-4" />
              廠商連結
            </CardTitle>
            <Dialog open={dialogOpen} onOpenChange={handleDialogOpenChange}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <Plus className="h-4 w-4 mr-1" />
                  新增廠商連結
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>新增廠商連結</DialogTitle>
                  <DialogDescription>
                    建立後產生專屬網址，提供給廠商即可從該連結填寫勞報單。
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleAddVendor}>
                  <div className="grid gap-4 py-4">
                    <div className="space-y-2">
                      <Label>廠商名稱 *</Label>
                      <Input
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        placeholder="例：XX工程行"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>連結代碼（選填）</Label>
                      <Input
                        value={newSlug}
                        onChange={(e) => {
                          setNewSlug(e.target.value);
                          setSlugTouched(true);
                        }}
                        placeholder="例：abc12xyz"
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                      取消
                    </Button>
                    <Button type="submit">建立連結</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent className="pt-0">
            {linksLoading ? (
              <p className="text-sm text-muted-foreground py-4">載入中…</p>
            ) : links.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4">尚無廠商連結，請點「新增廠商連結」</p>
            ) : (
              <ul className="space-y-2">
                {links.map((row) => {
                  const count = reportCounts?.[row.id] ?? 0;
                  return (
                    <li
                      key={row.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-2 border-b border-border/50 last:border-0"
                    >
                      <span className="font-medium text-sm">{row.name}</span>
                      <span className="text-xs text-muted-foreground font-mono truncate max-w-[200px] sm:max-w-none">
                        {getLaborReportFormUrl(row.slug)}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs text-muted-foreground">已提交 {count} 筆</span>
                        <Button variant="outline" size="sm" onClick={() => handleCopyLink(row.slug)}>
                          <Copy className="h-3 w-3 mr-1" />
                          複製
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* 勞報單列表 */}
        <Card>
          <CardHeader className="space-y-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <CardTitle className="flex items-center gap-2">
                <PenLine className="h-5 w-5" />
                勞報單列表
              </CardTitle>
              <div className="flex flex-wrap items-center gap-2">
                <Select value={vendorFilter} onValueChange={setVendorFilter}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="依廠商篩選" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部廠商</SelectItem>
                    {vendors.map((v) => (
                      <SelectItem key={v.id} value={v.id}>
                        {v.name}
                      </SelectItem>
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
                placeholder="搜尋單號、姓名、電話、案場編號…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </CardHeader>
          <CardContent>
            {reportsLoading ? (
              <p className="text-muted-foreground py-8 text-center">載入中…</p>
            ) : reports.length === 0 ? (
              <p className="text-muted-foreground py-8 text-center">
                尚無勞報單，廠商從連結送出後會顯示於此
              </p>
            ) : viewMode === "list" ? (
              <DataTable
                data={reports}
                columns={columns}
                searchable={false}
                emptyMessage=""
                onRowClick={(row) => navigate(`/admin/labor-reports/${row.id}`)}
              />
            ) : viewMode === "grid" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {reports.map((row) => (
                  <button
                    key={row.id}
                    type="button"
                    onClick={() => navigate(`/admin/labor-reports/${row.id}`)}
                    className="text-left p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
                  >
                    <p className="font-medium truncate">{row.form_number}</p>
                    <p className="text-sm text-muted-foreground truncate">
                      {row.vendor_labor_links?.name ?? "—"}
                    </p>
                    <p className="text-sm mt-1">{row.name}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant="outline" className="text-xs">
                        {categoryLabels[row.category] ?? row.category}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {row.form_date ? new Date(row.form_date).toLocaleDateString("zh-TW") : ""}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {reports.map((row) => (
                  <button
                    key={row.id}
                    type="button"
                    onClick={() => navigate(`/admin/labor-reports/${row.id}`)}
                    className="text-left p-5 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold">{row.form_number}</p>
                        <p className="text-sm text-muted-foreground">
                          {row.vendor_labor_links?.name ?? "—"}
                        </p>
                      </div>
                      <Badge variant="outline">{categoryLabels[row.category] ?? row.category}</Badge>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                      <span className="text-muted-foreground">姓名</span>
                      <span>{row.name}</span>
                      <span className="text-muted-foreground">電話</span>
                      <span>{row.phone ?? "—"}</span>
                      <span className="text-muted-foreground">案場編號</span>
                      <span>{row.case_number ?? "—"}</span>
                      <span className="text-muted-foreground">填表日</span>
                      <span>
                        {row.form_date ? new Date(row.form_date).toLocaleDateString("zh-TW") : "—"}
                      </span>
                      <span className="text-muted-foreground">進件時間</span>
                      <span>
                        {row.created_at
                          ? new Date(row.created_at).toLocaleString("zh-TW", {
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "—"}
                      </span>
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
    </AdminLayout>
  );
};

export default LaborReportsManagement;

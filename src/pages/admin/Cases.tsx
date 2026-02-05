import { useState, useEffect, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { DataTable, Column } from "@/components/shared/DataTable";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Badge } from "@/components/ui/badge";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Eye, Inbox, Search, List, LayoutGrid, LayoutList } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { toast } from "@/hooks/use-toast";
import { MOCK_CASES } from "@/mock/cases";

type CaseRow = Database["public"]["Tables"]["cases"]["Row"];
type ViewMode = "list" | "grid" | "cards";

const PAGE_SIZE = 8;

const sourceLabels: Record<string, string> = {
  email: "Email",
  line: "LINE",
  web: "官網",
  other: "其他",
};

const statusLabels: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  new_inquiry: { label: "新詢價", variant: "secondary" },
  qualified: { label: "已篩選(可報價)", variant: "default" },
  pending_data: { label: "待補資料", variant: "outline" },
  quoting: { label: "報價中", variant: "default" },
  pending_approval: { label: "待審核", variant: "outline" },
  quoted_pending_booking: { label: "已報價待預定", variant: "default" },
  deposit_paid: { label: "已付定", variant: "default" },
  dispatched: { label: "已派工", variant: "default" },
  in_progress: { label: "施作中", variant: "default" },
  done_pending_accept: { label: "已完工待驗收", variant: "outline" },
  closed: { label: "已結案", variant: "secondary" },
};

const CasesManagement = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sourceFilter, setSourceFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const status = searchParams.get("status");
    if (status) setStatusFilter(status);
  }, [searchParams]);

  const { data: casesRaw = [], isLoading } = useQuery({
    queryKey: ["cases", statusFilter, sourceFilter],
    queryFn: async () => {
      let q = supabase
        .from("cases")
        .select("*")
        .order("created_at", { ascending: false });
      if (statusFilter !== "all") q = q.eq("status", statusFilter);
      if (sourceFilter !== "all") q = q.eq("source", sourceFilter);
      const { data, error } = await q;
      if (!error && data && data.length > 0) return data as CaseRow[];
      // 後端無資料或表格不存在時使用範例案件
      let list = [...MOCK_CASES].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      if (statusFilter !== "all") list = list.filter((r) => r.status === statusFilter);
      if (sourceFilter !== "all") list = list.filter((r) => r.source === sourceFilter);
      return list;
    },
  });

  const cases = useMemo(() => {
    if (!searchQuery.trim()) return casesRaw;
    const q = searchQuery.trim().toLowerCase();
    return casesRaw.filter((r) => {
      const caseNumber = (r.case_number ?? "").toLowerCase();
      const customerName = (r.customer_name ?? "").toLowerCase();
      const serviceCategory = (r.service_category ?? "").toLowerCase();
      const area = (r.area ?? "").toLowerCase();
      return (
        caseNumber.includes(q) ||
        customerName.includes(q) ||
        serviceCategory.includes(q) ||
        area.includes(q)
      );
    });
  }, [casesRaw, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(cases.length / PAGE_SIZE));
  const paginatedCases = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return cases.slice(start, start + PAGE_SIZE);
  }, [cases, page]);

  useEffect(() => {
    setPage(1);
  }, [searchQuery, statusFilter, sourceFilter]);

  const columns: Column<CaseRow>[] = [
    {
      key: "case_number",
      label: "案件編號",
      sortable: true,
      render: (value, row) => (
        <div>
          <p className="font-medium">{value}</p>
          <p className="text-sm text-muted-foreground">{row.customer_name}</p>
        </div>
      ),
    },
    {
      key: "source",
      label: "來源",
      render: (value) => (
        <Badge variant="outline">{sourceLabels[value] ?? value}</Badge>
      ),
    },
    {
      key: "service_category",
      label: "服務分類",
      render: (value) => (
        <span className="text-sm">{value || "—"}</span>
      ),
    },
    {
      key: "area",
      label: "地區",
      render: (value) => (
        <span className="text-sm">{value || "—"}</span>
      ),
    },
    {
      key: "status",
      label: "狀態",
      render: (value) => {
        const info = statusLabels[value] ?? { label: value, variant: "outline" as const };
        return <Badge variant={info.variant}>{info.label}</Badge>;
      },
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
            navigate(`/admin/cases/${row.id}`);
          }}
        >
          <Eye className="h-4 w-4" />
        </Button>
      ),
    },
  ];

  return (
    <AdminLayout>
      <div className="flex flex-col flex-1 min-h-0 gap-4 p-4 md:p-6">
        <div className="shrink-0">
          <h1 className="text-2xl font-bold tracking-tight">案件池</h1>
          <p className="text-muted-foreground">多管道進件統一管理，篩選與指派</p>
        </div>

        <Card className="flex flex-col flex-1 min-h-0 flex overflow-hidden">
          <CardHeader className="shrink-0 space-y-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <CardTitle className="flex items-center gap-2">
                <Inbox className="h-5 w-5" />
                案件列表
              </CardTitle>
              <div className="flex flex-wrap items-center gap-2">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="狀態" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部狀態</SelectItem>
                    {Object.entries(statusLabels).map(([k, v]) => (
                      <SelectItem key={k} value={k}>{v.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={sourceFilter} onValueChange={setSourceFilter}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue placeholder="來源" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部來源</SelectItem>
                    {Object.entries(sourceLabels).map(([k, v]) => (
                      <SelectItem key={k} value={k}>{v}</SelectItem>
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
                placeholder="搜尋案件編號、客戶名、地區…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </CardHeader>
          <CardContent className="flex flex-col flex-1 min-h-0 overflow-hidden pt-0">
            {isLoading ? (
              <p className="text-muted-foreground py-8 text-center">載入中…</p>
            ) : cases.length === 0 ? (
              <p className="text-muted-foreground py-8 text-center">尚無案件，進件後會顯示於此</p>
            ) : viewMode === "list" ? (
              <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
                <div className="flex-1 min-h-0 overflow-auto border rounded-md">
                  <DataTable
                    data={paginatedCases}
                    columns={columns}
                    searchable={false}
                    emptyMessage=""
                    onRowClick={(row) => navigate(`/admin/cases/${row.id}`)}
                  />
                </div>
                {totalPages > 1 && (
                  <div className="shrink-0 mt-4 flex items-center justify-between border-t pt-4">
                    <p className="text-sm text-muted-foreground">
                      共 {cases.length} 筆，第 {page} / {totalPages} 頁
                    </p>
                    <Pagination>
                      <PaginationContent>
                        <PaginationItem>
                          <PaginationPrevious
                            href="#"
                            onClick={(e) => {
                              e.preventDefault();
                              if (page > 1) setPage(page - 1);
                            }}
                            className={page <= 1 ? "pointer-events-none opacity-50" : ""}
                          />
                        </PaginationItem>
                        <PaginationItem>
                          <span className="px-4 py-2 text-sm">
                            第 {page} / {totalPages} 頁
                          </span>
                        </PaginationItem>
                        <PaginationItem>
                          <PaginationNext
                            href="#"
                            onClick={(e) => {
                              e.preventDefault();
                              if (page < totalPages) setPage(page + 1);
                            }}
                            className={page >= totalPages ? "pointer-events-none opacity-50" : ""}
                          />
                        </PaginationItem>
                      </PaginationContent>
                    </Pagination>
                  </div>
                )}
              </div>
            ) : viewMode === "grid" ? (
              <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
                <div className="flex-1 min-h-0 overflow-auto">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                    {paginatedCases.map((row) => (
                  <button
                    key={row.id}
                    type="button"
                    onClick={() => navigate(`/admin/cases/${row.id}`)}
                    className="text-left p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
                  >
                    <p className="font-medium truncate">{row.case_number}</p>
                    <p className="text-sm text-muted-foreground truncate">{row.customer_name ?? "—"}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant="outline" className="text-xs">
                        {sourceLabels[row.source] ?? row.source}
                      </Badge>
                      <Badge variant={statusLabels[row.status]?.variant ?? "outline"} className="text-xs">
                        {statusLabels[row.status]?.label ?? row.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {row.created_at
                        ? new Date(row.created_at).toLocaleDateString("zh-TW", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })
                        : "—"}
                    </p>
                  </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : null}
            {viewMode === "cards" && (
              <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
                <div className="flex-1 min-h-0 overflow-auto">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {paginatedCases.map((row) => (
                  <button
                    key={row.id}
                    type="button"
                    onClick={() => navigate(`/admin/cases/${row.id}`)}
                    className="text-left p-5 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold">{row.case_number}</p>
                        <p className="text-sm text-muted-foreground">{row.customer_name ?? "—"}</p>
                      </div>
                      <Badge variant={statusLabels[row.status]?.variant ?? "outline"}>
                        {statusLabels[row.status]?.label ?? row.status}
                      </Badge>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                      <span className="text-muted-foreground">來源</span>
                      <span>{sourceLabels[row.source] ?? row.source}</span>
                      <span className="text-muted-foreground">服務分類</span>
                      <span>{row.service_category ?? "—"}</span>
                      <span className="text-muted-foreground">地區</span>
                      <span>{row.area ?? "—"}</span>
                      <span className="text-muted-foreground">進件時間</span>
                      <span>
                        {row.created_at
                          ? new Date(row.created_at).toLocaleString("zh-TW", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })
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
                </div>
              </div>
            )}
            {!isLoading && cases.length > 0 && totalPages > 1 && viewMode !== "list" && (
              <div className="shrink-0 mt-4 flex items-center justify-between border-t pt-4">
                <p className="text-sm text-muted-foreground">
                  共 {cases.length} 筆，第 {page} / {totalPages} 頁
                </p>
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          if (page > 1) setPage(page - 1);
                        }}
                        className={page <= 1 ? "pointer-events-none opacity-50" : ""}
                      />
                    </PaginationItem>
                    <PaginationItem>
                      <span className="px-4 py-2 text-sm">
                        第 {page} / {totalPages} 頁
                      </span>
                    </PaginationItem>
                    <PaginationItem>
                      <PaginationNext
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          if (page < totalPages) setPage(page + 1);
                        }}
                        className={page >= totalPages ? "pointer-events-none opacity-50" : ""}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default CasesManagement;

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Link2, Copy, Plus } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { generateSlug } from "@/lib/slug";
import type { VendorLinkRow } from "@/mock/laborReports";
import { MOCK_LABOR_REPORTS } from "@/mock/laborReports";
import { fetchVendorLaborLinks } from "@/lib/vendorLaborLinks";

function getLaborReportFormUrl(slug: string): string {
  if (typeof window === "undefined") return `${slug}`;
  return `${window.location.origin}/l/${slug}`;
}

function copyToClipboard(text: string) {
  return navigator.clipboard.writeText(text);
}

const VendorLaborLinksManagement = () => {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);

  // 優先與後台 vendor_labor_links 同步，失敗則用前端範例
  const { data: links = [], isLoading } = useQuery({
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

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) {
      setName("");
      setSlug("");
      setSlugTouched(false);
    } else if (!slugTouched) {
      setSlug(generateSlug(8));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const s = slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-") || generateSlug(8);
    if (!name.trim()) {
      toast({ title: "請輸入廠商名稱", variant: "destructive" });
      return;
    }
    // 僅在前端暫存新增，實際重新整理後仍以 MOCK 資料為主
    const newLink: VendorLinkRow = {
      id: `local-${Date.now()}`,
      name: name.trim(),
      slug: s,
      notes: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    // 直接用快取更新目前畫面（不寫入資料庫）
    queryClient.setQueryData<VendorLinkRow[]>(["vendor_labor_links"], (prev = []) => [
      newLink,
      ...prev,
    ]);
    setOpen(false);
    setName("");
    setSlug("");
    setSlugTouched(false);
    toast({ title: "已在畫面中新增範例廠商（僅前端）" });
  };

  const handleCopy = (slugVal: string) => {
    const url = getLaborReportFormUrl(slugVal);
    copyToClipboard(url).then(
      () => toast({ title: "已複製連結", description: url }),
      () => toast({ title: "複製失敗", variant: "destructive" })
    );
  };

  return (
    <AdminLayout>
      <div className="space-y-6 p-4 md:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">廠商勞報單連結</h1>
            <p className="text-muted-foreground">
              每個廠商一個專屬連結，提供給廠商後即可在獨立網頁填寫勞報單，提交後於勞報單列表依廠商查看
            </p>
          </div>
          <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                新增廠商連結
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>新增廠商連結</DialogTitle>
                <DialogDescription>
                  建立後會產生專屬網址，請將連結提供給該廠商，廠商從該連結填寫的勞報單會歸在此廠商下。
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit}>
                <div className="grid gap-4 py-4">
                  <div className="space-y-2">
                    <Label>廠商名稱 *</Label>
                    <Input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="例：XX工程行"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>連結代碼（選填，不填則自動產生）</Label>
                    <Input
                      value={slug}
                      onChange={(e) => {
                        setSlug(e.target.value);
                        setSlugTouched(true);
                      }}
                      onBlur={() => setSlugTouched(true)}
                      placeholder="例：abc12xyz"
                    />
                    <p className="text-xs text-muted-foreground">
                      網址為：{typeof window !== "undefined" ? getLaborReportFormUrl(slug || "xxx") : "/l/xxx"}
                    </p>
                  </div>
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                    取消
                  </Button>
                  <Button type="submit">建立連結</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Link2 className="h-5 w-5" />
              廠商列表
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p className="text-muted-foreground py-8 text-center">載入中…</p>
            ) : links.length === 0 ? (
              <p className="text-muted-foreground py-8 text-center">尚無廠商連結，請點「新增廠商連結」建立</p>
            ) : (
              <ul className="divide-y">
                {links.map((row) => {
                  const url = getLaborReportFormUrl(row.slug);
                  const count = reportCounts?.[row.id] ?? 0;
                  return (
                    <li key={row.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4 first:pt-0">
                      <div>
                        <p className="font-medium">{row.name}</p>
                        <p className="text-sm text-muted-foreground font-mono">{url}</p>
                        {row.notes && <p className="text-sm text-muted-foreground mt-1">{row.notes}</p>}
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-sm text-muted-foreground">已提交 {count} 筆</span>
                        <Button variant="outline" size="sm" onClick={() => handleCopy(row.slug)}>
                          <Copy className="h-4 w-4 mr-1" />
                          複製連結
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default VendorLaborLinksManagement;

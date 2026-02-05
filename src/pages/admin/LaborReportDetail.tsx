import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, PenLine, User, CreditCard, FileText } from "lucide-react";
import type { LaborReportWithVendor } from "@/mock/laborReports";
import { MOCK_LABOR_REPORTS } from "@/mock/laborReports";

type LaborReportRow = LaborReportWithVendor;

const categoryLabels: Record<string, string> = {
  "9A9B": "9A/9B",
  "50": "50",
};

const nationalityLabels: Record<string, string> = {
  citizen: "本國人",
  foreign_183: "外國人（在台滿 183 天）",
  foreign_under183: "外國人（在台未滿 183 天）",
};

const LaborReportDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: report, isLoading } = useQuery({
    queryKey: ["labor_report", id],
    queryFn: async () => {
      if (!id) return null;
      return (MOCK_LABOR_REPORTS.find((r) => r.id === id) ?? null) as LaborReportRow | null;
    },
    enabled: !!id,
  });

  if (isLoading || !report) {
    return (
      <AdminLayout>
        <div className="p-6">
          {isLoading ? (
            <p className="text-muted-foreground">載入中…</p>
          ) : (
            <p className="text-muted-foreground">找不到該勞報單</p>
          )}
          <Button variant="ghost" className="mt-4" onClick={() => navigate("/admin/labor-reports")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            返回列表
          </Button>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6 p-4 md:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate("/admin/labor-reports")}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
                <PenLine className="h-6 w-6" />
                {report.form_number}
              </h1>
              <p className="text-muted-foreground">
                填表日 {new Date(report.form_date).toLocaleDateString("zh-TW")} · 進件 {new Date(report.created_at).toLocaleString("zh-TW")}
                {report.vendor_labor_links?.name && ` · 廠商：${report.vendor_labor_links.name}`}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {report.vendor_labor_links?.name && (
              <Badge variant="secondary">{report.vendor_labor_links.name}</Badge>
            )}
            <Badge variant="outline">{categoryLabels[report.category] ?? report.category}</Badge>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* 基本資訊 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                基本資訊
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-2 text-sm">
                <span className="text-muted-foreground">勞報單單號</span>
                <span>{report.form_number}</span>
                <span className="text-muted-foreground">填表日期</span>
                <span>{new Date(report.form_date).toLocaleDateString("zh-TW")}</span>
                <span className="text-muted-foreground">類別</span>
                <span>{categoryLabels[report.category] ?? report.category}</span>
                <span className="text-muted-foreground">案場編號</span>
                <span>{report.case_number || "—"}</span>
              </div>
              <Separator />
              <div>
                <p className="text-sm text-muted-foreground mb-1">勞務款項說明</p>
                <p className="text-sm whitespace-pre-wrap">{report.service_payment_desc || "—"}</p>
              </div>
              {report.withholding_code && (
                <>
                  <Separator />
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <span className="text-muted-foreground">(50) 代扣所得</span>
                    <span>{report.withholding_code}</span>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* 個人資料 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                個人資料
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-2 text-sm">
                <span className="text-muted-foreground">姓名</span>
                <span>{report.name}</span>
                <span className="text-muted-foreground">電話</span>
                <span>{report.phone}</span>
                <span className="text-muted-foreground">生日</span>
                <span>{new Date(report.birthday).toLocaleDateString("zh-TW")}</span>
                <span className="text-muted-foreground">身分證字號</span>
                <span>{report.id_number}</span>
                <span className="text-muted-foreground">國籍</span>
                <span>{nationalityLabels[report.nationality] ?? report.nationality}</span>
                <span className="text-muted-foreground col-span-2">戶籍地址</span>
                <span className="col-span-2">{report.address}</span>
              </div>
            </CardContent>
          </Card>

          {/* 銀行帳戶 */}
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                銀行帳戶
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 text-sm">
                <div>
                  <span className="text-muted-foreground">戶名</span>
                  <p>{report.account_name}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">銀行名稱</span>
                  <p>{report.bank_name}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">銀行代碼</span>
                  <p>{report.bank_code}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">分行名稱</span>
                  <p>{report.branch_name}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">分行代號</span>
                  <p>{report.branch_code}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">銀行帳號</span>
                  <p>{report.bank_account}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 簽名 */}
          {report.signature_data && (
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>簽名</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="border rounded-lg p-4 bg-muted/30 inline-block">
                  <img
                    src={report.signature_data}
                    alt="簽名"
                    className="max-h-40 w-auto object-contain"
                  />
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

export default LaborReportDetailPage;

import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, FileText, History, MessageSquare } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type CaseRow = Database["public"]["Tables"]["cases"]["Row"];
type IntakeLogRow = Database["public"]["Tables"]["intake_logs"]["Row"];
type CaseStatusLogRow = Database["public"]["Tables"]["case_status_logs"]["Row"];

const sourceLabels: Record<string, string> = {
  email: "Email",
  line: "LINE",
  web: "官網",
  other: "其他",
};

const statusLabels: Record<string, string> = {
  new_inquiry: "新詢價",
  qualified: "已篩選(可報價)",
  pending_data: "待補資料",
  quoting: "報價中",
  pending_approval: "待審核",
  quoted_pending_booking: "已報價待預定",
  deposit_paid: "已付定",
  dispatched: "已派工",
  in_progress: "施作中",
  done_pending_accept: "已完工待驗收",
  closed: "已結案",
};

const CaseDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: caseData, isLoading: caseLoading } = useQuery({
    queryKey: ["case", id],
    queryFn: async () => {
      if (!id) return null;
      const { data, error } = await supabase
        .from("cases")
        .select("*")
        .eq("id", id)
        .single();
      if (error) throw error;
      return data as CaseRow;
    },
    enabled: !!id,
  });

  const { data: intakeLogs = [] } = useQuery({
    queryKey: ["intake_logs", id],
    queryFn: async () => {
      if (!id) return [];
      const { data, error } = await supabase
        .from("intake_logs")
        .select("*")
        .eq("case_id", id)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data as IntakeLogRow[];
    },
    enabled: !!id,
  });

  const { data: statusLogs = [] } = useQuery({
    queryKey: ["case_status_logs", id],
    queryFn: async () => {
      if (!id) return [];
      const { data, error } = await supabase
        .from("case_status_logs")
        .select("*")
        .eq("case_id", id)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data as CaseStatusLogRow[];
    },
    enabled: !!id,
  });

  if (caseLoading || !caseData) {
    return (
      <AdminLayout>
        <div className="p-6">
          {caseLoading ? (
            <p className="text-muted-foreground">載入中…</p>
          ) : (
            <p className="text-muted-foreground">找不到該案件</p>
          )}
          <Button variant="ghost" className="mt-4" onClick={() => navigate("/admin/cases")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            返回列表
          </Button>
        </div>
      </AdminLayout>
    );
  }

  const c = caseData;

  return (
    <AdminLayout>
      <div className="space-y-6 p-4 md:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate("/admin/cases")}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">{c.case_number}</h1>
              <p className="text-muted-foreground">
                {sourceLabels[c.source] ?? c.source} · {statusLabels[c.status] ?? c.status}
              </p>
            </div>
          </div>
          <Badge variant="outline" className="w-fit">
            {statusLabels[c.status] ?? c.status}
          </Badge>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* 基本資料 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                基本資料
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div>
                <span className="text-muted-foreground">客戶姓名</span>
                <p className="font-medium">{c.customer_name}</p>
              </div>
              <div>
                <span className="text-muted-foreground">電話</span>
                <p className="font-medium">{c.phone}</p>
              </div>
              {c.email && (
                <div>
                  <span className="text-muted-foreground">Email</span>
                  <p className="font-medium">{c.email}</p>
                </div>
              )}
              <div>
                <span className="text-muted-foreground">服務分類</span>
                <p className="font-medium">{c.service_category || "—"}</p>
              </div>
              <div>
                <span className="text-muted-foreground">地址／地區</span>
                <p className="font-medium">{c.address || "—"} {c.area ? `（${c.area}）` : ""}</p>
              </div>
              <div>
                <span className="text-muted-foreground">期望時間</span>
                <p className="font-medium">{c.preferred_time || "—"}</p>
              </div>
              {c.tags && c.tags.length > 0 && (
                <div>
                  <span className="text-muted-foreground">標籤</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {c.tags.map((t) => (
                      <Badge key={t} variant="secondary" className="text-xs">{t}</Badge>
                    ))}
                  </div>
                </div>
              )}
              {c.notes && (
                <div>
                  <span className="text-muted-foreground">備註</span>
                  <p className="font-medium whitespace-pre-wrap">{c.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* 進件紀錄 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                進件紀錄
              </CardTitle>
            </CardHeader>
            <CardContent>
              {intakeLogs.length === 0 ? (
                <p className="text-sm text-muted-foreground">尚無進件紀錄</p>
              ) : (
                <ul className="space-y-4">
                  {intakeLogs.map((log) => (
                    <li key={log.id} className="border-l-2 border-muted pl-4 py-2">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                        <Badge variant="outline">{sourceLabels[log.channel] ?? log.channel}</Badge>
                        <span>{new Date(log.created_at).toLocaleString("zh-TW")}</span>
                      </div>
                      <p className="text-sm whitespace-pre-wrap">{log.raw_content || "—"}</p>
                      {log.attachments && log.attachments.length > 0 && (
                        <p className="text-xs text-muted-foreground mt-1">
                          附件：{log.attachments.length} 個
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        {/* 狀態歷程 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <History className="h-5 w-5" />
              狀態歷程
            </CardTitle>
          </CardHeader>
          <CardContent>
            {statusLogs.length === 0 ? (
              <p className="text-sm text-muted-foreground">尚無狀態變更紀錄</p>
            ) : (
              <ul className="space-y-3">
                {statusLogs.map((log) => (
                  <li key={log.id} className="flex items-start gap-3 text-sm">
                    <span className="text-muted-foreground shrink-0 w-32">
                      {new Date(log.created_at).toLocaleString("zh-TW")}
                    </span>
                    <span>
                      {log.from_status ? `${statusLabels[log.from_status] ?? log.from_status} → ` : ""}
                      <strong>{statusLabels[log.to_status] ?? log.to_status}</strong>
                      {log.note && `（${log.note}）`}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default CaseDetailPage;

import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { StandaloneFormLayout } from "@/components/layout/StandaloneFormLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { SignaturePad } from "@/components/shared/SignaturePad";
import { FileUploader } from "@/components/shared/FileUploader";
import { HelpCircle, FolderOpen } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import type { Database } from "@/integrations/supabase/types";
import { fetchVendorLaborLinks } from "@/lib/vendorLaborLinks";

type LaborReportInsert = Database["public"]["Tables"]["labor_reports"]["Insert"];

function generateFormNumber() {
  const y = new Date().getFullYear();
  const n = String(Math.floor(Math.random() * 999) + 1).padStart(3, "0");
  return `勞報-${y}-${n}`;
}

export default function LaborReportByVendorPage() {
  const { slug } = useParams<{ slug: string }>();
  const [formNumber] = useState(() => generateFormNumber());
  const [formDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [category, setCategory] = useState<"9A9B" | "50">("9A9B");
  const [nationality, setNationality] = useState<"citizen" | "foreign_183" | "foreign_under183">("citizen");
  const [signatureDataUrl, setSignatureDataUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 與後台廠商列表同步，失敗則用前端範例
  const { data: vendorOptions = [], isLoading: vendorLoading } = useQuery({
    queryKey: ["vendor_labor_links"],
    queryFn: fetchVendorLaborLinks,
  });

  const [selectedVendorId, setSelectedVendorId] = useState<string | null>(null);

  useEffect(() => {
    if (!slug || vendorOptions.length === 0) return;
    const found = vendorOptions.find((v) => v.slug === slug);
    if (found) {
      setSelectedVendorId(found.id);
    }
  }, [slug, vendorOptions]);

  const selectedVendor = vendorOptions.find((v) => v.id === selectedVendorId) || null;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!signatureDataUrl) {
      toast({ title: "請在簽名區完成簽名", variant: "destructive" });
      return;
    }
    if (!selectedVendor) {
      toast({ title: "請先選擇廠商", variant: "destructive" });
      return;
    }
    const form = e.currentTarget;
    const formData = new FormData(form);
    const raw = Object.fromEntries(formData.entries()) as Record<string, string>;
    const payload: LaborReportInsert = {
      form_number: raw.form_number ?? formNumber,
      form_date: raw.form_date ?? formDate,
      category: (raw.category ?? category) as "9A9B" | "50",
      case_number: raw.case_number?.trim() || null,
      service_payment_desc: raw.service_payment_desc ?? "",
      withholding_code: raw.withholding_code ?? null,
      name: raw.name ?? "",
      phone: raw.phone ?? "",
      birthday: raw.birthday ?? "",
      id_number: raw.id_number ?? "",
      nationality: (raw.nationality ?? nationality) as LaborReportInsert["nationality"],
      address: raw.address ?? "",
      account_name: raw.account_name ?? "",
      bank_name: raw.bank_name ?? "",
      bank_code: raw.bank_code ?? "",
      branch_name: raw.branch_name ?? "",
      branch_code: raw.branch_code ?? "",
      bank_account: raw.bank_account ?? "",
      signature_data: signatureDataUrl,
      vendor_link_id: selectedVendor.id,
    };
    setIsSubmitting(true);
    const { error } = await supabase.from("labor_reports").insert(payload);
    setIsSubmitting(false);
    if (error) {
      toast({ title: "送出失敗", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "勞報單已送出", description: "簽名已同步，無紙化歸檔。" });
  };

  if (vendorLoading) {
    return (
      <StandaloneFormLayout>
        <div className="container py-12 text-center text-muted-foreground">載入中…</div>
      </StandaloneFormLayout>
    );
  }

  return (
    <StandaloneFormLayout vendorName={selectedVendor?.name}>
      <div className="container py-6 md:py-10">
        <div className="max-w-3xl mx-auto space-y-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>選擇廠商</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Label>請先選擇您的廠商名稱 *</Label>
                <select
                  className="mt-1 block w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  value={selectedVendorId ?? ""}
                  onChange={(e) => setSelectedVendorId(e.target.value || null)}
                  required
                >
                  <option value="">請選擇廠商</option>
                  {vendorOptions.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name}
                    </option>
                  ))}
                </select>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>基本資訊</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>勞報單單號</Label>
                    <Input name="form_number" value={formNumber} readOnly className="bg-muted" />
                  </div>
                  <div className="space-y-2">
                    <Label className="flex items-center gap-1">填表日期</Label>
                    <Input name="form_date" type="date" defaultValue={formDate} required />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-1">檔案上傳</Label>
                  <FileUploader accept="image/*,.pdf" multiple maxFiles={5} />
                </div>
                <div className="space-y-2">
                  <Label>勞報單類別 *</Label>
                  <RadioGroup
                    value={category}
                    onValueChange={(v) => setCategory(v as "9A9B" | "50")}
                    className="flex gap-6"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="9A9B" id="cat-9a9b" />
                      <Label htmlFor="cat-9a9b" className="font-normal">9A/9B</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="50" id="cat-50" />
                      <Label htmlFor="cat-50" className="font-normal">50</Label>
                    </div>
                  </RadioGroup>
                  <input type="hidden" name="category" value={category} />
                </div>
                <div className="space-y-2">
                  <Label>案場編號</Label>
                  <Input name="case_number" placeholder="請輸入案場編號" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>費用</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>勞務款項說明 *</Label>
                  <Textarea name="service_payment_desc" placeholder="請說明勞務款項" required rows={3} />
                </div>
                <div className="space-y-2">
                  <Label>(50) 代扣所得</Label>
                  <Input name="withholding_code" defaultValue="90501" readOnly className="bg-muted max-w-[200px]" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>單次</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>姓名 *</Label>
                    <Input name="name" required placeholder="請輸入姓名" />
                  </div>
                  <div className="space-y-2">
                    <Label>連絡電話 *</Label>
                    <Input name="phone" type="tel" required placeholder="請輸入電話" />
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>生日 *</Label>
                    <Input name="birthday" type="date" required />
                  </div>
                  <div className="space-y-2">
                    <Label>身分證字號 *</Label>
                    <Input name="id_number" required placeholder="請輸入身分證字號" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>國籍 *</Label>
                  <RadioGroup
                    value={nationality}
                    onValueChange={(v) => setNationality(v as typeof nationality)}
                    className="flex flex-col gap-2"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="citizen" id="nat-citizen" />
                      <Label htmlFor="nat-citizen" className="font-normal">本國人</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="foreign_183" id="nat-f183" />
                      <Label htmlFor="nat-f183" className="font-normal">外國人（在台滿 183 天）</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="foreign_under183" id="nat-fu183" />
                      <Label htmlFor="nat-fu183" className="font-normal">外國人（在台未滿 183 天）</Label>
                    </div>
                  </RadioGroup>
                  <input type="hidden" name="nationality" value={nationality} />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-1">戶籍地址 *</Label>
                  <div className="relative">
                    <Input name="address" required placeholder="請輸入戶籍地址" className="pr-10" />
                    <button type="button" className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" title="查詢地址">
                      <HelpCircle className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>戶名 *</Label>
                    <Input name="account_name" required placeholder="銀行戶名" />
                  </div>
                  <div className="space-y-2">
                    <Label>銀行名稱 *</Label>
                    <Input name="bank_name" required placeholder="請輸入銀行名稱" />
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>銀行代碼 *</Label>
                    <Input name="bank_code" required placeholder="例如 005" />
                  </div>
                  <div className="space-y-2">
                    <Label>分行名稱 *</Label>
                    <Input name="branch_name" required placeholder="請輸入分行名稱" />
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>分行代號 *</Label>
                    <Input name="branch_code" required placeholder="請輸入分行代號" />
                  </div>
                  <div className="space-y-2">
                    <Label>銀行帳號 *</Label>
                    <Input name="bank_account" required placeholder="請輸入銀行帳號" />
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-3">
                  <div className="space-y-2">
                    <Label>存摺封面</Label>
                    <FileUploader accept="image/*" multiple={false} maxFiles={1} />
                  </div>
                  <div className="space-y-2">
                    <Label>身分證正面</Label>
                    <FileUploader accept="image/*" multiple={false} maxFiles={1} />
                  </div>
                  <div className="space-y-2">
                    <Label>身分證反面</Label>
                    <FileUploader accept="image/*" multiple={false} maxFiles={1} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>簽名</CardTitle>
                <p className="text-sm text-muted-foreground">請於下方框內手寫簽名（支援手機觸控）</p>
              </CardHeader>
              <CardContent>
                <SignaturePad onSignatureChange={setSignatureDataUrl} width={500} height={180} className="max-w-full" />
                <input type="hidden" name="signature_data" value={signatureDataUrl ?? ""} />
              </CardContent>
            </Card>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button type="submit" size="lg" className="flex-1 sm:flex-none" disabled={isSubmitting}>
                {isSubmitting ? "送出中…" : "送出勞報單"}
              </Button>
              <Button type="button" variant="outline" size="lg" onClick={() => window.print()}>
                列印預覽
              </Button>
            </div>
          </form>
        </div>
      </div>
    </StandaloneFormLayout>
  );
}

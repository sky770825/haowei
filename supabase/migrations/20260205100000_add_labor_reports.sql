-- =============================================
-- 勞報單（外部填寫後由後台收取）
-- =============================================

CREATE TABLE public.labor_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  -- 基本資訊
  form_number TEXT NOT NULL,
  form_date DATE NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('9A9B', '50')),
  case_number TEXT,
  -- 費用
  service_payment_desc TEXT NOT NULL,
  withholding_code TEXT,
  -- 個人資料
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  birthday DATE NOT NULL,
  id_number TEXT NOT NULL,
  nationality TEXT NOT NULL CHECK (nationality IN ('citizen', 'foreign_183', 'foreign_under183')),
  address TEXT NOT NULL,
  account_name TEXT NOT NULL,
  bank_name TEXT NOT NULL,
  bank_code TEXT NOT NULL,
  branch_name TEXT NOT NULL,
  branch_code TEXT NOT NULL,
  bank_account TEXT NOT NULL,
  -- 簽名（base64 圖）
  signature_data TEXT,
  -- 附件（日後可存 Storage URL）
  attachments_meta JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_labor_reports_form_number ON public.labor_reports(form_number);
CREATE INDEX idx_labor_reports_created_at ON public.labor_reports(created_at DESC);
CREATE INDEX idx_labor_reports_case_number ON public.labor_reports(case_number);
CREATE INDEX idx_labor_reports_name ON public.labor_reports(name);

CREATE TRIGGER update_labor_reports_updated_at
  BEFORE UPDATE ON public.labor_reports FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- RLS：匿名可新增（公開表單送出），僅後台人員可查詢/更新
ALTER TABLE public.labor_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert labor_reports"
  ON public.labor_reports FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Staff can view labor_reports"
  ON public.labor_reports FOR SELECT
  USING (public.is_staff_or_admin());

CREATE POLICY "Staff can update labor_reports"
  ON public.labor_reports FOR UPDATE
  USING (public.is_staff_or_admin());

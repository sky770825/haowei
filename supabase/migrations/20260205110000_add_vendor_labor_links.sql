-- =============================================
-- 廠商勞報單專屬連結（每個廠商一個獨立網址）
-- =============================================

CREATE TABLE public.vendor_labor_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_vendor_labor_links_slug ON public.vendor_labor_links(slug);

CREATE TRIGGER update_vendor_labor_links_updated_at
  BEFORE UPDATE ON public.vendor_labor_links FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- 勞報單關聯廠商連結
ALTER TABLE public.labor_reports
  ADD COLUMN IF NOT EXISTS vendor_link_id UUID REFERENCES public.vendor_labor_links(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_labor_reports_vendor_link_id ON public.labor_reports(vendor_link_id);

-- RLS
ALTER TABLE public.vendor_labor_links ENABLE ROW LEVEL SECURITY;

-- 匿名可讀（獨立表單頁需依 slug 取得廠商名稱）
CREATE POLICY "Anyone can read vendor_labor_links"
  ON public.vendor_labor_links FOR SELECT
  USING (true);

CREATE POLICY "Staff can manage vendor_labor_links"
  ON public.vendor_labor_links FOR ALL
  USING (public.is_staff_or_admin())
  WITH CHECK (public.is_staff_or_admin());

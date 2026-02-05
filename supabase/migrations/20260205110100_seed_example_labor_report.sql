-- =============================================
-- 範例廠商 + 範例勞報單（方便後台預覽與測試）
-- =============================================

-- 範例廠商（若尚未存在）
INSERT INTO public.vendor_labor_links (id, name, slug, notes)
VALUES (
  'a1b2c3d4-e5f6-4789-a012-345678901234'::uuid,
  '範例廠商',
  'demo-vendor',
  '用於範例勞報單展示'
)
ON CONFLICT (slug) DO NOTHING;

-- 範例勞報單（關聯範例廠商；簽名為最小 1x1 PNG base64，僅在尚無此單號時插入）
INSERT INTO public.labor_reports (
  form_number,
  form_date,
  category,
  case_number,
  service_payment_desc,
  withholding_code,
  name,
  phone,
  birthday,
  id_number,
  nationality,
  address,
  account_name,
  bank_name,
  bank_code,
  branch_name,
  branch_code,
  bank_account,
  signature_data,
  vendor_link_id
)
SELECT
  '勞報-2026-001',
  CURRENT_DATE,
  '9A9B',
  'CASE-2026-SAMPLE',
  '範例勞務款項說明：空調安裝與試機',
  '90501',
  '王小明',
  '0912345678',
  '1990-05-15',
  'A123456789',
  'citizen',
  '台北市信義區信義路五段7號',
  '王小明',
  '台灣銀行',
  '004',
  '信義分行',
  '0041234',
  '12345678901234',
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'a1b2c3d4-e5f6-4789-a012-345678901234'::uuid
WHERE NOT EXISTS (SELECT 1 FROM public.labor_reports WHERE form_number = '勞報-2026-001');

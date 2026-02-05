-- =============================================
-- 範例資料：案件與進件紀錄（方便操作與演示）
-- =============================================

-- 先確保有客戶可關聯（若已有則跳過）
INSERT INTO public.customers (id, name, phone, email, address, line_user_id, tags)
VALUES
  ('11111111-1111-1111-1111-111111111101'::uuid, '王小明', '0910123456', 'wang@example.com', '台北市信義區信義路五段7號', 'U0123456789abcdef', ARRAY['VIP', 'LINE']),
  ('11111111-1111-1111-1111-111111111102'::uuid, '陳美華', '0922345678', 'chen@example.com', '新北市板橋區中山路一段100號', NULL, ARRAY['官網']),
  ('11111111-1111-1111-1111-111111111103'::uuid, '李大偉', '0933567890', 'lee@example.com', '桃園市中壢區中央西路120號', 'U9876543210fedcba', ARRAY['回頭客'])
ON CONFLICT (id) DO NOTHING;

-- 案件範例（與 SRS 狀態對應）
INSERT INTO public.cases (
  id, case_number, source, customer_id, customer_name, phone, email, line_user_id,
  service_category, address, area, preferred_time, status, tags, notes, created_at, updated_at
) VALUES
  (
    '22222222-2222-2222-2222-222222222201'::uuid,
    'CASE-2026-001',
    'line',
    '11111111-1111-1111-1111-111111111101'::uuid,
    '王小明',
    '0910123456',
    'wang@example.com',
    'U0123456789abcdef',
    '無障礙浴室改裝',
    '台北市信義區信義路五段7號',
    '台北市',
    '週末',
    'qualified',
    ARRAY['LINE', '高預算'],
    '客戶已提供浴室尺寸與照片，可報價。',
    now() - interval '2 days',
    now()
  ),
  (
    '22222222-2222-2222-2222-222222222202'::uuid,
    'CASE-2026-002',
    'web',
    '11111111-1111-1111-1111-111111111102'::uuid,
    '陳美華',
    '0922345678',
    'chen@example.com',
    NULL,
    '扶手安裝',
    '新北市板橋區中山路一段100號',
    '新北市',
    '平日 9-12',
    'pending_data',
    ARRAY['官網', '待補尺寸'],
    '缺現場照片，已發提醒。',
    now() - interval '1 day',
    now()
  ),
  (
    '22222222-2222-2222-2222-222222222203'::uuid,
    'CASE-2026-003',
    'line',
    '11111111-1111-1111-1111-111111111103'::uuid,
    '李大偉',
    '0933567890',
    'lee@example.com',
    'U9876543210fedcba',
    '全室防滑',
    '桃園市中壢區中央西路120號',
    '桃園市',
    '下週',
    'new_inquiry',
    ARRAY['LINE'],
    '剛進件，尚未篩選。',
    now() - interval '2 hours',
    now()
  ),
  (
    '22222222-2222-2222-2222-222222222204'::uuid,
    'CASE-2026-004',
    'email',
    NULL,
    '林小姐',
    '0944680123',
    'lin@example.com',
    NULL,
    '廚房流理台高度調整',
    '高雄市前鎮區中山二路200號',
    '高雄市',
    '月底前',
    'quoting',
    ARRAY['Email', '急件'],
    'Email 轉入，估價中。',
    now() - interval '5 days',
    now()
  ),
  (
    '22222222-2222-2222-2222-222222222205'::uuid,
    'CASE-2026-005',
    'web',
    NULL,
    '張先生',
    '0955701234',
    NULL,
    NULL,
    '無障礙坡道',
    '台中市西屯區台灣大道三段251號',
    '台中市',
    '未定',
    'quoted_pending_booking',
    ARRAY['官網', '已報價'],
    '已報價 7 天，待客戶決定。',
    now() - interval '10 days',
    now()
  )
ON CONFLICT (id) DO NOTHING;

-- 進件紀錄範例（每案至少一筆，固定 id 方便重跑不重複）
INSERT INTO public.intake_logs (id, case_id, channel, raw_content, attachments, created_at)
VALUES
  ('33333333-3333-3333-3333-333333333301'::uuid, '22222222-2222-2222-2222-222222222201'::uuid, 'line', '客戶透過 LINE 詢問：無障礙浴室改裝，已上傳 3 張浴室照片與尺寸（長 280cm 寬 200cm）。預算約 15-20 萬，希望週末施工。', ARRAY['https://example.com/line/photo1.jpg', 'https://example.com/line/photo2.jpg'], now() - interval '2 days'),
  ('33333333-3333-3333-3333-333333333302'::uuid, '22222222-2222-2222-2222-222222222202'::uuid, 'web', '官網表單：扶手安裝，地址已填，尚未上傳現場照片。', '{}', now() - interval '1 day'),
  ('33333333-3333-3333-3333-333333333303'::uuid, '22222222-2222-2222-2222-222222222203'::uuid, 'line', 'LINE 訊息：全室防滑想詢價，約 15 坪，下週可配合。', '{}', now() - interval '2 hours'),
  ('33333333-3333-3333-3333-333333333304'::uuid, '22222222-2222-2222-2222-222222222204'::uuid, 'email', '主旨：廚房流理台高度調整詢價\n內文：家中長輩坐輪椅，希望流理台降低 10cm，廚房約 4 坪，附上平面圖。', ARRAY['https://example.com/email/floor_plan.pdf'], now() - interval '5 days'),
  ('33333333-3333-3333-3333-333333333305'::uuid, '22222222-2222-2222-2222-222222222205'::uuid, 'web', '官網表單：一樓門口需做無障礙坡道，寬度約 120cm，長度依現場。', '{}', now() - interval '10 days')
ON CONFLICT (id) DO NOTHING;

-- 案件狀態歷程範例（CASE-2026-001 從新詢價到已篩選）
INSERT INTO public.case_status_logs (case_id, from_status, to_status, note, created_at)
VALUES
  ('22222222-2222-2222-2222-222222222201'::uuid, NULL, 'new_inquiry', '系統建立', now() - interval '2 days'),
  ('22222222-2222-2222-2222-222222222201'::uuid, 'new_inquiry', 'qualified', '資料齊全，可報價', now() - interval '2 days' + interval '3 hours');

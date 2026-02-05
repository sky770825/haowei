-- 修復 bookings 表的 INSERT 策略
-- 刪除過於寬鬆的策略
DROP POLICY IF EXISTS "Anyone can create bookings" ON public.bookings;

-- 建立新的策略：允許匿名和已認證用戶新增預約，但需要提供必要資料
CREATE POLICY "Authenticated users and guests can create bookings"
  ON public.bookings FOR INSERT
  WITH CHECK (
    -- 必須提供客戶名稱和電話
    customer_name IS NOT NULL 
    AND phone IS NOT NULL
    AND address IS NOT NULL
    AND booking_date IS NOT NULL
    AND time_slot IS NOT NULL
  );
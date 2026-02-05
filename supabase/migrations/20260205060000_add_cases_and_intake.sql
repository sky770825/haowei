-- =============================================
-- 案件池（Case）與進件紀錄（IntakeLog）
-- =============================================

-- 1. customers 擴充：LINE 用戶 ID
ALTER TABLE public.customers
  ADD COLUMN IF NOT EXISTS line_user_id TEXT;

CREATE INDEX IF NOT EXISTS idx_customers_line_user_id ON public.customers(line_user_id);

-- 2. 案件表 cases
CREATE TABLE public.cases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_number TEXT NOT NULL UNIQUE,
  source TEXT NOT NULL CHECK (source IN ('email', 'line', 'web', 'other')),
  customer_id UUID REFERENCES public.customers(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  line_user_id TEXT,
  service_category TEXT,
  address TEXT,
  area TEXT,
  preferred_time TEXT,
  status TEXT NOT NULL DEFAULT 'new_inquiry' CHECK (status IN (
    'new_inquiry',
    'qualified',
    'pending_data',
    'quoting',
    'pending_approval',
    'quoted_pending_booking',
    'deposit_paid',
    'dispatched',
    'in_progress',
    'done_pending_accept',
    'closed'
  )),
  assignee_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  vendor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  tags TEXT[] DEFAULT '{}',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_cases_status ON public.cases(status);
CREATE INDEX idx_cases_source ON public.cases(source);
CREATE INDEX idx_cases_assignee ON public.cases(assignee_user_id);
CREATE INDEX idx_cases_created_at ON public.cases(created_at);
CREATE INDEX idx_cases_customer_id ON public.cases(customer_id);

-- 3. 進件紀錄表 intake_logs
CREATE TABLE public.intake_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL REFERENCES public.cases(id) ON DELETE CASCADE,
  channel TEXT NOT NULL CHECK (channel IN ('email', 'line', 'web')),
  raw_content TEXT,
  attachments TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_intake_logs_case_id ON public.intake_logs(case_id);

-- 4. quotes 擴充：關聯案件、版本
ALTER TABLE public.quotes
  ADD COLUMN IF NOT EXISTS case_id UUID REFERENCES public.cases(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS version_no INT NOT NULL DEFAULT 1;

CREATE INDEX IF NOT EXISTS idx_quotes_case_id ON public.quotes(case_id);

-- 5. 案件狀態歷程（可選，便於報表與稽核）
CREATE TABLE public.case_status_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL REFERENCES public.cases(id) ON DELETE CASCADE,
  from_status TEXT,
  to_status TEXT NOT NULL,
  changed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_case_status_logs_case_id ON public.case_status_logs(case_id);

-- 6. 觸發器：updated_at
CREATE TRIGGER update_cases_updated_at
  BEFORE UPDATE ON public.cases FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- 7. RLS
ALTER TABLE public.cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.intake_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_status_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff can manage cases"
  ON public.cases FOR ALL
  USING (public.is_staff_or_admin());

CREATE POLICY "Staff can manage intake_logs"
  ON public.intake_logs FOR ALL
  USING (public.is_staff_or_admin());

CREATE POLICY "Staff can manage case_status_logs"
  ON public.case_status_logs FOR ALL
  USING (public.is_staff_or_admin());

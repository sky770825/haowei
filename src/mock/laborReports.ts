import type { Database } from "@/integrations/supabase/types";

export type LaborReportWithVendor = Database["public"]["Tables"]["labor_reports"]["Row"] & {
  vendor_labor_links?: { name: string } | null;
};

export type VendorLinkRow = Database["public"]["Tables"]["vendor_labor_links"]["Row"];

// 後台展示用範例廠商
export const MOCK_VENDOR_LINKS: VendorLinkRow[] = [
  {
    id: "demo-vendor-1",
    name: "範例廠商 A",
    slug: "demo-vendor-a",
    notes: "示範用廠商，供勞報單測試",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "demo-vendor-2",
    name: "範例廠商 B",
    slug: "demo-vendor-b",
    notes: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

// 後台展示用範例勞報單（尚未串接真實資料庫）
export const MOCK_LABOR_REPORTS: LaborReportWithVendor[] = [
  {
    id: "demo-labor-1",
    form_number: "勞報-2026-001",
    form_date: "2026-02-05",
    category: "9A9B",
    case_number: "CASE-2026-0001",
    service_payment_desc: "範例：冷氣安裝與試車，含材料與人工",
    withholding_code: "90501",
    name: "王小明",
    phone: "0912-345-678",
    birthday: "1990-05-15",
    id_number: "A123456789",
    nationality: "citizen",
    address: "台北市信義區信義路五段7號",
    account_name: "王小明",
    bank_name: "台灣銀行",
    bank_code: "004",
    branch_name: "信義分行",
    branch_code: "0041234",
    bank_account: "12345678901234",
    signature_data:
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
    attachments_meta: [],
    vendor_link_id: "demo-vendor-1",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    vendor_labor_links: {
      name: "範例廠商 A",
    },
  },
  {
    id: "demo-labor-2",
    form_number: "勞報-2026-002",
    form_date: "2026-02-05",
    category: "50",
    case_number: "CASE-2026-0002",
    service_payment_desc: "範例：木作櫃體安裝，依日薪計價",
    withholding_code: "90501",
    name: "李小華",
    phone: "0988-765-432",
    birthday: "1985-08-20",
    id_number: "B987654321",
    nationality: "citizen",
    address: "新北市板橋區文化路一段100號",
    account_name: "李小華",
    bank_name: "中國信託",
    bank_code: "822",
    branch_name: "板橋分行",
    branch_code: "8221234",
    bank_account: "98765432100000",
    signature_data:
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M/wHwAFhAL94b6CgwAAAABJRU5ErkJggg==",
    attachments_meta: [],
    vendor_link_id: "demo-vendor-2",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    vendor_labor_links: {
      name: "範例廠商 B",
    },
  },
];


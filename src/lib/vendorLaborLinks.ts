import { supabase } from "@/integrations/supabase/client";
import type { VendorLinkRow } from "@/mock/laborReports";
import { MOCK_VENDOR_LINKS } from "@/mock/laborReports";

/**
 * 取得廠商勞報單連結列表：優先從後台（Supabase）讀取，失敗則回傳前端範例，與後台廠商同步。
 */
export async function fetchVendorLaborLinks(): Promise<VendorLinkRow[]> {
  try {
    const { data, error } = await supabase
      .from("vendor_labor_links")
      .select("id, name, slug, notes, created_at, updated_at")
      .order("name", { ascending: true });
    if (error) throw error;
    if (data && data.length > 0) return data as VendorLinkRow[];
  } catch {
    // 後台無表或請求失敗時使用範例
  }
  return MOCK_VENDOR_LINKS;
}

/**
 * 獨立表單用版型（無主站 Header/Footer，供廠商專屬連結使用）
 */
interface StandaloneFormLayoutProps {
  children: React.ReactNode;
  /** 表單標題上方顯示的廠商/來源名稱 */
  vendorName?: string;
}

export function StandaloneFormLayout({ children, vendorName }: StandaloneFormLayoutProps) {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container py-4">
          <h1 className="text-lg font-semibold tracking-tight">
            {vendorName ? `${vendorName} · 勞報單` : "勞報單"}
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            請填寫以下資料並簽名，送出後即歸檔
          </p>
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
}

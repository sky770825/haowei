# Cursor Project Audit

- Root: `/Users/caijunchang/Downloads/豪偉資料安家維護`
- Generated: `2026-02-05 13:45:34`
- Stack: `{"frontend": "vite", "backend": null, "db": "supabase"}`

## Summary

- CRITICAL: 0
- HIGH: 0
- MEDIUM: 0
- LOW: 2
- INFO: 2

## Findings (按嚴重度排序)

### [LOW] RWD 風險：大量硬編碼 px 寬度（啟發式）
- Evidence:

```text
/Users/caijunchang/Downloads/豪偉資料安家維護/src/App.css:8 @media (min-width: 640px) {
/Users/caijunchang/Downloads/豪偉資料安家維護/src/components/ui/toast.tsx:17 "fixed top-0 z-[100] flex max-h-screen w-full flex-col-reverse p-3 sm:p-4 sm:bottom-0 sm:right-0 sm:top-auto sm:flex-col sm:max-w-[90vw] md:max-w-[420px]",
/Users/caijunchang/Downloads/豪偉資料安家維護/src/components/shared/DataTable.tsx:148 <SelectTrigger className="w-full sm:w-[150px]">
/Users/caijunchang/Downloads/豪偉資料安家維護/src/pages/admin/Content.tsx:224 <p className="text-xs text-muted-foreground truncate max-w-[180px] sm:max-w-[200px] md:max-w-[240px]">
/Users/caijunchang/Downloads/豪偉資料安家維護/src/pages/admin/Orders.tsx:43 <p className="max-w-[180px] sm:max-w-[200px] md:max-w-[240px] truncate text-sm">{value}</p>
/Users/caijunchang/Downloads/豪偉資料安家維護/src/pages/admin/Orders.tsx:262 <SelectTrigger className="w-full min-w-[100px] sm:w-[120px]">
/Users/caijunchang/Downloads/豪偉資料安家維護/src/pages/admin/Customers.tsx:36 <p className="max-w-[180px] sm:max-w-[200px] md:max-w-[240px] truncate text-sm">{value}</p>
```

- Fix hint: 改用容器/斷點（Tailwind: sm/md/lg）或用 clamp()/fluid layout

### [LOW] 發現超大型檔案（可能缺乏模組化）
- Evidence:

```text
/Users/caijunchang/Downloads/豪偉資料安家維護/src/integrations/supabase/types.ts (647 lines)
```

- Fix hint: 拆 service / domain / ui components，避免一檔包全部

### [INFO] 偵測到樂觀鎖跡象：SQL/Query 出現 version 條件
- Fix hint: 確認：所有關鍵更新路徑都有帶 version 條件；衝突要回 409/重試策略

### [INFO] 快取跡象：React Query 快取, Redis 快取
## Artifacts

- `/Users/caijunchang/Downloads/豪偉資料安家維護/audit/findings.json`
- `/Users/caijunchang/Downloads/豪偉資料安家維護/audit/assets_report.csv`

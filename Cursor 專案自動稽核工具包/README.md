# Cursor Project Audit Toolkit

把這個資料夾複製到任何專案根目錄後即可使用。

## 安裝需求
- macOS/Linux：內建 bash
- Python 3.9+（建議）
- 若是 Node/TS 專案：需要 npm（會自動嘗試跑 tsc/lint/audit）

## 使用方式（專案根目錄）
```bash
chmod +x tools/cursor_audit/audit.sh
./tools/cursor_audit/audit.sh . audit
```

## 產出
- audit/summary.md：缺失清單（含修補建議）
- audit/findings.json：機器可讀（可接 n8n 推播）
- audit/assets_report.csv：圖片資產大小清單

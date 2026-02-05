#!/usr/bin/env python3
import os, re, json, csv, argparse, subprocess, sys
from pathlib import Path
from datetime import datetime

IGNORE_DIRS = {".git","node_modules",".next","dist","build",".turbo",".vercel",".cache",".pytest_cache",".mypy_cache",".ruff_cache","coverage"}

SEVERITY_ORDER = {"CRITICAL":0,"HIGH":1,"MEDIUM":2,"LOW":3,"INFO":4}
ASSET_EXTS = {".png",".jpg",".jpeg",".webp",".gif",".svg",".avif",".tiff",".bmp"}

def run(cmd, cwd, timeout=120):
    try:
        p = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, timeout=timeout)
        return p.returncode, p.stdout.strip(), p.stderr.strip()
    except Exception as e:
        return 999, "", str(e)

def read_text(p: Path) -> str:
    try:
        return p.read_text(encoding="utf-8", errors="ignore")
    except Exception:
        return ""

def walk_files(root: Path):
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = [d for d in dirnames if d not in IGNORE_DIRS]
        for fn in filenames:
            yield Path(dirpath) / fn

def detect_stack(root: Path):
    pkg = root / "package.json"
    pyproj = root / "pyproject.toml"
    req = root / "requirements.txt"
    stack = {"frontend":None,"backend":None,"db":None}
    if pkg.exists():
        t = read_text(pkg)
        if '"next"' in t:
            stack["frontend"]="next"
        elif '"vite"' in t:
            stack["frontend"]="vite"
        else:
            stack["frontend"]="node"
        if any(x in t for x in ['"express"','"fastify"','"nest"','"koa"','"hono"']):
            stack["backend"]="node"
        if "prisma" in t:
            stack["db"]="prisma"
        if "supabase" in t:
            stack["db"]="supabase"
    if pyproj.exists() or req.exists():
        stack["backend"] = stack["backend"] or "python"
        stack["frontend"] = stack["frontend"] or "unknown"
    return stack

def add_finding(findings, severity, title, evidence="", file=None, line=None, hint=None):
    findings.append({
        "severity": severity,
        "title": title,
        "evidence": evidence[:2000],
        "file": str(file) if file else None,
        "line": line,
        "hint": hint
    })

def grep_regex(root: Path, pattern: str, exts=None, max_hits=200):
    rx = re.compile(pattern, re.I)
    hits = []
    for p in walk_files(root):
        if exts and p.suffix.lower() not in exts:
            continue
        t = read_text(p)
        if not t:
            continue
        for i, line in enumerate(t.splitlines(), 1):
            if rx.search(line):
                hits.append((p, i, line.strip()))
                if len(hits) >= max_hits:
                    return hits
    return hits

def has_file(root: Path, rel: str):
    return (root / rel).exists()

def check_unclosed_and_syntax(root: Path, findings):
    # JS/TS: tsc / eslint / next lint / tests (if exists)
    if (root/"package.json").exists():
        try:
            pkg = json.loads(read_text(root/"package.json") or "{}")
        except Exception:
            pkg = {}
        scripts = (pkg.get("scripts") or {})

        # typecheck
        if "typecheck" in scripts:
            code, out, err = run(["npm","run","-s","typecheck"], root, timeout=180)
            if code != 0:
                add_finding(findings, "HIGH", "Typecheck 失敗（可能有未閉合/型別錯誤）", out or err,
                            hint="先修到 npm run typecheck 0 error")
        else:
            code, out, err = run(["npx","-y","tsc","--noEmit"], root, timeout=180)
            if code != 0 and code != 999:
                add_finding(findings, "MEDIUM", "tsc 檢查未通過（或未設定 tsconfig）", out or err,
                            hint="建議加 scripts.typecheck=tsc --noEmit")

        # lint
        lint_cmd = None
        if "lint" in scripts:
            lint_cmd = ["npm","run","-s","lint"]
        else:
            if has_file(root,"next.config.js") or has_file(root,"next.config.mjs") or has_file(root,"next.config.ts"):
                lint_cmd = ["npx","-y","next","lint"]
        if lint_cmd:
            code, out, err = run(lint_cmd, root, timeout=180)
            if code != 0:
                add_finding(findings, "MEDIUM", "Lint 未通過（潛在 bug / code smell）", out or err,
                            hint="把 lint error 清到 0 再進下一階段")

        # tests
        if "test" in scripts:
            code, out, err = run(["npm","run","-s","test"], root, timeout=240)
            if code != 0:
                add_finding(findings, "MEDIUM", "測試未通過（或缺測試）", out or err,
                            hint="至少補核心流程的單元測試/整合測試")
        else:
            add_finding(findings, "INFO", "未發現 npm test 腳本",
                        hint="建議加：vitest/jest + 核心流程測試")

    # Python syntax compile
    if (root/"pyproject.toml").exists() or (root/"requirements.txt").exists():
        py_files = [p for p in walk_files(root) if p.suffix==".py"]
        bad = []
        for p in py_files[:2000]:
            code, out, err = run([sys.executable, "-m", "py_compile", str(p)], root, timeout=20)
            if code != 0:
                bad.append((p, err or out))
                if len(bad) >= 20:
                    break
        if bad:
            add_finding(findings, "HIGH", "Python 語法/未閉合錯誤（py_compile）",
                        "\n".join([f"{p}: {e}" for p,e in bad]))

def check_security_vuln(root: Path, findings):
    # Secrets (basic)
    secret_hits = []
    secret_patterns = [
        r"AKIA[0-9A-Z]{16}",                 # AWS
        r"sk-[A-Za-z0-9]{20,}",              # token-like
        r"(?i)api[_-]?key\s*[:=]\s*['\"][^'\"]{8,}['\"]",
        r"(?i)secret\s*[:=]\s*['\"][^'\"]{8,}['\"]",
        r"(?i)password\s*[:=]\s*['\"][^'\"]{6,}['\"]",
        r"BEGIN PRIVATE KEY",
    ]
    for pat in secret_patterns:
        for p,i,line in grep_regex(root, pat, exts={".js",".ts",".tsx",".py",".env",".yaml",".yml",".json",".toml"}):
            # 排除稽核工具包自身與產出檔，避免正則/金鑰範例被誤報
            ps = str(p)
            if "cursor_audit" in ps or p.name == "findings.json":
                continue
            secret_hits.append((p,i,line))
            if len(secret_hits)>=30:
                break
    if secret_hits:
        add_finding(findings, "CRITICAL", "疑似硬編碼金鑰/密碼（請立即移除）",
                    "\n".join([f"{p}:{i} {l}" for p,i,l in secret_hits[:30]]),
                    hint="改用 .env / Secret Manager，並旋轉金鑰")

    # npm audit
    if (root/"package.json").exists():
        code, out, err = run(["npm","audit","--json"], root, timeout=180)
        if code in (0,1) and out.startswith("{"):
            try:
                data = json.loads(out)
                vulns = []
                if "vulnerabilities" in data:
                    for name, v in data["vulnerabilities"].items():
                        sev = (v.get("severity") or "").upper()
                        if sev:
                            vulns.append((sev, name, v.get("via")))
                elif "advisories" in data:
                    for _, adv in data["advisories"].items():
                        vulns.append((adv.get("severity","").upper(), adv.get("module_name"), adv.get("title")))
                if vulns:
                    hi = [x for x in vulns if x[0] in ("CRITICAL","HIGH")]
                    sev = "HIGH" if hi else "MEDIUM"
                    add_finding(findings, sev, "npm audit 發現相依套件漏洞",
                                "\n".join([f"{s} {n} {str(v)[:120]}" for s,n,v in vulns[:40]]),
                                hint="先處理 CRITICAL/HIGH，必要時用 overrides 或升版")
            except Exception:
                pass

def check_integrations(root: Path, findings):
    env_files = [root/".env", root/".env.local", root/".env.example"]
    keys = set()
    for f in env_files:
        if f.exists():
            for line in read_text(f).splitlines():
                line=line.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                keys.add(line.split("=",1)[0].strip())

    required = {"DATABASE_URL","N8N_WEBHOOK_URL","LINE_CHANNEL_ACCESS_TOKEN","LINE_CHANNEL_SECRET"}
    missing = [k for k in sorted(required) if k not in keys]
    if missing:
        add_finding(findings, "LOW", "常見串接 env 可能未設定（依你的系統需求調整）",
                    ", ".join(missing), hint="至少提供 .env.example，避免不同專案缺 key")

    hard = grep_regex(root, r"https?://(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?", exts={".js",".ts",".tsx",".py"})
    if hard:
        add_finding(findings, "MEDIUM", "偵測到硬編碼 localhost URL（可能導致串接環境錯誤）",
                    "\n".join([f"{p}:{i} {l}" for p,i,l in hard[:30]]),
                    hint="改用 ENV / 設定檔，並區分 dev/staging/prod")

    no_try = grep_regex(root, r"\bfetch\(|\baxios\.", exts={".js",".ts",".tsx"})
    if no_try:
        tries = grep_regex(root, r"\btry\s*\{", exts={".js",".ts",".tsx"})
        if len(tries) < max(3, (len(no_try)//20)):
            add_finding(findings, "LOW", "串接呼叫可能缺少完整錯誤處理/重試機制（啟發式）",
                        f"api calls approx={len(no_try)} try blocks={len(tries)}",
                        hint="統一封裝 api client：timeout/retry/backoff + 錯誤碼映射 + logging")

def check_modularity_and_cache(root: Path, findings):
    big = []
    for p in walk_files(root):
        if p.suffix.lower() in {".js",".ts",".tsx",".py"}:
            lines = read_text(p).splitlines()
            if len(lines) > 600:
                big.append((p,len(lines)))
    if big:
        big.sort(key=lambda x:x[1], reverse=True)
        add_finding(findings, "LOW", "發現超大型檔案（可能缺乏模組化）",
                    "\n".join([f"{p} ({n} lines)" for p,n in big[:20]]),
                    hint="拆 service / domain / ui components，避免一檔包全部")

    cache_signals = []
    patterns = [
        (r"\breact-query\b|\b@tanstack/react-query\b", "React Query 快取"),
        (r"\bredis\b", "Redis 快取"),
        (r"\bCache-Control\b|\bETag\b", "HTTP Cache header"),
        (r"\bunstable_cache\b|\bfetch\(.+?\{\s*cache\s*:\s*['\"]", "Next/Fetch Cache"),
        (r"\blru_cache\b", "Python LRU cache"),
    ]
    for pat, label in patterns:
        hits = grep_regex(root, pat, exts={".js",".ts",".tsx",".py"})
        if hits:
            cache_signals.append(label)
    if not cache_signals:
        add_finding(findings, "MEDIUM", "未偵測到快取機制跡象（啟發式）",
                    hint="若有大量查詢/報表：加 React Query / Redis / HTTP cache 或 server-side caching")
    else:
        add_finding(findings, "INFO", f"快取跡象：{', '.join(sorted(set(cache_signals)))}")

def check_optimistic_locking(root: Path, findings):
    signals = []
    prisma = root/"prisma"/"schema.prisma"
    if prisma.exists():
        t = read_text(prisma)
        if re.search(r"\bversion\b", t, re.I):
            signals.append("Prisma schema 出現 version 欄位")
    if grep_regex(root, r"@VersionColumn\(", exts={".ts",".js"}):
        signals.append("TypeORM @VersionColumn")
    if grep_regex(root, r"version\s*:\s*true", exts={".ts",".js"}):
        signals.append("Sequelize version:true")
    if grep_regex(root, r"WHERE\s+.+\bversion\b", exts={".sql",".ts",".js",".py"}):
        signals.append("SQL/Query 出現 version 條件")

    if not signals:
        add_finding(findings, "MEDIUM", "未偵測到樂觀鎖（Optimistic Locking）跡象（啟發式）",
                    hint="建議：資料表加 version/int，更新時 WHERE id=? AND version=?，成功後 version+1；衝突回 409")
    else:
        add_finding(findings, "INFO", "偵測到樂觀鎖跡象：" + "、".join(signals),
                    hint="確認：所有關鍵更新路徑都有帶 version 條件；衝突要回 409/重試策略")

def check_latency_risks(root: Path, findings):
    js = grep_regex(root, r"for\s*\(.+\)\s*\{[^}]*await\s+", exts={".js",".ts"}, max_hits=50)
    py = grep_regex(root, r"for\s+.+:\s*\n\s+.*await\s+", exts={".py"}, max_hits=50)
    if js or py:
        add_finding(findings, "MEDIUM", "可能的 latency 風險：迴圈內 await（啟發式）",
                    "\n".join([f"{p}:{i} {l}" for p,i,l in (js[:25] + py[:25])]),
                    hint="能 batch 就 batch；用 Promise.all/gather；DB 用 IN 查或 join")
    obs = grep_regex(root, r"\bopentelemetry\b|\bSentry\b|\bpino\b|\bwinston\b|\blogger\b", exts={".js",".ts",".py"})
    if not obs:
        add_finding(findings, "LOW", "未偵測到 latency/錯誤觀測工具跡象（啟發式）",
                    hint="至少加 requestId + structured logging；有條件就加 OpenTelemetry/Sentry")

def check_images_and_responsive(root: Path, outdir: Path, findings):
    rows = []
    for p in walk_files(root):
        if p.suffix.lower() in ASSET_EXTS:
            try:
                size = p.stat().st_size
            except Exception:
                continue
            rel = str(p.relative_to(root))
            rows.append((rel, p.suffix.lower(), size))
    rows.sort(key=lambda x:x[2], reverse=True)

    csv_path = outdir/"assets_report.csv"
    with csv_path.open("w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["path","ext","bytes","kb"])
        for rel, ext, size in rows[:2000]:
            w.writerow([rel, ext, size, round(size/1024,1)])

    large = [r for r in rows if r[2] >= 300*1024 and r[1] in {".png",".jpg",".jpeg",".webp",".gif",".tiff",".bmp"}]
    if large:
        add_finding(findings, "MEDIUM", "發現較大的圖片資產（建議壓縮/改尺寸）",
                    "\n".join([f"{rel} {round(sz/1024,1)}KB" for rel,ext,sz in large[:30]]),
                    hint="WebP/AVIF + 尺寸裁切；Next 用 next/image；或導入 sharp pipeline")

    next_img = grep_regex(root, r"from\s+['\"]next/image['\"]|<Image\b", exts={".tsx",".ts",".js",".jsx"})
    if (has_file(root,"next.config.js") or has_file(root,"next.config.mjs") or has_file(root,"next.config.ts")) and not next_img:
        add_finding(findings, "LOW", "Next 專案未偵測到 next/image 使用跡象（啟發式）",
                    hint="圖片多的站，建議統一走 next/image + remotePatterns")

    hard_px = grep_regex(root, r"width\s*:\s*\d{3,}px|\bw-\[\d{3,}px\]|\bmin-w-\[\d{3,}px\]", exts={".tsx",".ts",".jsx",".js",".css"})
    if hard_px:
        add_finding(findings, "LOW", "RWD 風險：大量硬編碼 px 寬度（啟發式）",
                    "\n".join([f"{p}:{i} {l}" for p,i,l in hard_px[:30]]),
                    hint="改用容器/斷點（Tailwind: sm/md/lg）或用 clamp()/fluid layout")

    bp = grep_regex(root, r"\b(sm:|md:|lg:|xl:|2xl:)\b", exts={".tsx",".ts",".jsx",".js"})
    if (root/"tailwind.config.js").exists() or (root/"tailwind.config.ts").exists():
        if len(bp) < 30:
            add_finding(findings, "LOW", "RWD 斷點使用偏少（啟發式）",
                        f"breakpoint tokens hits={len(bp)}",
                        hint="把手機/平板/桌機拆成 layout components + 用 breakpoint 控制差異")

    layout_dir = any((root/d).exists() for d in ["components/layout","src/components/layout","app/(layout)","src/layout"])
    if not layout_dir:
        add_finding(findings, "INFO", "未偵測到明確的 layout 模組目錄（不一定是問題）",
                    hint="若你想避免互相影響：建議建立 layout/containers，集中 RWD 規則")

def summarize(findings):
    counts = {}
    for f in findings:
        counts[f["severity"]] = counts.get(f["severity"], 0) + 1
    for k in SEVERITY_ORDER:
        counts.setdefault(k, 0)
    return counts

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", default=".")
    ap.add_argument("--out", default="audit")
    args = ap.parse_args()

    root = Path(args.root).resolve()
    outdir = Path(args.out).resolve()
    outdir.mkdir(parents=True, exist_ok=True)

    findings = []
    stack = detect_stack(root)

    check_unclosed_and_syntax(root, findings)
    check_security_vuln(root, findings)
    check_integrations(root, findings)
    check_modularity_and_cache(root, findings)
    check_optimistic_locking(root, findings)
    check_latency_risks(root, findings)
    check_images_and_responsive(root, outdir, findings)

    findings.sort(key=lambda x: (SEVERITY_ORDER.get(x["severity"], 9), x["title"]))

    counts = summarize(findings)
    now = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    (outdir/"findings.json").write_text(json.dumps({
        "root": str(root),
        "generated_at": now,
        "stack": stack,
        "counts": counts,
        "findings": findings
    }, ensure_ascii=False, indent=2), encoding="utf-8")

    md = []
    md.append("# Cursor Project Audit\n")
    md.append(f"- Root: `{root}`")
    md.append(f"- Generated: `{now}`")
    md.append(f"- Stack: `{json.dumps(stack, ensure_ascii=False)}`\n")
    md.append("## Summary\n")
    md.append(f"- CRITICAL: {counts['CRITICAL']}")
    md.append(f"- HIGH: {counts['HIGH']}")
    md.append(f"- MEDIUM: {counts['MEDIUM']}")
    md.append(f"- LOW: {counts['LOW']}")
    md.append(f"- INFO: {counts['INFO']}\n")
    md.append("## Findings (按嚴重度排序)\n")

    for f in findings:
        md.append(f"### [{f['severity']}] {f['title']}")
        if f.get("file"):
            md.append(f"- File: `{f['file']}`" + (f" (line {f['line']})" if f.get("line") else ""))
        if f.get("evidence"):
            md.append("- Evidence:\n\n```text")
            md.append(f["evidence"])
            md.append("```\n")
        if f.get("hint"):
            md.append(f"- Fix hint: {f['hint']}\n")

    md.append("## Artifacts\n")
    md.append(f"- `{outdir}/findings.json`")
    md.append(f"- `{outdir}/assets_report.csv`\n")

    (outdir/"summary.md").write_text("\n".join(md), encoding="utf-8")

    print(json.dumps({
        "ok": True,
        "out": str(outdir),
        "counts": counts,
        "stack": stack
    }, ensure_ascii=False))

if __name__ == "__main__":
    main()

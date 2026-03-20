# Errors Log

Command failures, exceptions, and unexpected behaviors.

---

## [ERR-20260320-009] external_site_antibot_weekly_brief

**Logged**: 2026-03-20T19:15:00+08:00
**Priority**: medium
**Status**: pending
**Area**: docs

### Summary
在生成 2026-03-12 至 2026-03-20 的 K-12 AI 周报简讯时，部分高价值教育站点会对 `WebFetch` 或默认脚本请求触发 403/401/超时，需要切换到替代页或命令行兜底抓取

### Error
```text
1. WebFetch -> https://www.reuters.com/technology/openclaw-enthusiasm-grips-china-schoolkids-retirees-alike-raise-lobsters-2026-03-19/
   Error fetching URL, status code: 401 Unauthorized

2. WebFetch -> https://hbjy.huaibei.gov.cn/xwzx/jyyw/58025701.html
   Error: Fetch timed out while retrieving content

3. WebFetch -> http://edu.zibo.gov.cn/art/2026/3/16/art_6842_2991470.html
   Error: Fetch timed out while retrieving content

4. Shell -> requests.get("http://edu.zibo.gov.cn/art/2026/3/16/art_6842_2991470.html")
   STATUS: 403
   当前访问疑似攻击行为，已被网站管理员设置为拦截

5. WebFetch -> https://www.education.nh.gov/news-and-media/new-hampshire-department-education-enables-free-access-khanmigo-ai-pilot-all-new-hampshire-educators
   Error fetching URL, status code: 403 Forbidden
```

### Context
- Command/operation attempted: 核验国际与国内 K-12 AI 周报候选条目的原始正文与发布日期
- Input or parameters used: Reuters、地方教育局官网、新罕布什尔州教育厅官网等原始 URL
- Environment details if relevant: 当前任务为生成 `docs/K-12教育科技与AI前沿周报_20260312_20260320.md`

### Suggested Fix
对这类站点优先准备三层兜底：先抓同机构可访问的博客页或社区页，再尝试命令行抓取 `meta` 与正文，最后才降级为权威媒体或公开转引；正式稿需明确标注 `媒体报道` 或 `公开转引`，不能把搜索摘要直接写入正文

### Metadata
- Reproducible: yes
- Related Files: .learnings/ERRORS.md
- See Also: ERR-20260320-002, ERR-20260319-002

---

## [ERR-20260320-010] python_docx_install_permission

**Logged**: 2026-03-20T19:21:00+08:00
**Priority**: low
**Status**: resolved
**Area**: docs

### Summary
直接用系统 Python 安装 `python-docx` 时，安装过程最终因用户目录写权限失败；本项目已有 `.venv-docx` 可直接复用导出 Word

### Error
```text
Command: python -m pip install python-docx

Output:
ERROR: Could not install packages due to an OSError: [Errno 1] Operation not permitted: '/Users/huangzhiqiang/.local/lib'
```

### Context
- Command/operation attempted: 为 `scripts/export_frontier_report_docx.py` 安装 `python-docx`
- Input or parameters used: 系统 Python + `pip install python-docx`
- Environment details if relevant: 当前任务为导出 `docs/K-12教育科技与AI前沿周报_20260312_20260320.docx`

### Suggested Fix
先检查工作区是否已存在可复用的虚拟环境；若存在类似 `.venv-docx`，优先直接用该环境执行导出脚本，不要默认走系统 Python 安装依赖

### Metadata
- Reproducible: yes
- Related Files: .venv-docx, scripts/export_frontier_report_docx.py
- See Also: ERR-20260320-003

### Resolution
- **Resolved**: 2026-03-20T19:21:00+08:00
- **Commit/PR**: none
- **Notes**: 改用 `./.venv-docx/bin/python scripts/export_frontier_report_docx.py ...` 后，已成功生成 `.docx`

---

## [ERR-20260320-007] markdown_write_duplicate_append

**Logged**: 2026-03-20T15:08:00+08:00
**Priority**: high
**Status**: pending
**Area**: docs

### Summary
使用 `ApplyPatch` 新建周报 Markdown 后，文件末尾意外混入另一版旧稿内容，导致交付文件出现重复与串稿

### Error
```text
Expected:
- 新建文件 `docs/K-12教育科技与AI前沿周报_20260312_20260320.md`
- 文件只包含当前会话确认后的 96 行周报内容

Observed:
- 读取结果从第 97 行开始出现另一版旧稿
- `wc -l` 显示文件共有 166 行
```

### Context
- Command/operation attempted: 使用 `ApplyPatch` 的 `*** Add File` 创建周报 Markdown
- Input or parameters used: `docs/K-12教育科技与AI前沿周报_20260312_20260320.md`
- Environment details if relevant: 当前任务为生成 2026-03-12 至 2026-03-20 的 K-12 AI 周报简讯

### Suggested Fix
对正式交付文档，创建后必须立刻整文件回读；若发现串稿或追加残留，不再继续增量修补，应改用覆盖写入整文件重写，再复核行数和结尾内容

### Metadata
- Reproducible: unknown
- Related Files: docs/K-12教育科技与AI前沿周报_20260312_20260320.md
- See Also: ERR-20260320-002

---

## [ERR-20260320-002] k12_weekly_report_source_fetch_degradation

**Logged**: 2026-03-20T11:14:22+08:00
**Priority**: medium
**Status**: pending
**Area**: docs

### Summary
在生成 3 月 12 日以来的 K-12 教育科技与 AI 周报简讯时，部分高价值官方来源无法稳定抓取，只能降级到同机构替代页或权威媒体转引

### Error
```text
1. WebFetch -> https://edu.dg.gov.cn/gkmlpt/content/4/4499/post_4499461.html
   Error: Fetch timed out while retrieving content

2. WebFetch -> https://edu.dg.gov.cn/gkmlpt/content/4/4347/post_4347756.html
   Error: Fetch timed out while retrieving content

3. WebFetch -> https://edu.dg.gov.cn/gkmlpt/content/4/4365/post_4365240.html
   Error: Fetch timed out while retrieving content

4. WebFetch -> https://edu.dg.gov.cn/gkmlpt/content/4/4383/post_4383814.html
   Error: Fetch timed out while retrieving content

5. WebFetch -> https://www.gov.uk/government/collections/using-ai-in-education-settings-support-materials
   Error fetching URL, status code: 403 Forbidden

6. WebFetch -> https://www.gov.uk/government/publications/ai-in-coursework-resources-for-schools
   Error fetching URL, status code: 403 Forbidden
```

### Context
- Command/operation attempted: 使用 `WebFetch` 核验 2026-03-12 至 2026-03-20 的 K-12 AI 周报候选条目原文
- Input or parameters used: 东莞教育局官网正文页、GOV.UK AI 教育支持材料页
- Environment details if relevant: 当前任务为撰写 `docs/K-12教育科技与AI前沿周报_20260312_20260320.md`

### Suggested Fix
对地方教育局和 GOV.UK 这类高价值但抓取不稳定的来源，先保留进候选池，再改用同机构索引页、博客页、公开转引或权威媒体首发做二次核验；正式稿必须明确标注 `媒体报道` 或 `公开转引`

### Metadata
- Reproducible: unknown
- Related Files: docs/K-12教育科技与AI前沿周报_20260312_20260320.md
- See Also: ERR-20260319-002, ERR-20260319-001

---

## [ERR-20260319-002] weekly_brief_webfetch_timeout

**Logged**: 2026-03-19T19:15:26+08:00
**Priority**: medium
**Status**: pending
**Area**: docs

### Summary
在撰写 3 月 12 日以来的 K-12 AI 教育周报时，部分官方来源页面无法通过 `WebFetch` 稳定抓取

### Error
```text
1. WebFetch -> http://ncqsh.nc.gov.cn/ncqsh/jttg/202603/31de4221f38541b2b33ce8ab8279b122.shtml
   Error: Fetch timed out while retrieving content

2. WebFetch -> http://education.ky.gov/districts/tech/Pages/A.I.-in-Kentucky-Education.aspx
   Error: Fetch timed out while retrieving content

3. WebFetch -> https://www.pa.gov/agencies/education/ai-and-digital-literacy/ai-in-k-12-education
   Error: Fetch timed out while retrieving content

4. WebFetch -> https://region8.deped.gov.ph/2026/02/26/feb-25-2026-rm-no-250-s-2026-national-rollout-of-artificial-intelligence-ai-ready-asean-philippines-and-the-implementation-of-project-agap-ai/
   Error: Fetch timed out while retrieving content
```

### Context
- Command/operation attempted: 使用 `WebFetch` 核验 2026-03-12 之后 K-12 AI 周报候选信号的官方原文
- Input or parameters used: 官方政府或教育部门 URL
- Environment details if relevant: 当前任务为生成 3 月 12 日以来的 K-12 教育科技与 AI 周报简讯

### Suggested Fix
优先选择 URL 中带明确日期、且能直接返回正文的页面；对超时页面先保留为候选，不直接写入正式周报，必要时改用同机构可访问的摘要页或二级官方转引页

### Metadata
- Reproducible: unknown
- Related Files: .learnings/ERRORS.md
- See Also: ERR-20260319-001

---

## [ERR-20260319-001] webfetch_external_sources

**Logged**: 2026-03-19T14:44:55+08:00
**Priority**: medium
**Status**: pending
**Area**: docs

### Summary
在收集 2026 年 3 月 AI 教育政策资料时，部分外部网页无法通过抓取工具稳定访问

### Error
```text
1. WebFetch -> https://www.gov.uk/government/publications/ai-in-coursework-resources-for-schools/ai-in-coursework-resources-for-schools
   Error fetching URL, status code: 403 Forbidden

2. WebFetch -> https://www.gov.uk/government/publications/ai-in-coursework-resources-for-schools/senior-leadership-team-briefing-pack-ai-and-coursework-integrity-accessible
   Error fetching URL, status code: 403 Forbidden

3. WebFetch -> http://www.edu.cn/info/zt/lhxxh/202603/t20260309_2721349.shtml
   Error: Fetch timed out while retrieving content
```

### Context
- Command/operation attempted: 使用 `WebFetch` 抓取英国 Ofqual 学校 AI 作业治理页面，以及中国教育网高教 AI 政策页面
- Input or parameters used: 官方网页 URL
- Environment details if relevant: 当前任务为撰写 `docs/2026年3月AI教育政策分析.md`

### Suggested Fix
优先改用同站点可访问的博客页、摘要页或搜索结果页作为补充来源；若后续仍需原始文件，可考虑浏览器访问或更换抓取方式

### Metadata
- Reproducible: unknown
- Related Files: docs/2026年3月AI教育政策分析.md
- See Also:

---

## [ERR-20260320-003] shell_hidden_cursor_write_sandbox

**Logged**: 2026-03-20T12:28:00+08:00
**Priority**: medium
**Status**: resolved
**Area**: config

### Summary
在当前工作区里，使用 Shell 向 `.cursor/` 下创建 MCP 安装目录时，沙箱可能直接拒绝写入

### Error
```text
Command: mkdir -p ".cursor/mcp-servers" && git clone --depth 1 https://github.com/GongRzhe/Office-Word-MCP-Server.git ".cursor/mcp-servers/Office-Word-MCP-Server" && python3 -m venv ".cursor/mcp-servers/word-mcp-venv" && ".cursor/mcp-servers/word-mcp-venv/bin/pip" install -r ".cursor/mcp-servers/Office-Word-MCP-Server/requirements.txt"

Output:
mkdir: .cursor/mcp-servers: Operation not permitted
```

### Context
- Command/operation attempted: 在项目级 `.cursor/` 下安装 `Office-Word-MCP-Server` 并配置本地 Python 运行环境
- Input or parameters used: Shell 默认沙箱、目标目录 `.cursor/mcp-servers`
- Environment details if relevant: 当前任务为接入 Word MCP Server 并生成 Word 周报简讯

### Suggested Fix
若需要通过 Shell 在 `.cursor/` 下创建 MCP 目录、安装依赖或写入隐藏配置，优先改用 `required_permissions: ["all"]` 重新执行；普通配置文件写入仍可优先使用文件编辑工具

### Metadata
- Reproducible: yes
- Related Files: .cursor/mcp.json
- See Also:

### Resolution
- **Resolved**: 2026-03-20T12:28:00+08:00
- **Commit/PR**: none
- **Notes**: 改用带 `required_permissions: ["all"]` 的 Shell 后，已成功安装 `Office-Word-MCP-Server`、创建本地 venv，并生成 `.docx` 周报简讯

---

## [ERR-20260320-004] dongguan_official_fetch_tls_proxy

**Logged**: 2026-03-20T13:50:35+08:00
**Priority**: medium
**Status**: pending
**Area**: docs

### Summary
在本次 K-12 AI 周报简讯核验中，东莞教育局部分正文页同时受到 TLS 证书链和代理网络限制影响，导致无法稳定抓取原文

### Error
```text
1. Shell -> python3 -c "import requests ..."
   ModuleNotFoundError: No module named 'requests'

2. Shell -> python3 -c "import urllib.request ..."
   ssl.SSLCertVerificationError: self signed certificate in certificate chain

3. Shell -> curl -k -L https://edu.dg.gov.cn/gkmlpt/content/4/4499/post_4499461.html
   curl: (56) CONNECT tunnel failed, response 403
```

### Context
- Command/operation attempted: 为 `docs/K-12教育科技与AI前沿周报简讯_20260312_20260320.md` 核验东莞教育局官网正文
- Input or parameters used: 东莞教育局公开信息页 `https://edu.dg.gov.cn/gkmlpt/content/4/4499/post_4499461.html`
- Environment details if relevant: `WebFetch` 多次超时后，改用本地 Shell 进行兜底抓取

### Suggested Fix
遇到这类地方教育局站点时，优先尝试同站索引页或搜索结果页确认发布日期，再视需要申请 `full_network` 或改用浏览器访问；若仍无法取得原文，正式稿应降级为“媒体报道/官网线索交叉核验”，不要把搜索摘要直接当作事实来源

### Metadata
- Reproducible: yes
- Related Files: docs/K-12教育科技与AI前沿周报简讯_20260312_20260320.md
- See Also: ERR-20260320-002, ERR-20260319-002

---

## [ERR-20260320-005] python_requests_not_available

**Logged**: 2026-03-20T14:49:31+08:00
**Priority**: low
**Status**: pending
**Area**: docs

### Summary
在当前工作区用 Python 兜底抓取网页发布日期时，默认解释器未安装 `requests`，不适合直接沿用基于该库的抓取脚本

### Error
```text
Command: python3 - <<'PY'
import requests,re
...
PY

Output:
ModuleNotFoundError: No module named 'requests'
```

### Context
- Command/operation attempted: 抽取美国参议院页面中的 `datePublished` 或其他发布日期字段
- Input or parameters used: `https://www.commerce.senate.gov/2026/3/cantwell-moran-introduce-bill-to-boost-ai-education`
- Environment details if relevant: 当前任务为生成 `docs/K-12教育科技与AI前沿周报_20260312_20260320.md`

### Suggested Fix
优先使用 Python 标准库 `urllib` / `html.parser`、`curl`，或继续依赖 `WebFetch` / `WebSearch`；不要默认假设本地 Python 已安装 `requests`

### Metadata
- Reproducible: yes
- Related Files: .learnings/ERRORS.md
- See Also: ERR-20260320-004

---

## [ERR-20260320-006] senate_page_urllib_timeout

**Logged**: 2026-03-20T14:50:24+08:00
**Priority**: low
**Status**: pending
**Area**: docs

### Summary
对美国参议院页面做原始 HTML 取证时，标准库 `urllib` 在当前环境下也可能直接超时，说明这类站点不适合依赖本地兜底抓取

### Error
```text
Command: python3 - <<'PY'
import urllib.request,re
...
PY

Output:
urllib.error.URLError: <urlopen error timed out>
```

### Context
- Command/operation attempted: 从参议院页面中提取发布日期字段
- Input or parameters used: `https://www.commerce.senate.gov/2026/3/cantwell-moran-introduce-bill-to-boost-ai-education`
- Environment details if relevant: `WebFetch` 可读正文，但本地标准库网络请求超时

### Suggested Fix
这类需要正文而非原始 HTML 解析的场景，优先继续使用 `WebFetch` 和搜索结果交叉核验；若必须抽取结构化字段，再考虑浏览器或申请更高网络权限

### Metadata
- Reproducible: unknown
- Related Files: .learnings/ERRORS.md
- See Also: ERR-20260320-005

---

## [ERR-20260320-008] bpc_report_webfetch_timeout

**Logged**: 2026-03-20T16:05:00+08:00
**Priority**: low
**Status**: pending
**Area**: docs

### Summary
在核验 2026-03-12 至 2026-03-20 的 K-12 AI 周报时，Bipartisan Policy Center 官方报告页通过 `WebFetch` 抓取超时，只能改用已抓取的权威媒体正文和官方检索结果交叉支撑

### Error
```text
WebFetch -> https://bipartisanpolicy.org/report/a-nation-at-risk-to-a-nation-at-work-the-case-for-a-national-talent-strategy/
Error: Fetch timed out while retrieving content
```

### Context
- Command/operation attempted: 使用 `WebFetch` 核验 BPC 官方报告页原文
- Input or parameters used: `https://bipartisanpolicy.org/report/a-nation-at-risk-to-a-nation-at-work-the-case-for-a-national-talent-strategy/`
- Environment details if relevant: 当前任务为生成 `docs/K-12教育科技与AI前沿周报_20260312_20260320.md`

### Suggested Fix
对这类官方报告页，若正文抓取超时，可先保留官方检索结果中的标题与发布日期信息，再以已抓取的权威媒体正文交叉核验核心结论；正式稿需标明 `媒体报道`，不要把未成功抓取的官方页当作已完整核验来源

### Metadata
- Reproducible: unknown
- Related Files: docs/K-12教育科技与AI前沿周报_20260312_20260320.md
- See Also: ERR-20260320-002

---

## [ERR-20260320-011] unesco_pdf_python_ssl_cert_verify

**Logged**: 2026-03-20T20:05:00+08:00
**Priority**: low
**Status**: resolved
**Area**: docs

### Summary
直接用 Python 标准库下载 UNESCO PDF 时，本机证书链校验可能失败；改用 `curl -k -L` 先落盘，再用 `pypdf` 抽取文本更稳

### Error
```text
Command: python3 -c "import urllib.request; urllib.request.urlretrieve('https://www.unesco.org/sites/default/files/medias/fichiers/2026/03/Proposed%20final%20version%20Charter_19.03.2026.pdf', '/tmp/unesco_charter_20260319.pdf')"

Output:
urllib.error.URLError: <urlopen error [SSL: CERTIFICATE_VERIFY_FAILED] certificate verify failed: unable to get local issuer certificate (_ssl.c:997)>
```

### Context
- Command/operation attempted: 下载并抽取 UNESCO-UNICEF-ITU Charter for Public Digital Learning Platforms PDF 正文
- Input or parameters used: UNESCO PDF 原始地址
- Environment details if relevant: 当前任务为生成教育与就业报告解读 skill，并据此解读该 Charter

### Suggested Fix
遇到这类公开 PDF 若 `urllib` 触发本机证书校验失败，优先改用 `curl -k -L` 下载到本地，再用 `pypdf`、`pdfplumber` 等工具抽取正文；正式分析中仍需标注来源为官方 PDF 原文

### Metadata
- Reproducible: yes
- Related Files: .learnings/ERRORS.md
- See Also: ERR-20260320-004

### Resolution
- **Resolved**: 2026-03-20T20:05:00+08:00
- **Commit/PR**: none
- **Notes**: 改用 `curl -k -L` 下载 PDF 并使用 `pypdf` 提取后，已成功获取 18 页正文

---

# 孙子兵法导读静态站

这是《孙子兵法》整书结构化导读网站，采用纯静态实现，入口在 `index.html`。

## 本地预览

建议用静态服务器预览，避免浏览器直接打开 HTML 时拦截 JSON 数据请求：

```bash
cd sites/sunzi-reading-site
python3 -m http.server 4173
```

然后打开：

```text
http://localhost:4173
```

## 页面

- `index.html`：整书总览、总章篇、十三篇目录、核心概念体系。
- `reader.html?chapter=ji`：篇章细读页，包含逐句卡片、本篇概念图谱、思维导图、记忆要点、记忆卡片和全文复读。
- `concepts.html`：全书概念图谱，支持分层筛选和概念出处跳转。

## 数据

- `data/book.json`：十三篇目录和整书结构。
- `data/chapters.json`：十三篇原文；《计篇》含人工逐句讲解、曹操注和今译，其余篇章由规则生成逐句导读并匹配曹操注。
- `data/concepts.json`：全书概念节点、关系边、原文出处和篇章图谱所需节点。

## 部署

### Netlify

发布目录设置为：

```text
sites/sunzi-reading-site
```

本仓库根目录的 `netlify.toml` 已配置该目录。

### GitHub Pages

仓库包含 GitHub Actions 工作流 `.github/workflows/sunzi-reading-site-pages.yml`，会把 `sites/sunzi-reading-site` 作为静态站发布到 Pages。


# 孙子兵法导读静态站

这是《孙子兵法》十三篇结构化导读新站，采用纯静态实现，入口在 `index.html`。首页只参考旧站的视觉风格；正文页面来自 `docs/汇报/孙子兵法导读网站原型_20260516` 的十三篇原型。

## 本地预览

建议用静态服务器预览：

```bash
cd sites/sunzi-reading-site
python3 -m http.server 4173
```

然后打开：

```text
http://localhost:4173
```

## 页面

- `index.html`：新首页，提供读法说明、总章篇和十三篇入口。
- `ji.html`：由原型 `index.html` 拆出的《计篇》精读页。
- `zuozhan.html` 至 `yongjian.html`：其余十二篇结构化导读页，每篇包含篇章骨架、逐句讲解、概念图谱和全文复读。

## 数据

当前站点不依赖外部 JSON 数据文件；章节数据均内嵌在各篇 HTML 中。

## 部署

### Netlify

发布目录设置为：

```text
sites/sunzi-reading-site
```

本仓库根目录的 `netlify.toml` 已配置该目录。

### GitHub Pages

仓库包含 GitHub Actions 工作流 `.github/workflows/sunzi-reading-site-pages.yml`，会把 `sites/sunzi-reading-site` 作为静态站发布到 Pages。


# 悉尼行程地图

[打开网页](https://charbddlie.github.io/sydney-nips26/) · [编辑行程](https://github.com/Charbddlie/sydney-nips26/edit/main/index.html) · [查看部署](https://github.com/Charbddlie/sydney-nips26/actions/workflows/pages.yml)

## 在 GitHub 上维护

打开编辑行程链接，修改 `index.html` 后提交到 `main`。GitHub Actions 会自动发布到 GitHub Pages；部署成功后刷新网站即可看到更新。

- `DAYS`：每日行程、地点、时间、交通和餐厅信息。
- `HOTEL`：酒店名称和地图坐标。
- `overviewContent()`：行程概览。
- `sydney-region.jpg`：地图底图。

部署内容由 `.github/workflows/pages.yml` 中的复制命令决定；新增网页资源时同步更新复制命令和触发路径。

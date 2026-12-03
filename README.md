# 悉尼行程地图

网页通过 GitHub Pages 发布，`main` 分支上的网页修改会自动部署。

## 首次发布

1. 将项目推送到 GitHub 仓库的 `main` 分支。
2. 在仓库 Settings → Pages → Build and deployment 中，将 Source 设为 GitHub Actions。
3. 在 Actions → Deploy GitHub Pages 中点击 Run workflow，选择 `main`。
4. 部署成功后，在 Settings → Pages 查看网站地址。

## 在 GitHub 上维护

打开 `index.html`，点击编辑按钮，修改后提交到 `main`。Actions 部署成功后，刷新网站即可看到更新。

- `DAYS`：每日行程、地点、时间、交通和餐厅信息。
- `HOTEL`：酒店名称和地图坐标。
- `overviewContent()`：行程概览。
- `sydney-region.jpg`：地图底图。

部署内容由 `.github/workflows/pages.yml` 中的复制命令决定；新增网页资源时同步更新复制命令和触发路径。

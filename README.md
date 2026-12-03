# 悉尼行程地图

[打开网页](https://charbddlie.github.io/sydney-nips26/) · [地点声明](https://github.com/Charbddlie/sydney-nips26/edit/main/data/entities.json) · [行程设置](https://github.com/Charbddlie/sydney-nips26/edit/main/data/itinerary.json) · [部署状态](https://github.com/Charbddlie/sydney-nips26/actions/workflows/pages.yml)

网页读取 `data/entities.json` 和 `data/itinerary.json` 渲染地图与时间轴。在 GitHub 编辑配置并提交到 `main` 后自动发布。

## 维护方式

`entities.json` 以稳定 ID 声明地点，统一维护名称、坐标、简介、预算、支付方式及预订链接。同一地点可以被多天、多次引用，修改一次即可同步所有引用。

`itinerary.json` 的 `days` 保存每日行程：

- `nodes`：按数组顺序游览；每项的 `id` 在当天唯一，`entity` 引用地点，`time` 和 `note` 表示本次到访安排，`section` 可分组显示。
- `transfers`：手动填写两个行程节点之间的交通，`from` / `to` 使用节点 `id`，`mode` 为交通方式，`description` 为路线与时长，`cost` 为费用。
- `alternatives`：通过 `entity` 引用备选地点，可补充 `note`。

例如，同一酒店当天出发和返回各有一个节点：

```json
{
  "nodes": [
    { "id": "departure", "entity": "the-star", "time": "10:00" },
    { "id": "visit", "entity": "opera-house", "time": "11:00" },
    { "id": "return", "entity": "the-star", "time": "18:00" }
  ],
  "transfers": [
    { "from": "departure", "to": "visit", "mode": "打车", "description": "填写路线与预计时长", "cost": "填写费用" },
    { "from": "visit", "to": "return", "mode": "步行", "description": "填写路线与预计时长", "cost": "A$0" }
  ]
}
```

调整节点顺序时同步维护对应交通段；缺少相邻节点的交通配置会显示“交通待维护”。删除节点时同步删除引用它的交通段。备选地点加入主线时，添加节点并填写前后两段交通。

`title`、`subtitle`、`overview` 和每日标题、概述也在 `itinerary.json` 中维护；`hotel` 引用住宿实体。

## 本地预览

运行 `python3 -m http.server 8000`，打开 `http://localhost:8000`。运行 `npm test` 检查配置引用和交通关联。

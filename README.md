# 热搜聚合平台

实时抓取并聚合各大平台的热点资讯，通过可视化界面展示。

## 支持的平台

- 🔴 **微博热搜** - 微博实时热点
- 🔵 **百度热搜** - 百度热点排行榜
- 🟢 **知乎热榜** - 知乎热门话题
- 🟣 **B 站热榜** - 哔哩哔哩热门视频
- 🟠 **抖音热榜** - 抖音热门视频

## 快速开始

### 安装依赖

```bash
npm install
```

### 启动服务

```bash
npm start
```

### 访问

- 前端页面：http://localhost:3000
- API 接口：http://localhost:3000/api/hotspots

## 项目结构

```
├── server.js           # Express 服务器
├── crawler/            # 爬虫模块
│   ├── index.js        # 爬虫调度器
│   ├── weibo.js        # 微博爬虫
│   ├── baidu.js        # 百度爬虫
│   ├── zhihu.js        # 知乎爬虫
│   ├── bilibili.js     # B 站爬虫
│   ├── douyin.js       # 抖音爬虫
│   └── utils.js        # 工具函数
├── public/             # 前端文件
│   ├── index.html      # HTML 页面
│   ├── app.js          # Vue 应用
│   └── style.css       # 样式文件
└── data/               # 数据缓存目录
```

## API 接口

| 接口 | 方法 | 描述 |
|------|------|------|
| `/api/hotspots` | GET | 获取所有平台聚合数据 |
| `/api/platform/:name` | GET | 获取指定平台数据 |
| `/api/refresh` | POST | 手动触发数据刷新 |
| `/api/status` | GET | 获取服务状态 |

## 技术栈

- **后端**: Node.js + Express
- **爬虫**: cheerio + node-fetch
- **定时任务**: node-cron
- **前端**: Vue 3 + ECharts + TailwindCSS

## 配置

### 修改端口

```bash
PORT=8080 npm start
```

### 修改更新频率

编辑 `server.js` 中的 cron 表达式：
```javascript
// 每 5 分钟更新
cron.schedule('*/5 * * * *', async () => { ... });
```

## 注意事项

1. 部分平台可能有反爬机制，如遇抓取失败请降低更新频率
2. 数据仅供学习参考，请勿用于商业用途
3. 建议部署在境内服务器以获得更好的访问速度

## License

MIT

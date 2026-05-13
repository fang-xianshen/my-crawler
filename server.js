/**
 * 热搜聚合系统 - 主服务器
 */
const express = require('express');
const cors = require('cors');
const cron = require('node-cron');
const path = require('path');
const { crawlAll, loadCachedData } = require('./crawler');

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// 数据存储
let currentData = null;
let isCrawling = false;
let lastCrawlTime = null;

// 获取热数据的函数
async function getHotspots() {
  // 如果有缓存且未过期（5 分钟内），返回缓存
  if (currentData && lastCrawlTime) {
    const age = Date.now() - lastCrawlTime;
    if (age < 5 * 60 * 1000) {
      console.log('返回缓存数据');
      return currentData;
    }
  }

  // 如果正在抓取，返回缓存或等待
  if (isCrawling) {
    console.log('正在抓取，返回缓存');
    return currentData || loadCachedData();
  }

  // 开始抓取
  isCrawling = true;
  try {
    currentData = await crawlAll();
    lastCrawlTime = Date.now();
    return currentData;
  } catch (error) {
    console.error('抓取失败:', error.message);
    return loadCachedData() || { error: '数据抓取失败' };
  } finally {
    isCrawling = false;
  }
}

// API 路由
app.get('/api/hotspots', async (req, res) => {
  const data = await getHotspots();
  res.json(data);
});

app.get('/api/platform/:name', async (req, res) => {
  const data = await getHotspots();
  if (data && data.platforms && data.platforms[req.params.name]) {
    res.json(data.platforms[req.params.name]);
  } else {
    res.status(404).json({ error: '平台不存在' });
  }
});

app.post('/api/refresh', async (req, res) => {
  try {
    const data = await crawlAll();
    lastCrawlTime = Date.now();
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/status', (req, res) => {
  res.json({
    status: 'ok',
    isCrawling,
    lastCrawlTime,
    dataAge: lastCrawlTime ? Date.now() - lastCrawlTime : null,
    hasData: !!currentData
  });
});

// 定时任务 - 每 5 分钟更新一次
cron.schedule('*/5 * * * *', async () => {
  console.log('定时任务：开始更新热搜数据');
  if (!isCrawling) {
    await getHotspots();
  }
});

// 启动时立即抓取一次
console.log('系统启动，开始首次数据抓取...');
getHotspots().then(() => {
  console.log('首次抓取完成');
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════╗
║     热搜聚合系统已启动                        ║
║     访问：http://localhost:${PORT}                ║
║     API: http://localhost:${PORT}/api/hotspots    ║
╚═══════════════════════════════════════════════╝
  `);
});

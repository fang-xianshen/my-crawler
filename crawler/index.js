/**
 * 爬虫调度器 - 统一管理各平台热搜数据抓取
 */

const crawlWeibo = require('./weibo');
const crawlBaidu = require('./baidu');
const crawlZhihu = require('./zhihu');
const crawlBilibili = require('./bilibili');
const crawlDouyin = require('./douyin');

const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '../data/hotspots.json');

const platforms = [
  { name: 'weibo', displayName: '微博', crawl: crawlWeibo },
  { name: 'baidu', displayName: '百度', crawl: crawlBaidu },
  { name: 'zhihu', displayName: '知乎', crawl: crawlZhihu },
  { name: 'bilibili', displayName: 'B 站', crawl: crawlBilibili },
  { name: 'douyin', displayName: '抖音', crawl: crawlDouyin },
];

async function crawlAll() {
  console.log(`[${new Date().toISOString()}] 开始抓取热搜数据...`);

  const results = {
    updateTime: new Date().toISOString(),
    platforms: {}
  };

  for (const platform of platforms) {
    try {
      console.log(`  正在抓取 ${platform.displayName}...`);
      const data = await platform.crawl();
      results.platforms[platform.name] = {
        name: platform.name,
        displayName: platform.displayName,
        hotspots: data,
        status: 'success'
      };
      console.log(`  ✓ ${platform.displayName} 抓取成功 (${data.length} 条)`);
    } catch (error) {
      console.error(`  ✗ ${platform.displayName} 抓取失败: ${error.message}`);
      results.platforms[platform.name] = {
        name: platform.name,
        displayName: platform.displayName,
        hotspots: [],
        status: 'error',
        error: error.message
      };
    }
  }

  // 保存到文件
  fs.writeFileSync(DATA_FILE, JSON.stringify(results, null, 2));
  console.log(`数据已保存到 ${DATA_FILE}`);

  return results;
}

function loadCachedData() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
    }
  } catch (e) {
    console.error('读取缓存数据失败:', e.message);
  }
  return null;
}

module.exports = {
  crawlAll,
  loadCachedData,
  platforms
};

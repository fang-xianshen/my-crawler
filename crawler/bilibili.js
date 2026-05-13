/**
 * 哔哩哔哩热榜爬虫
 * 数据来源：B 站热榜 API
 */
const { request, USER_AGENTS } = require('./utils');

async function crawlBilibili() {
  // B 站热榜 API
  const url = 'https://api.bilibili.com/x/web-interface/ranking/v2?rid=0&type=all';

  try {
    const response = await request(url, {
      headers: {
        'User-Agent': USER_AGENTS.chrome,
        'Accept': 'application/json',
        'Referer': 'https://www.bilibili.com/'
      }
    });

    const data = await response.json();

    if (data.data && data.data.list && Array.isArray(data.data.list)) {
      return data.data.list.map((item, index) => ({
        rank: index + 1,
        title: item.title,
        hotValue: formatHotValue(item.stat.view || item.stat.danmaku),
        url: `https://www.bilibili.com/video/${item.bvid}`,
        up: item.author,
        play: item.stat.view || 0,
        danmaku: item.stat.danmaku || 0,
        cover: item.pic
      }));
    }
  } catch (error) {
    console.error('B 站热榜抓取失败:', error.message);
    // 尝试备用 API
    return crawlBilibiliBackup();
  }

  return [];
}

async function crawlBilibiliBackup() {
  const url = 'https://www.bilibili.com/v/popular/rank/all';

  try {
    const response = await request(url, {
      headers: {
        'User-Agent': USER_AGENTS.chrome,
        'Accept': 'text/html'
      }
    });

    const html = await response.text();

    // 尝试从 script 标签中提取数据
    const jsonMatch = html.match(/window.__INITIAL_STATE__=([\s\S]*?);/);
    if (jsonMatch) {
      try {
        const state = JSON.parse(jsonMatch[1]);
        if (state.list && Array.isArray(state.list)) {
          return state.list.map((item, index) => ({
            rank: index + 1,
            title: item.title,
            hotValue: formatHotValue(item.play || 0),
            url: `https://www.bilibili.com/video/${item.bvid}`,
            up: item.author,
            play: item.play || 0,
            danmaku: item.video_review || 0
          }));
        }
      } catch (e) {
        console.log('B 站状态解析失败');
      }
    }
  } catch (e) {
    console.error('B 站备用 API 也失败:', e.message);
  }

  return [];
}

function formatHotValue(value) {
  if (!value) return '';
  const num = parseInt(value);
  if (num >= 100000000) {
    return (num / 100000000).toFixed(1) + '亿';
  }
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + '万';
  }
  return num.toString();
}

module.exports = crawlBilibili;

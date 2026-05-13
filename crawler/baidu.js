/**
 * 百度热搜爬虫
 */
const { request, USER_AGENTS } = require('./utils');

async function crawlBaidu() {
  const url = 'https://top.baidu.com/board?tab=realtime';

  try {
    const response = await request(url, {
      headers: {
        'User-Agent': USER_AGENTS.chrome,
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8'
      }
    });

    const html = await response.text();

    // 从 HTML 注释中提取 JSON 数据
    const jsonMatch = html.match(/<!--s-data:(.*?)-->/s);
    if (jsonMatch && jsonMatch[1]) {
      const jsonData = JSON.parse(jsonMatch[1].trim());
      if (jsonData.data && jsonData.data.cards && jsonData.data.cards[0] && jsonData.data.cards[0].content) {
        const items = jsonData.data.cards[0].content;
        return items.map((item, index) => ({
          rank: item.index || index + 1,
          title: item.word || item.query || '',
          hotValue: formatHotValue(item.hotScore || item.score || 0),
          url: item.rawUrl || `https://www.baidu.com/s?wd=${encodeURIComponent(item.word || '')}`,
          icon: item.img || '',
          desc: item.desc || ''
        }));
      }
    }
  } catch (error) {
    console.error('百度热搜抓取失败:', error.message);
  }

  // 备用：使用百度搜索风云榜
  return crawlBaiduBackup();
}

async function crawlBaiduBackup() {
  try {
    const url = 'https://top.baidu.com/board?tab=novel';
    const response = await request(url, {
      headers: { 'User-Agent': USER_AGENTS.chrome }
    });
    const html = await response.text();
    const jsonMatch = html.match(/<!--s-data:(.*?)-->/s);
    if (jsonMatch && jsonMatch[1]) {
      const jsonData = JSON.parse(jsonMatch[1].trim());
      if (jsonData.data && jsonData.data.cards && jsonData.data.cards[0] && jsonData.data.cards[0].content) {
        const items = jsonData.data.cards[0].content;
        return items.map((item, index) => ({
          rank: index + 1,
          title: item.word || item.query || '',
          hotValue: formatHotValue(item.hotScore || item.score || 0),
          url: item.rawUrl || `https://www.baidu.com/s?wd=${encodeURIComponent(item.word || '')}`,
          desc: item.desc || ''
        }));
      }
    }
  } catch (e) {
    console.error('百度备用 API 也失败:', e.message);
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

module.exports = crawlBaidu;
/**
 * 微博热搜爬虫
 * 使用公开的 API 接口
 */
const { request, USER_AGENTS } = require('./utils');

async function crawlWeibo() {
  // 使用微博热搜官方 API
  const url = 'https://weibo.com/ajax/side/hotSearch';

  try {
    const response = await request(url, {
      headers: {
        'User-Agent': USER_AGENTS.chrome,
        'Accept': 'application/json, text/plain, */*',
        'Referer': 'https://s.weibo.com/top/summary'
      }
    });

    const data = await response.json();

    if (data.data && data.data.realtime) {
      return data.data.realtime.map((item, index) => ({
        rank: item.rank || index + 1,
        title: item.note || item.word,
        hotValue: item.num ? formatHotValue(item.num) : '',
        url: `https://s.weibo.com/weibo?q=${encodeURIComponent(item.word)}`,
        icon: item.icon || '',
        trend: item.trend_icon ? (item.trend_icon.includes('up') ? '↑' : '↓') : ''
      }));
    }
  } catch (error) {
    console.log('微博 API 失败:', error.message);
  }

  // 备用：使用移动版 API
  return crawlWeiboMobile();
}

async function crawlWeiboMobile() {
  try {
    const url = 'https://m.weibo.cn/api/container/getIndex?containerid=102803_ctg1_4188_-_ctg1_4188';
    const response = await request(url, {
      headers: {
        'User-Agent': USER_AGENTS.mobile,
        'Accept': 'application/json',
        'Referer': 'https://m.weibo.cn/'
      }
    });

    const data = await response.json();

    if (data.data && data.data.cards) {
      const hotspots = [];
      for (const card of data.data.cards) {
        if (card.card_group && Array.isArray(card.card_group)) {
          for (const item of card.card_group) {
            if (item.desc && item.desc.hot) {
              hotspots.push({
                rank: hotspots.length + 1,
                title: item.desc.title || item.desc.hot_scheme || '',
                hotValue: item.desc.hot ? formatHotValue(parseInt(item.desc.hot)) : '',
                url: item.scheme || `https://s.weibo.com/weibo?q=${encodeURIComponent(item.desc.title)}`
              });
            }
          }
        }
      }
      return hotspots;
    }
  } catch (e) {
    console.error('微博移动版 API 也失败:', e.message);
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

module.exports = crawlWeibo;

/**
 * 知乎热榜爬虫
 */
const { request, USER_AGENTS } = require('./utils');

async function crawlZhihu() {
  // 尝试不同的知乎 API
  const endpoints = [
    'https://www.zhihu.com/api/v3/feed/topstory/hot-list?limit=50&reverse_order=0',
    'https://www.zhihu.com/api/v3/feed/topstory/hot-lists/total?limit=50'
  ];

  for (const url of endpoints) {
    try {
      const response = await request(url, {
        headers: {
          'User-Agent': USER_AGENTS.chrome,
          'Accept': 'application/json, text/plain, */*',
          'Accept-Language': 'zh-CN,zh;q=0.9'
        }
      });

      const data = await response.json();

      if (data.data && Array.isArray(data.data)) {
        return data.data.map((item, index) => {
          const target = item.target || {};
          return {
            rank: index + 1,
            title: target.title || target.headline || '未知话题',
            hotValue: formatHotValue(target.boundary_score || target.heat || item.heat || 0),
            url: target.url || `https://www.zhihu.com/question/${target.id}`,
            excerpt: target.excerpt || target.summary || '',
            answers_count: target.answer_count || 0
          };
        });
      }
    } catch (error) {
      console.log(`知乎 API ${url.slice(0, 60)} 不可用: ${error.message}`);
    }
  }

  // 备用：从首页 HTML 提取数据
  console.log('尝试从知乎首页抓取...');
  return crawlZhihuFromHomepage();
}

async function crawlZhihuFromHomepage() {
  try {
    const url = 'https://www.zhihu.com/hot';
    const response = await request(url, {
      headers: {
        'User-Agent': USER_AGENTS.chrome,
        'Accept': 'text/html',
        'Accept-Language': 'zh-CN,zh;q=0.9'
      }
    });

    const html = await response.text();

    // 尝试从 __INITIAL_STATE__ 中提取
    const stateMatch = html.match(/<script id="__INITIAL_STATE__"[^>]*>([\s\S]*?)<\/script>/);
    if (stateMatch) {
      try {
        const state = JSON.parse(stateMatch[1]);
        const list = state.topstory?.hotList || state.hotList || [];
        if (list.length > 0) {
          return list.map((item, index) => ({
            rank: index + 1,
            title: item.target?.title || item.title || '',
            hotValue: formatHotValue(item.target?.boundary_score || item.boundary_score || 0),
            url: item.target?.url || `https://www.zhihu.com/question/${item.target?.id}`,
            excerpt: item.target?.excerpt || ''
          }));
        }
      } catch (e) {
        console.log('知乎 state 解析失败:', e.message);
      }
    }

    // 从 HTML 中提取 JSON-LD 数据
    const jsonLdMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g);
    if (jsonLdMatch) {
      const results = [];
      for (const match of jsonLdMatch) {
        try {
          const ld = JSON.parse(match.replace(/<[^>]+>/g, ''));
          if (ld.name) {
            results.push({
              rank: results.length + 1,
              title: ld.name,
              hotValue: '',
              url: ld.url || ''
            });
          }
        } catch (e) { /* skip */ }
      }
      if (results.length > 0) return results;
    }
  } catch (e) {
    console.error('知乎首页抓取失败:', e.message);
  }

  return [];
}

function formatHotValue(value) {
  if (!value) return '';
  const num = parseFloat(value);
  if (num >= 100000000) {
    return (num / 100000000).toFixed(1) + '亿';
  }
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + '万';
  }
  return num.toFixed(0);
}

module.exports = crawlZhihu;
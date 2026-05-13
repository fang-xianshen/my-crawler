/**
 * 抖音热榜爬虫
 */
const { request, USER_AGENTS } = require('./utils');

async function crawlDouyin() {
  const url = 'https://www.douyin.com/aweme/v1/web/hot/search/list/?device_platform=web_platform';

  try {
    const response = await request(url, {
      headers: {
        'User-Agent': USER_AGENTS.chrome,
        'Accept': 'application/json',
        'Referer': 'https://www.douyin.com/'
      }
    });

    const data = await response.json();

    if (data.data && data.data.word_list && Array.isArray(data.data.word_list)) {
      return data.data.word_list.map((item, index) => ({
        rank: item.rank || index + 1,
        title: item.word,
        hotValue: formatHotValue(item.hot_value),
        url: `https://www.douyin.com/hot/${item.sentence_id}`,
        video_count: item.video_count || 0
      }));
    }
  } catch (error) {
    console.log('抖音 API 失败，返回空数据');
    return [];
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

module.exports = crawlDouyin;

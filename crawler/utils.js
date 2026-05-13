/**
 * 通用 HTTP 请求工具
 */
const fetch = require('node-fetch');

const USER_AGENTS = {
  chrome: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  safari: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15',
  mobile: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
};

async function request(url, options = {}) {
  const headers = {
    'User-Agent': options.userAgent || USER_AGENTS.chrome,
    ...(options.headers || {})
  };

  const response = await fetch(url, {
    ...options,
    headers,
    timeout: 10000
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }

  return response;
}

module.exports = {
  request,
  USER_AGENTS
};

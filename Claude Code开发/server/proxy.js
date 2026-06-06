/**
 * FreeMemory — Local AI Proxy Server
 * Stage 8: Real AI analysis
 *
 * This proxy runs locally and keeps the API key on the server side.
 * The browser never sees the key.
 *
 * Usage: node server/proxy.js
 */

var http = require('http');
var https = require('https');
var fs = require('fs');
var path = require('path');
var url = require('url');

// ---- Load config ----
var configPath = path.join(__dirname, 'config.json');
var config = {};

try {
  config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  console.log('[proxy] Loaded config from server/config.json');
} catch (e) {
  console.log('[proxy] No server/config.json found, using environment variables');
}

var API_KEY = config.apiKey || process.env.FREEMEMORY_API_KEY || '';
var API_BASE_URL = config.apiBaseUrl || process.env.FREEMEMORY_API_BASE_URL || 'https://api.anthropic.com';
var MODEL = config.model || process.env.FREEMEMORY_MODEL || 'claude-sonnet-4-6';
var PORT = config.port || parseInt(process.env.FREEMEMORY_PROXY_PORT, 10) || 3001;

// ---- CORS headers ----
function setCorsHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

// ---- API call ----
function callAnthropicAPI(rawContent, callback) {
  var prompt = [
    '你是一个专业的灵感分析助手。请分析以下灵感内容，返回一个严格的 JSON 对象。',
    '',
    '原始灵感：',
    rawContent,
    '',
    '请返回以下结构的 JSON（不要包含 markdown 代码块标记，只返回纯 JSON）：',
    '{',
    '  "title": "12-25字的灵感标题",',
    '  "summary": "一句话摘要（30-60字）",',
    '  "category": "从以下选一个最匹配的：产品想法、内容创作、技术方案、商业模式、生活观察、教育、社交产品、设计灵感、未分类",',
    '  "tags": ["标签1", "标签2", "标签3", "标签4"],',
    '  "analysis": "完整的 Markdown 格式分析文档，包含以下章节：',
    '## 一句话总结',
    '## 核心价值',
    '## 目标用户',
    '## 使用场景',
    '## 可行性分析',
    '## MVP 建议',
    '## 风险点',
    '## 下一步行动"',
    '}',
    '',
    'analysis 字段中的每个章节都需要有实质性内容（2-4句话），整篇分析应详尽且有洞察。',
    '确保返回的是合法 JSON，不要用 markdown 代码块包裹，直接返回 JSON 对象。'
  ].join('\n');

  var requestBody = JSON.stringify({
    model: MODEL,
    max_tokens: 2048,
    messages: [
      { role: 'user', content: prompt }
    ]
  });

  var apiUrl = new url.URL(API_BASE_URL);
  var options = {
    hostname: apiUrl.hostname,
    port: 443,
    path: '/v1/messages',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': API_KEY,
      'anthropic-version': '2023-06-01',
      'Content-Length': Buffer.byteLength(requestBody)
    }
  };

  console.log('[proxy] Calling Anthropic API: ' + MODEL);

  var req = https.request(options, function (res) {
    var data = '';
    res.on('data', function (chunk) { data += chunk; });
    res.on('end', function () {
      if (res.statusCode !== 200) {
        console.error('[proxy] API error: ' + res.statusCode);
        console.error('[proxy] Response: ' + data.slice(0, 500));
        callback(new Error('API 返回错误 ' + res.statusCode + ': ' + data.slice(0, 200)), null);
        return;
      }

      try {
        var apiResult = JSON.parse(data);
        var content = apiResult.content;
        // content is an array of blocks; find the text block
        var text = '';
        if (Array.isArray(content)) {
          for (var i = 0; i < content.length; i++) {
            if (content[i].type === 'text') {
              text = content[i].text;
              break;
            }
          }
        } else if (typeof content === 'string') {
          text = content;
        }

        console.log('[proxy] API success, parsing result...');

        // Try to parse the AI response as JSON
        var parsed = parseAIResponse(text);
        callback(null, parsed);
      } catch (e) {
        console.error('[proxy] Parse error: ' + e.message);
        callback(new Error('解析 AI 响应失败: ' + e.message), null);
      }
    });
  });

  req.on('error', function (e) {
    console.error('[proxy] Request error: ' + e.message);
    callback(new Error('网络请求失败: ' + e.message), null);
  });

  req.write(requestBody);
  req.end();
}

// ---- Parse AI response (robust JSON extraction) ----
function parseAIResponse(text) {
  // Try direct parse first
  try {
    return JSON.parse(text);
  } catch (e) {
    // Continue to extraction logic
  }

  // Try to find JSON between { and }
  var start = text.indexOf('{');
  var end = text.lastIndexOf('}');
  if (start !== -1 && end !== -1 && end > start) {
    var candidate = text.slice(start, end + 1);
    try {
      return JSON.parse(candidate);
    } catch (e2) {
      // Continue
    }
  }

  // Try removing markdown code blocks
  var cleaned = text.replace(/```(json)?/gi, '').trim();
  start = cleaned.indexOf('{');
  end = cleaned.lastIndexOf('}');
  if (start !== -1 && end !== -1 && end > start) {
    try {
      return JSON.parse(cleaned.slice(start, end + 1));
    } catch (e3) {
      // Fall through
    }
  }

  throw new Error('无法从 AI 响应中提取有效 JSON');
}

// ---- HTTP Server ----
var server = http.createServer(function (req, res) {
  setCorsHeaders(res);

  // Handle preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // Health check
  if (req.method === 'GET' && req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok', mode: API_KEY ? 'real' : 'missing-key' }));
    return;
  }

  // Analyze endpoint
  if (req.method === 'POST' && req.url === '/analyze') {
    if (!API_KEY) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'API Key 未配置。请设置 FREEMEMORY_API_KEY 环境变量或创建 server/config.json。' }));
      return;
    }

    var body = '';
    req.on('data', function (chunk) { body += chunk; });
    req.on('end', function () {
      try {
        var input = JSON.parse(body);
        if (!input.rawContent) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: '缺少 rawContent 字段' }));
          return;
        }

        callAnthropicAPI(input.rawContent, function (err, result) {
          if (err) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: err.message }));
            return;
          }
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify(result));
        });
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: '请求体格式错误' }));
      }
    });
    return;
  }

  // 404
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not found' }));
});

server.listen(PORT, function () {
  console.log('[proxy] FreeMemory AI Proxy running on http://localhost:' + PORT);
  console.log('[proxy] Model: ' + MODEL);
  console.log('[proxy] API Key: ' + (API_KEY ? 'configured' : 'NOT CONFIGURED'));
  console.log('[proxy] Press Ctrl+C to stop');
});

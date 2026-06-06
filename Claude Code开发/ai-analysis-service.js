/**
 * FreeMemory — AI Analysis Service
 * Stage 7: Mock analysis (keyword-based)
 * Stage 8: Real AI analysis via local proxy
 * Stage 9: Analysis state recovery and optimized timing
 *
 * Mode is read from window.FREEMEMORY_CONFIG.AI_MODE or defaults to "mock".
 * In real mode, the browser sends content to a local proxy server.
 * The API key lives ONLY on the proxy server side — never in the browser.
 */

var AIAnalysisService = (function () {
  'use strict';

  // ---- Config ----
  var cfg = (typeof FREEMEMORY_CONFIG !== 'undefined') ? FREEMEMORY_CONFIG : {};
  var AI_MODE = cfg.AI_MODE || 'mock';
  var PROXY_URL = cfg.PROXY_URL || 'http://localhost:3001';

  // ============ MOCK ENGINE (stage 7) ============

  var CATEGORY_RULES = [
    { keywords: ['app', '应用', '工具', '平台', '软件', '小程序', '产品', '功能', '设计', '用户', '体验', '界面'], category: '产品想法' },
    { keywords: ['内容', '文章', '视频', '账号', '写作', '创作', '自媒体', '公众号', '拍摄', '文案', '故事', '选题'], category: '内容创作' },
    { keywords: ['技术', '代码', '开发', '编程', '算法', '架构', '开源', 'AI', '人工智能', '机器学习', '模型', '数据', '接口', '服务器', '部署'], category: '技术方案' },
    { keywords: ['商业', '商业模式', '盈利', '收入', '市场', '客户', '销售', '营销', '推广', '变现', '融资', '投资'], category: '商业模式' },
    { keywords: ['生活', '习惯', '健康', '运动', '饮食', '睡眠', '效率', '时间管理', '学习', '阅读', '笔记', '整理'], category: '生活观察' },
    { keywords: ['教育', '学习', '课程', '教学', '培训', '学生', '老师', '知识', '技能'], category: '教育' },
    { keywords: ['社交', '社区', '聊天', '朋友', '分享', '互动', '群组', '评论'], category: '社交产品' },
    { keywords: ['设计', '配色', '排版', '字体', '风格', 'UI', 'UX', '视觉', '插画', '图标'], category: '设计灵感' }
  ];

  var TAG_POOL = {
    '产品想法': ['产品设计', '用户体验', 'MVP', '需求分析', '原型', '功能规划'],
    '内容创作': ['内容策略', '创作工具', '选题', '文案', '自媒体'],
    '技术方案': ['技术选型', '系统架构', '性能优化', 'API设计', '开源'],
    '商业模式': ['商业分析', '市场调研', '变现', '增长', '盈利模式'],
    '生活观察': ['习惯养成', '效率提升', '个人成长', '时间管理'],
    '教育': ['学习方法', '知识管理', '在线教育', '技能提升'],
    '社交产品': ['社交网络', '用户互动', '社区运营', 'UGC'],
    '设计灵感': ['视觉设计', '交互设计', '设计系统', '创意']
  };

  var DEFAULT_TAGS = ['灵感', '创意', '想法', '探索'];

  function classifyCategory(content) {
    var lower = content.toLowerCase();
    for (var i = 0; i < CATEGORY_RULES.length; i++) {
      var rule = CATEGORY_RULES[i];
      for (var j = 0; j < rule.keywords.length; j++) {
        if (lower.indexOf(rule.keywords[j].toLowerCase()) !== -1) {
          return rule.category;
        }
      }
    }
    return '未分类';
  }

  function generateTags(content, category) {
    var pool = TAG_POOL[category] || DEFAULT_TAGS;
    var tags = [];
    for (var i = 0; i < pool.length && tags.length < 4; i++) {
      if (tags.length < 2 || Math.random() > 0.5) {
        if (tags.indexOf(pool[i]) === -1) tags.push(pool[i]);
      }
    }
    if (tags.length < 3) {
      var d = DEFAULT_TAGS[Math.floor(Math.random() * DEFAULT_TAGS.length)];
      if (tags.indexOf(d) === -1) tags.push(d);
    }
    return tags.slice(0, 4);
  }

  function generateTitle(content) {
    var cleaned = content.replace(/\n/g, ' ').trim();
    var sentences = cleaned.split(/[。！？\.!\?]/);
    var first = sentences[0].trim();
    if (first.length >= 8 && first.length <= 30) return first;
    if (first.length < 8 && sentences.length > 1) {
      return (first + '：' + sentences[1].trim()).slice(0, 30);
    }
    return first.slice(0, 25).replace(/\s+$/, '') || '未命名灵感';
  }

  function generateSummary(content) {
    var cleaned = content.replace(/\n/g, ' ').trim();
    if (cleaned.length <= 60) return cleaned;
    var core = extractCore(cleaned);
    var patterns = [
      '这是一个关于' + core + '的灵感想法。',
      '用户提出了一个围绕' + core + '的创意方向。',
      '该灵感聚焦于' + core + '，具有进一步探索的价值。'
    ];
    return patterns[Math.floor(Math.random() * patterns.length)];
  }

  function extractCore(content) {
    var keywords = ['AI', '产品', '工具', 'App', '应用', '平台', '内容', '设计',
      '技术', '商业', '社交', '教育', '生活', '效率', '创意', '项目', '方案',
      '模式', '系统', '服务', '社区', '知识', '数据', '学习'];
    var found = [];
    var lower = content.toLowerCase();
    for (var i = 0; i < keywords.length; i++) {
      if (lower.indexOf(keywords[i].toLowerCase()) !== -1) found.push(keywords[i]);
    }
    if (found.length > 0) return found.slice(0, 3).join('、');
    return '创意想法';
  }

  function generateStructuredAnalysis(content, title, category) {
    var core = extractCore(content);
    return [
      '## 一句话总结', '', generateSummary(content), '',
      '## 核心价值', '', '这个想法围绕' + core + '展开，核心价值在于通过创新的方式解决用户在相关场景中的实际问题。该方向具有明确的需求基础，能够为目标用户群带来可感知的体验提升或效率改进。', '',
      '## 目标用户', '', '对' + core + '有需求的人群。具体包括：希望通过工具或服务提升效率的普通用户、在该领域有深度需求的垂直用户群体、以及对新鲜事物持开放态度的早期采用者。', '',
      '## 使用场景', '', '1. 日常场景：用户在工作或生活中遇到与' + core + '相关的需求时，可以快速打开并使用。', '2. 专业场景：深度用户在特定工作流中将其作为核心工具之一。', '3. 社交场景：用户之间可以就相关内容进行分享、讨论和协作。', '',
      '## 可行性分析', '', '**技术可行性**：当前' + core + '领域的技术栈已较为成熟，实现该想法不存在重大技术障碍。可采用的方案包括 Web 端、移动端或跨平台方案。', '', '**市场可行性**：' + core + '相关市场处于增长阶段，用户需求明确。通过差异化定位和聚焦核心体验，有机会在细分领域建立优势。', '', '**执行难度**：中等。核心功能的技术复杂度可控，但需要在用户体验细节和内容质量上持续投入。', '',
      '## MVP 建议', '', '第一版建议聚焦以下功能：', '1. 核心功能的最小可用版本，确保用户能完成基本闭环。', '2. 简洁直观的用户界面，降低使用门槛。', '3. 基础的数据存储和管理能力。', '',
      '## 风险点', '', '1. **用户获取**：冷启动阶段如何吸引首批用户是需要重点考虑的问题。', '2. **用户留存**：初期功能可能不足以形成用户粘性，需要快速迭代。', '3. **竞争环境**：' + core + '领域可能有现有竞品，需明确差异化优势。', '',
      '## 下一步行动', '', '1. 进行目标用户访谈，验证核心假设和需求强度。', '2. 设计低保真原型并进行可用性测试。', '3. 明确技术方案选型和 MVP 功能边界。', '4. 制定第一版的开发计划和时间线。'
    ].join('\n');
  }

  function runMockAnalysis(record, onComplete) {
    var delay = 1500 + Math.floor(Math.random() * 700);
    setTimeout(function () {
      var content = record.rawContent;
      var category = classifyCategory(content);
      var tags = generateTags(content, category);
      var title = generateTitle(content);
      var summary = generateSummary(content);
      var analysis = generateStructuredAnalysis(content, title, category);

      InspirationStore.update(record.id, {
        title: title, summary: summary, category: category,
        tags: tags, analysis: analysis, status: 'completed'
      });

      if (onComplete) onComplete(record.id);
    }, delay);
  }

  // ============ REAL AI ENGINE (stage 8) ============

  function runRealAnalysis(record, onComplete) {
    var xhr = new XMLHttpRequest();
    xhr.open('POST', PROXY_URL + '/analyze', true);
    xhr.setRequestHeader('Content-Type', 'application/json');
    xhr.timeout = 30000;

    xhr.onload = function () {
      if (xhr.status === 200) {
        try {
          var result = JSON.parse(xhr.responseText);

          // Validate required fields
          var title = result.title || record.title;
          var summary = result.summary || '';
          var category = result.category || '未分类';
          var tags = Array.isArray(result.tags) ? result.tags : [];
          var analysis = result.analysis || '';

          InspirationStore.update(record.id, {
            title: title, summary: summary, category: category,
            tags: tags, analysis: analysis, status: 'completed'
          });
        } catch (e) {
          InspirationStore.update(record.id, {
            status: 'failed',
            analysis: 'AI 返回数据解析失败：' + e.message
          });
        }
      } else {
        var errMsg = '请求失败 (' + xhr.status + ')';
        try {
          var errBody = JSON.parse(xhr.responseText);
          errMsg = errBody.error || errMsg;
        } catch (e) {}
        InspirationStore.update(record.id, {
          status: 'failed',
          analysis: errMsg
        });
      }
      if (onComplete) onComplete(record.id);
    };

    xhr.onerror = function () {
      InspirationStore.update(record.id, {
        status: 'failed',
        analysis: '无法连接到 AI 代理服务。请确认本地代理已启动：node server/proxy.js'
      });
      if (onComplete) onComplete(record.id);
    };

    xhr.ontimeout = function () {
      InspirationStore.update(record.id, {
        status: 'failed',
        analysis: 'AI 请求超时（超过 30 秒），请重试'
      });
      if (onComplete) onComplete(record.id);
    };

    xhr.send(JSON.stringify({ rawContent: record.rawContent }));
  }

  // ============ RECOVERY (stage 9) ============

  /**
   * Recover records stuck in "analyzing" state from a previous session crash.
   * Sets them to "pending" so they won't appear forever as "分析中".
   * Called once on page load from app.js.
   */
  function recoverAnalyzingRecords() {
    var records = InspirationStore.getAll();
    var changed = false;
    for (var i = 0; i < records.length; i++) {
      if (records[i].status === 'analyzing') {
        InspirationStore.update(records[i].id, { status: 'pending' });
        changed = true;
      }
    }
    if (changed) {
      console.log('[FreeMemory] Recovered stuck analyzing records to pending');
    }
  }

  // ============ PUBLIC API ============

  /**
   * Run AI analysis on an inspiration record.
   * Uses mock or real mode based on FREEMEMORY_CONFIG.AI_MODE.
   * Falls back to mock if real mode is unavailable.
   *
   * @param {string} recordId
   * @param {Function} [onComplete] — called with recordId after analysis
   */
  function analyze(recordId, onComplete) {
    var record = InspirationStore.getById(recordId);
    if (!record) return;

    InspirationStore.update(recordId, { status: 'analyzing' });

    if (AI_MODE === 'real') {
      runRealAnalysis(record, onComplete);
    } else {
      runMockAnalysis(record, onComplete);
    }
  }

  return {
    analyze: analyze,
    recoverAnalyzingRecords: recoverAnalyzingRecords
  };
})();

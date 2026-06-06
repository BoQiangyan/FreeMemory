# FreeMemory — Web Demo

FreeMemory 是一个手机端 AI 灵感记录 App（Web/PWA 原型）。核心定位：随身灵感仓库 + AI 创意助理 + 项目孵化空间。

用户只需一句话记录脑子里的灵感，App 负责保存、整理、分类、分析，并生成可查看、可复制、可继续推进的方案。

---

## 已实现功能

- 首页（品牌展示 + 三个入口）
- 文字记录（手动输入灵感）
- 模拟 Siri 记录（口令提取 + 自动保存）
- 灵感库列表（卡片展示 + 空状态）
- 分类筛选 + 状态筛选 + 标签展示
- 灵感详情页（完整内容 + AI 分析展示）
- 复制功能（单模块复制 + 复制全部 Markdown）
- Mock AI 分析（保存后自动生成标题/摘要/分类/标签/结构化分析）
- 真实 AI 分析框架（通过本地代理接入，API Key 仅存在于服务端）
- 分析状态管理（analyzing 动画 + failed 重新分析 + 刷新恢复）
- 隐私说明页面

## 未实现功能

- 语音记录（需 iOS 原生支持）
- 真实 Siri 集成（需 iOS App Intents）
- 编辑/删除灵感
- 数据同步/云存储
- 用户账户系统

---

## 如何运行

### 方式一：直接打开（最简单）

在 `Claude Code开发/` 文件夹中，用浏览器打开 `index.html` 即可。

注意：直接双击打开的 `file://` 协议下，部分浏览器可能限制 localStorage 写操作。建议使用方式二。

### 方式二：本地服务器（推荐）

```bash
cd Claude Code开发
python -m http.server 8000
```

浏览器访问 `http://localhost:8000`

### 手机浏览器预览

手机需与电脑连接同一 Wi-Fi：

1. 获取电脑局域网 IP（如 `172.29.x.x`）
2. 手机浏览器访问 `http://<电脑IP>:8000`

---

## 如何使用 Mock 模式（默认，无需配置）

Mock 模式开箱即用，无需任何配置：

1. 启动本地服务器
2. 点击"文字记录"或"记录灵感"（模拟 Siri）
3. 输入灵感内容并保存
4. 约 2 秒后自动完成 AI 分析
5. 进入"查看灵感库"查看结果

**Mock 模式下灵感数据仅保存在浏览器 localStorage 中，不会发送到任何外部服务。**

---

## 如何配置 Real 模式（需 API Key）

Real 模式通过本地代理调用真实 AI API，API Key 仅存在于代理服务端。

### 步骤 1：配置代理

复制并填写代理配置：

```bash
cd Claude Code开发\server
copy config.example.json config.json
```

编辑 `config.json`，填入你的 API Key：

```json
{
  "apiKey": "sk-ant-...",
  "apiBaseUrl": "https://api.anthropic.com",
  "model": "claude-sonnet-4-6",
  "port": 3001
}
```

或使用环境变量（无需 config.json）：

```bash
set FREEMEMORY_API_KEY=sk-ant-...
set FREEMEMORY_MODEL=claude-sonnet-4-6
```

### 步骤 2：启动代理

```bash
cd Claude Code开发
node server/proxy.js
```

输出应显示：
```
[proxy] FreeMemory AI Proxy running on http://localhost:3001
[proxy] API Key: configured
```

### 步骤 3：切换前端为 real 模式

编辑 `config.js`，将 `AI_MODE` 改为 `"real"`：

```javascript
var FREEMEMORY_CONFIG = {
  AI_MODE: "real",
  PROXY_URL: "http://localhost:3001"
};
```

### 步骤 4：刷新页面

刷新浏览器，保存灵感后即可体验真实 AI 分析。

---

## API Key 安全注意事项

- **API Key 只放在代理服务端**（`server/config.json` 或环境变量）
- **不要把 Key 写在前端代码中**（`config.js`、`app.js`、`index.html` 等）
- `server/config.json` 和 `.env` 已被 `.gitignore` 排除
- `server/config.example.json` 和 `config.example.js` 是示例模板，不含真实密钥
- 如果只是体验 Demo，使用 Mock 模式即可，无需配置任何 Key

---

## 项目文件说明

```
Claude Code开发/
  index.html              # Web App 主页面
  styles.css              # 所有样式
  app.js                  # UI 交互逻辑
  inspiration-store.js    # 数据模型 + localStorage 存储
  ai-analysis-service.js  # AI 分析服务（mock/real）
  config.js               # 前端配置（mock/real 切换）
  config.example.js       # 前端配置示例
  README.md               # 本文件
  .gitignore              # Git 忽略规则
  server/
    proxy.js              # 本地 AI 代理服务器
    config.example.json   # 代理配置示例
```

---

## 常见问题排查

**Q: 页面打开后无法保存灵感？**
A: 检查浏览器是否支持 localStorage。如果使用 `file://` 协议打开，尝试用本地服务器方式。

**Q: Real 模式下保存灵感后显示"失败"？**
A: 确认代理已启动（`node server/proxy.js`），且 `config.json` 或环境变量中已配置有效的 API Key。

**Q: 复制按钮点击后没有提示？**
A: 确保使用本地服务器方式打开（`http://localhost`），部分浏览器限制 `file://` 下的剪贴板操作。

**Q: 筛选 chip 超出屏幕无法点击？**
A: 在筛选行上按住鼠标左键左右拖动，或在手机上手指滑动即可。

**Q: 如何清空所有测试数据？**
A: 浏览器控制台执行 `__FM.clearAll()`

# FreeMemory

FreeMemory is a mobile-first AI inspiration recording app prototype.

It is designed as a personal inspiration library where users can quickly capture an idea, store it locally, let AI organize it, and later review or copy the generated analysis.

<img width="415" height="797" alt="image" src="https://github.com/user-attachments/assets/ae614987-e01a-4c10-941f-8452d716dd73" />

<img width="424" height="777" alt="image" src="https://github.com/user-attachments/assets/47fc7123-8d9b-4d6c-a770-5750f22d8d3d" />




## Product Vision

FreeMemory is not a traditional note-taking app. It is intended to be:

- A lightweight inspiration inbox
- An AI assistant for organizing raw ideas
- A personal project incubation space

The core idea is:

```text
Minimal input -> structured output
```

Users only need to record one sentence. FreeMemory helps save, classify, analyze, and turn that sentence into a more useful idea document.

## Current Status

This repository currently contains a Windows-developed mobile Web App prototype.

The current version is focused on validating the product flow before building a native iOS app.

Core flow:

```text
Record an inspiration
-> Save locally
-> Generate AI analysis
-> Browse and search
-> Copy the result
```

## Features

- Mobile-first Web UI
- Text inspiration recording
- Simulated Siri-style recording flow
- Local inspiration storage with `localStorage`
- Mock AI analysis by default
- Optional real AI analysis through a local proxy
- Inspiration library
- Favorites
- Calendar-based browsing
- Search
- Category and status filters
- Inspiration detail page
- Copy original idea, summary, analysis, or full Markdown
- Privacy explanation page

## Project Structure

```text
FreeMemory/
├─ AGENTS.md
├─ CLAUDE.md
├─ APP设计思路.md
├─ Claude Code开发方案.md
├─ 开发日志.md
├─ README.md
└─ Claude Code开发/
   ├─ index.html
   ├─ styles.css
   ├─ app.js
   ├─ inspiration-store.js
   ├─ ai-analysis-service.js
   ├─ config.js
   ├─ config.example.js
   ├─ README.md
   └─ server/
      ├─ proxy.js
      └─ config.example.json
```

## How To Run

Open a terminal in the project root:

```powershell
cd "F:\Hackathon\FreeMemory\Claude Code开发"
python -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

You can also open the page from another device on the same local network if your firewall allows it.

## AI Modes

FreeMemory currently supports two AI modes.

### Mock Mode

Mock mode is enabled by default.

It uses local rule-based analysis and does not send inspiration content to any external AI service.

### Real Mode

Real mode uses a local proxy server.

The frontend never stores or exposes the API key. The API key should only be configured in the local proxy server or environment variables.

Example proxy config file:

```text
Claude Code开发/server/config.example.json
```

Do not commit real API keys.

## Privacy Notes

In the current prototype:

- Inspiration data is stored in the browser's `localStorage`
- Mock mode does not send data to external services
- Real mode sends requests only through the local proxy if configured
- API keys should not be written into frontend files

## Development Notes

This project is being developed step by step with Claude Code.

The main development principle is:

```text
Small steps, clear validation, stable iteration.
```

Before continuing development, read:

- `AGENTS.md`
- `CLAUDE.md`
- `开发日志.md`
- `APP设计思路.md`
- `Claude Code开发方案.md`
- `Claude Code开发/Claude Code开发日志.md`

## Future Direction

Possible next steps:

- Continue polishing the mobile UI
- Improve search and browsing experience
- Add PWA support
- Test real AI analysis with a configured API key
- After moving to macOS, consider building a native iOS version with SwiftUI and App Intents

## License

No license has been selected yet.

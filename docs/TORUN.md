# Run MetalliSense and Kural on Windows

Use Node 22.12 or newer, npm, and Python 3.11. For browser microphone input, allow microphone access and install ffmpeg on the Agent PATH. Start from the repository root.

## One-time setup

Run from the repository root, preserving any existing environment/configuration:

```powershell
Push-Location .\MetalliSense_Backend_Simple
npm.cmd ci
Pop-Location

Push-Location .\MetalliSense_AI_R\MetalliSense_AI
py -3.11 -m venv venv
.\venv\Scripts\python.exe -m pip install -r .\requirements.txt
Pop-Location

Push-Location .\MetalliSense_Agent_R\MetalliSense_Agent
py -3.11 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r .\requirements-dev.txt
if (!(Test-Path -LiteralPath .env)) { Copy-Item .env.example .env }
Pop-Location

Push-Location .\MetalliSense_Frontend_R\MetalliSense_Frontend
npm.cmd ci
Pop-Location
```

## Optional Agent features

Use the following settings for live cloud speech and role-controlled actions. For offline speech set `GNANI_MOCK=true` and leave provider keys empty. Restart the Agent after configuration changes. Run one Agent per shared speech key.

| Setting | Set locally |
|---|---|
| `GNANI_API_KEY`, `GROQ_API_KEY` | Your own provider keys, never copied into frontend settings |
| `STT_PROVIDER`, `TTS_PROVIDER` | `gnani` |
| `GNANI_MOCK` | `false` for real provider speech |
| `GNANI_STT_MODEL` | `prisma-v3.0` |
| `GNANI_STT_LANGUAGE`, `GNANI_STT_FORMAT` | `ta-IN,en-IN`, `codemix` |
| `GNANI_TTS_MODEL`, `GNANI_TTS_VOICE`, `GNANI_TTS_LANGUAGE` | `timbre-v3.0`, `Kalpana`, `ta-IN` |
| `COPILOT_PROVIDER`, `GROQ_MODEL` | `groq`, `openai/gpt-oss-120b` |
| `WAKE_WORD_ENABLED` | `true` to offer experimental hands-free activation |
| `VOICE_ACTIONS_ENABLED`, `VOICE_AUDIT_ENABLED` | `true` for registered voice actions; audit is required |
| `VOICE_AUDIO_LOG_ENABLED` | `false` recommended; optional consented local recording only |
| `VOICE_AUDIO_RETENTION_DAYS` | `7` for optional audio retention; audit retention is separate |
| `VOICE_USERS` | Local JSON array of salted passcode hashes for authorized users |
| `TTS_AUDIO_TAGS` | `true` for expressive synthesis tags |
| `STT_CONTEXT_ENABLED`, `STT_AUTO_LANGUAGE`, `GNANI_TTS_STREAM`, `LIVE_WORDS_ENABLED` | `false` |

Generate each voice identity from the Agent directory. The tool prompts privately for the passcode.

```powershell
.\.venv\Scripts\python.exe tools/voice_passcode_hash.py --id shift-supervisor --name "Shift Supervisor" --role Supervisor
```

Combine the generated entries in the Agent's local `VOICE_USERS` array. Assign each operator the role required for their work. See [voice action levels](../MetalliSense_Agent_R/MetalliSense_Agent/DOCS/ACTION_LEVELS.md).

## Frontend settings

Use public feature switches in the frontend's local configuration. Keep identity data and provider keys on the Agent. Restart Vite after changing settings.

```dotenv
VITE_API_BASE_URL=http://localhost:3000/api/v2
VITE_COPILOT_BASE_URL=http://localhost:8001
VITE_SHOW_VOICE_PANEL=true
VITE_WAKE_WORD=true
VITE_VOICE_EVERYWHERE=true
VITE_VOICE_PAGE_ANSWERS=true
VITE_VOICE_DATA_READS=true
VITE_MORNING_BRIEFING=true
VITE_VOICE_DASHBOARD_BRIEFING=true
VITE_SHIFT_SUMMARY=true
VITE_VOICE_ACTIONS=true
VITE_VOICE_AUDIT=true
VITE_VOICE_AUDIO_LOG=false
VITE_VOICE_TOUR=true
VITE_VOICE_TOUR_APPROVED_TAMIL=true
VITE_STT_AUTO_LANGUAGE=false
VITE_TTS_STREAM=false
VITE_LIVE_WORDS=false
VITE_LIVE_WORDS_MOCK=false
```

## Start the services

Open four terminals at the repository root.

**Terminal 1**

```powershell
Set-Location .\MetalliSense_Backend_Simple
npm.cmd start
```

Wait for `OPC UA Server ready` and the backend listening message. Check `http://localhost:3000/api/v2/grades` returns JSON. The backend uses its supplied CSV stores; it does not need the Agent's keys.

**Terminal 2**

```powershell
Set-Location .\MetalliSense_AI_R\MetalliSense_AI
.\venv\Scripts\python.exe .\app\main.py
```

Wait for loaded-model messages. Check `http://localhost:8000/health` for `status: healthy`. A degraded model load must be investigated in this terminal before testing downstream analysis.

**Terminal 3**

```powershell
Set-Location .\MetalliSense_Agent_R\MetalliSense_Agent
.\.venv\Scripts\python.exe .\app\main.py
```

Check Agent initialization and `http://localhost:8001/health`. The health route reports model and strategy-engine readiness. Check the Agent terminal for voice-service import errors before using Kural.

**Terminal 4**

```powershell
Set-Location .\MetalliSense_Frontend_R\MetalliSense_Frontend
npm.cmd run dev
```

Open `http://localhost:5173` or the exact URL Vite prints. If the expected port is occupied, identify the old listener rather than unknowingly testing a different instance.

## Verify locally

In the frontend directory run `npm.cmd test` and `npm.cmd run build`. The backend has a start script. With the backend running, request `http://localhost:3000/api/v2/grades` and check for a successful JSON response.

From the Agent directory:

```powershell
$env:GNANI_MOCK = 'true'
$env:GNANI_API_KEY = ''
$env:GROQ_API_KEY = ''
.\.venv\Scripts\python.exe -m pytest
```

If live speech returns HTTP 429, check whether another process is using the same key. For HTTP 401 or 403, check the server-side credential and account access. For browser audio conversion errors, verify that the Agent process can run `ffmpeg -version`.

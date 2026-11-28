# MetalliSense + Kural

MetalliSense helps foundry operators plan a heat, check incoming materials, interpret spectrometer readings and review a pre-melt decision. Kural adds voice navigation, spoken explanations and role-controlled actions to the operator interface.

## Operator workflows

- Track lots, purchase requests, charge composition and the status of each heat.
- Review chemistry, residual limits, anomaly estimates, energy and cost before accepting a strategy.
- Inspect the reasons behind a GO, WARN or HOLD result. Kural can read the result aloud and answer questions about the active page.
- Use push-to-talk with supported English, Tamil and Hindi workflows. The Tamil onboarding tour plays packaged audio.

## Architecture

| Service | Local port | Responsibility |
|---|---:|---|
| React / Vite frontend | 5173 | Operator workspace, voice controls and optional in-browser fixture stores |
| Node backend | 3000 | Plant workflow API, inventory, pre-melt rules and OPC UA simulator |
| Python AI service | 8000 | Alloy predictions and anomaly models |
| Python Agent | 8001 | Strategy recommendations, explanation chat, speech and voice-action policy |

The Python services load the supplied models and data. Semantic search supports an optional vector database and a local fallback.

## Quick start

For the browser workspace with synthetic plant data, run these commands from the repository root using Node 22.12 or newer:

```powershell
Set-Location .\MetalliSense_Frontend_R\MetalliSense_Frontend
npm.cmd ci
npm.cmd run dev:mock
```

Open the local URL printed by Vite. For the four-service application, follow the [Windows run guide](docs/TORUN.md).

## Configuration

The optional cloud speech provider runs through the Agent. Select it with `STT_PROVIDER=gnani` and `TTS_PROVIDER=gnani`. Set `GNANI_MOCK=true` for offline speech tests. For live speech, configure `GNANI_API_KEY` privately on the Agent and set `GNANI_MOCK=false`. Explanation chat uses separate server-side configuration. Values prefixed with `VITE_` are visible to the browser.

## Safety and limitations

Kural distinguishes read-only questions, commands requiring confirmation and approvals requiring an authorized role. A normal furnace start is refused on HOLD. The separately registered override requires a Unit Controller and its own confirmation. The [voice action levels](MetalliSense_Agent_R/MetalliSense_Agent/DOCS/ACTION_LEVELS.md) list the policy by operation.

The supplied plant stores and OPC UA simulator support local evaluation. Model predictions assist the operator. Connecting live equipment requires site-specific authentication, interlocks and validation. Speech recognition depends on language, microphone quality and provider availability. Optional hands-free capture requires microphone permission and explicit activation.

## Tests

Run `npm test` and `npm run build` from the frontend directory. From the Agent directory, use its Python environment to run `python -m pytest` with mock speech and empty provider keys. The run guide includes verification commands and backend health checks.

## Licence

This checkout has no project-level licence file. Bundled fonts carry their own licence notices.

Team: Manish Raghul S J, Nethra Venkat.

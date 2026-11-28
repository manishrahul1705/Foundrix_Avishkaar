# Product cleanup

MetalliSense now has a product overview, a [Windows run guide](docs/TORUN.md) and a [voice action policy](MetalliSense_Agent_R/MetalliSense_Agent/DOCS/ACTION_LEVELS.md). The interface explains when microphone audio is sent to the cloud speech service. Example configurations leave credential fields empty.

## Removed material

| Group | Files removed |
|---|---:|
| Agent diagnostics, benchmarks and their data | 95 |
| Historical and superseded documentation | 80 |
| Generated screenshots and evidence | 60 |
| Tests and fixtures specific to retired tools | 33 |
| Root diagnostic scripts and samples | 8 |
| Historical frontend runners | 7 |
| Deployment and validation snapshots | 6 |
| **Total** | **289** |

Runtime import and path checks preceded tool removal. Regression tests cover wake-word matching, the exact outbound wake request and 8 kHz audio uploads directly. Browser tests write screenshots under ignored test output directories.

## Retained components

The application services, models, runtime CSV stores, 22 packaged Tamil tour clips, passcode-hash setup tool and application behavior tests remain. Three speech test entry points have neutral filenames. Provider module imports, selection values, environment variables, host checks, response metadata and credential-redaction patterns retain their exact spelling for compatibility. Setup examples use the same literals as the Agent.

## Verification

- Frontend tests passed all 2,666 cases across 51 files.
- Frontend production build succeeded. Vite reported a chunk-size warning.
- Agent tests ran with mock speech and no live provider keys. All 317 passed.
- The Node backend started and returned HTTP 200 with JSON from `GET /api/v2/grades`.

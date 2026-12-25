# Game server wrapper

How to run a game server on Amazon GameLift **without integrating the GameLift server SDK**, using the [Amazon GameLift Servers game server wrapper](https://github.com/amazon-gamelift/amazon-gamelift-servers-game-server-wrapper). The example game server is called `fakegame`, on Linux and Windows.

For deploying the stacks, fleet and matchmaking around it, see [deployment.md](../deployment.md).

## What the wrapper does

The wrapper is the process GameLift starts on the fleet. It makes the server SDK calls on the game's behalf, then starts the real game server as a child process when a game session begins:

1. GameLift copies the build to the instance (`/local/game` on Linux, `C:\game` on Windows) and runs the install script.
2. GameLift starts the wrapper using the fleet's runtime configuration (`LaunchPath` + `Parameters`, for example `--port 37016`).
3. The wrapper calls `InitSDK` and `ProcessReady`, and waits.
4. When FlexMatch places a match, GameLift calls `OnStartGameSession`. The wrapper starts the game server with the arguments from `config.yaml` (for example `-port 37016`), then calls `ActivateGameSession`.
5. When the game server exits, the wrapper calls `ProcessEnding` and uploads the game server's logs. GameLift then starts a fresh wrapper process.

The wrapper only uses `InitSDK`, `ProcessReady`, `ProcessEnding`, `ActivateGameSession` and `Destroy`. If you need custom callbacks or player session validation, integrate the server SDK into the game instead. The wrapper is for prototyping and early testing.

## The fakegame example

```
game-server/
├── wrapper               Linux wrapper (GameServerWrapper v1.3.0)        not included
├── wrapper.exe           Windows wrapper                                 not included
├── config.yaml           Wrapper config for Linux
├── config.windows.yaml   Wrapper config for Windows
├── install.sh            Linux install script (restores the execute bit)
└── gameserver/
    ├── fakegame          Linux game server                               not included
    └── fakegame.exe      Windows game server                             not included
```

The binaries aren't in this repo. 
Build the wrapper from the AWS source repository, [amazon-gamelift/amazon-gamelift-servers-game-server-wrapper](https://github.com/amazon-gamelift/amazon-gamelift-servers-game-server-wrapper) (build steps in [Updating the wrapper](#updating-the-wrapper)), and copy it in as `wrapper` / `wrapper.exe`, then put your own game server in `gameserver/`. Any server that listens on the port passed as `-port` works; rename `fakegame` in the configs and `install.sh` if yours has another name.
The fakegame is a simple console application, which simulates a game-server. Either create a console application or use a sample unreal or unity game server.

The wrapper's upstream name is `amazon-gamelift-servers-game-server-wrapper`; here it's renamed to `wrapper`. The name only matters in the fleet's `LaunchPath`.

A GameLift build is for **one operating system**, so package Linux and Windows as **separate builds**, each holding only its own files (see below).

## config.yaml

```yaml
log-config:
  wrapper-log-level: debug # debug, info, warn or error
  game-server-logs-dir: ./game-server-logs # uploaded when the game session ends
ports:
  gamePort: 7777 # only used when the wrapper isn't started with --port
game-server-details:
  executable-file-path: ./gameserver/fakegame
  game-server-args:
    - arg: '-port'
      val: '{{.GamePort}}'
      pos: 0
```

| Field                                      | Meaning                                                                                                                                                          |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `log-config.wrapper-log-level`             | The wrapper's own log level.                                                                                                                                     |
| `log-config.game-server-logs-dir`          | Folder the game server writes logs to. GameLift uploads it when the session ends; fetch it with `aws gamelift get-game-session-log-url --game-session-id <id>`.  |
| `ports.gamePort`                           | Default game port. **`--port` on the command line overrides it**, which is how the fleet sets the port, so `7777` only applies when you run the wrapper by hand. |
| `game-server-details.executable-file-path` | The game server to start.                                                                                                                                        |
| `game-server-details.game-server-args`     | Arguments passed to the game server, in `pos` order. Each one is `arg` followed by `val`, so the example starts `fakegame -port 37016`.                          |

**Relative paths resolve against the wrapper's working directory, not its folder.** The wrapper doesn't change directory at startup, so `executable-file-path` and `game-server-logs-dir` resolve against the directory it was started from. When you run the wrapper by hand, `cd` to the build folder first. On a fleet, use absolute paths if you can't confirm the working directory: `/local/game/gameserver/fakegame` on Linux, `C:/game/gameserver/fakegame.exe` on Windows. The default `config.yaml` is the exception: the wrapper looks for it next to its own executable. A path passed with `--config` resolves against the working directory.

**Values you can use in `val`** (Go template syntax): `{{.GamePort}}`, `{{.IpAddress}}`, `{{.DNSName}}`, `{{.FleetId}}`, `{{.GameSessionId}}`, `{{.GameSessionName}}`, `{{.GameSessionData}}`, `{{.GameProperties}}` (JSON string), `{{.MatchmakerData}}`, `{{.MaximumPlayerSessionCount}}` and `{{.LogDirectory}}`. For example, to also pass the matchmaker's team assignments:

```yaml
game-server-args:
  - arg: '-port'
    val: '{{.GamePort}}'
    pos: 0
  - arg: '-matchmakerData'
    val: '{{.MatchmakerData}}'
    pos: 1
```

## Linux

### Install script

GameLift runs `install.sh` from the build root once per instance. Zips made on Windows don't keep the Linux execute bit, so the script restores it on **both** binaries; without the second line the wrapper can't start the game server:

```bash
#!/bin/bash
sudo chmod +x /local/game/wrapper
sudo chmod +x /local/game/gameserver/fakegame
```

### Package the Linux build

Run from `examples/game-backend/gamelift-flexmatch` in Git Bash. This stages only the Linux files and zips them with Windows' `tar.exe`:

```bash
STAGE=$(mktemp -d)
mkdir -p "$STAGE/gameserver"
cp game-server/wrapper game-server/config.yaml game-server/install.sh "$STAGE/"
cp game-server/gameserver/fakegame "$STAGE/gameserver/"
/c/Windows/System32/tar.exe -a -cf game-server/fakegame-linux.zip -C "$STAGE" wrapper config.yaml install.sh gameserver
rm -rf "$STAGE"
```

- Call `tar.exe` by its full path. Git's own `tar` is first on the PATH and silently writes a plain tar archive instead of a zip.
- Don't use PowerShell 5.1's `Compress-Archive`: it writes zip paths with backslashes, which Linux extracts as a file literally named `gameserver\fakegame`.

### Create the build and fleet

Upload the zip and create the build as in [deployment.md](../deployment.md) steps 3–4, with:

- `--operating-system AMAZON_LINUX_2023`
- `--server-sdk-version "5.6.0"`: the server SDK built into this wrapper (`./wrapper version` prints the wrapper version; v1.3.0 uses Go server SDK v5.6.0)

The fleet (`../cloudformation/gamelift-matchmaking.json`) starts the wrapper like this:

```json
"ServerProcesses": [
  { "LaunchPath": "/local/game/wrapper", "Parameters": "--port 37016", "ConcurrentExecutions": 1 }
]
```

and opens UDP 37016 to players. The port in `Parameters` and in the inbound permission must match. To run several game sessions per instance, add one server process per port (`--port 37017`, ...) and open the whole range.

## Windows

### Config

`game-server/config.windows.yaml` is the same as the Linux config except for the `.exe`:

```yaml
log-config:
  wrapper-log-level: debug
  game-server-logs-dir: ./game-server-logs
ports:
  gamePort: 7777
game-server-details:
  executable-file-path: ./gameserver/fakegame.exe
  game-server-args:
    - arg: '-port'
      val: '{{.GamePort}}'
      pos: 0
```

Use forward slashes in paths: Go accepts them on Windows, and in YAML a backslash inside `"double quotes"` starts an escape sequence.

The packaging step below copies it into the Windows build **as `config.yaml`**, which the wrapper reads by default. Alternatively, ship it under its own name and add `--config C:\game\config.windows.yaml` to the fleet's `Parameters`.

### Install script

Not needed: Windows has no execute bit. (If a Windows build needs setup, GameLift runs `install.bat` from the build root instead of `install.sh`.)

### Package the Windows build

```bash
STAGE=$(mktemp -d)
mkdir -p "$STAGE/gameserver"
cp game-server/wrapper.exe "$STAGE/"
cp game-server/config.windows.yaml "$STAGE/config.yaml"
cp game-server/gameserver/fakegame.exe "$STAGE/gameserver/"
/c/Windows/System32/tar.exe -a -cf game-server/fakegame-windows.zip -C "$STAGE" wrapper.exe config.yaml gameserver
rm -rf "$STAGE"
```

### Create the build and fleet

Upload it and create the build as in [deployment.md](../deployment.md) steps 3–4, with the Windows zip and:

- `--operating-system WINDOWS_2016` (the operating system the wrapper's documentation uses; check `aws gamelift create-build help` for newer Windows versions)
- `--server-sdk-version "5.6.0"`

The fleet's runtime configuration uses the Windows install path:

```json
"ServerProcesses": [
  { "LaunchPath": "C:\\game\\wrapper.exe", "Parameters": "--port 37016", "ConcurrentExecutions": 1 }
]
```

`../cloudformation/gamelift-matchmaking.json` currently hard-codes the Linux `LaunchPath`, so a Windows fleet needs that changed (or turned into a parameter). Windows instances also cost more and take longer to activate than Linux ones.

To run the full flow on your own machine, register it as an **Anywhere fleet** compute: add an `anywhere:` section to the config (provider, profile, location ARN, fleet ARN, IP address) and start the wrapper with `--port`. See the wrapper's README for the fields and the IAM permissions it needs.

## Logs and troubleshooting

| Where                             | How                                                                                                                                                                                                       |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fleet activation, process crashes | `aws gamelift describe-fleet-events --fleet-id <id> --region eu-west-1 --profile supabase_admin`. Look for `SERVER_PROCESS_*` events, for example `SERVER_PROCESS_INVALID_PATH` for a wrong `LaunchPath`. |
| Game server logs for a session    | `aws gamelift get-game-session-log-url --game-session-id <id> --region eu-west-1 --profile supabase_admin`, then download the zip from the URL.                                                           |
| Wrapper flags                     | `wrapper.exe --help`: `--port`, `--config`, `--wrapper-log-level`, and the Anywhere flags `--fleet-arn`, `--location-arn`, `--auth-token`.                                                                |

Common problems:

- **The fleet activates, but game sessions fail to start (Linux):** the game server isn't executable. Check that `install.sh` runs `chmod +x` on `gameserver/fakegame` as well as `wrapper`.
- **`SERVER_PROCESS_INVALID_PATH`:** `LaunchPath` doesn't match the build. Linux is `/local/game/wrapper`; Windows is `C:\game\wrapper.exe`.
- **Players can't connect:** the port in the runtime configuration's `--port` and the fleet's UDP inbound permission must be the same, and the IP range must be `0.0.0.0/0` (not `/32`).
- **Odd files on Linux like `gameserver\fakegame`:** the zip was made with `Compress-Archive`. Repackage with `tar.exe`.

## Updating the wrapper

Build it from source and replace `wrapper` / `wrapper.exe`. Building needs Go 1.26 or later, plus Make on Linux or macOS:

```bash
git clone https://github.com/amazon-gamelift/amazon-gamelift-servers-game-server-wrapper.git
cd amazon-gamelift-servers-game-server-wrapper
GOOS=linux GOARCH=amd64 make build          # Linux/macOS → out/linux/amd64/gamelift-servers-managed-ec2/
powershell -file ./build.ps1 -GoOS linux -GoArch amd64   # Windows equivalents
powershell -file ./build.ps1                              # windows/amd64
```

Copy `amazon-gamelift-servers-game-server-wrapper` (or `.exe`) from `out/<os>/<arch>/gamelift-servers-managed-ec2/` into `game-server/` as `wrapper` (or `wrapper.exe`). Then check `./wrapper version` and update `--server-sdk-version` to match the server SDK it was built with. Match the architecture to the instance type: `amd64` for `c6a.large`, `arm64` for Graviton types like `c6g.large`.

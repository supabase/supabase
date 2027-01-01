#!/bin/bash
# GameLift runs this once per instance after copying the build to /local/game.
# Zips made on Windows don't keep the Linux execute bit, so restore it on both binaries.
sudo chmod +x /local/game/wrapper
sudo chmod +x /local/game/gameserver/fakegame

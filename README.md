# wishbone-run

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/kacky000/wishbone-run/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/kacky000/wishbone-run/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Wishbone Run** is a Thanksgiving turkey escape game for the desktop browser. You are the turkey; Farmer Hollis
and his roasting pan are right behind you. Run from the farmyard through the red barn and across the farmhouse
kitchen to the garden gate.

- Run, jump and flap a second time in the air, and feather-dash on stamina.
- Hide in haystacks, barrels, stalls and cupboards: the farmer searches the spot, and gives up if you hold still.
- Click to throw a corn cob: he stops to pick it up. Mud and gravy put him on his back.
- Dodge rakes, a pitchfork, falling hay bales, ovens that blast their doors open, carving knives sweeping the
  counters and steam vents. Three lives, score, distance, corn, and a best score kept in the browser.
- Plain canvas and ES modules, no library; all sound is synthesised with Web Audio.

![cover](screenshots/1-cover-kitchen-run.jpg)

## Run it

```sh
npx serve game   # or any static server, then open index.html
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # the hand-in
```

Controls: arrows or A/D run, Up/W/Space jump, Shift dash, Down/S hide, click throw a cob, P pause, M mute.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>

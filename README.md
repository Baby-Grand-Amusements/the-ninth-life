# The Ninth Life

**[Play in your browser](https://baby-grand-amusements.github.io/the-ninth-life/)** · [Download for offline play](https://github.com/dills122/the-ninth-life/releases/latest/download/the-ninth-life.html) · [Pages deployments](https://github.com/dills122/the-ninth-life/actions/workflows/pages.yml)

Shwimp has a business plan. Catherine has an alibi. Serena has a rocket-powered handcar.

A single-player browser caper through four nights in Port Marzipan. Play the heists in order to follow the trail, or pick any job from the title screen. Each one takes a few minutes.

[![Shwimp, Catherine and Serena on the rooftops of Port Marzipan](docs/title.jpg)](https://baby-grand-amusements.github.io/the-ninth-life/)

| Heist | The job |
| --- | --- |
| I · Grand Marigold Hotel | Bluff a bellhop, steal a diamond creamer and escape on a dessert trolley. |
| II · Aquarium | Outwit an octopus with a magician’s license. Rescue eight rubber ducks. |
| III · Midnight Express | Run across the roofs, start a pie fight and chase a briefcase with legs. |
| IV · Royal Opera | Save the scenery, run the special effects and steal three diamonds in front of a full house. |

## Play offline

Download [the-ninth-life.html](https://github.com/dills122/the-ninth-life/releases/latest/download/the-ninth-life.html) and open it in your browser. All the scripts, illustrations and music are embedded, so you can open it offline without a local server. On a phone, turn the screen sideways.

## Controls

- Tap or click a star to walk to it and interact. A gold star marks a main action. Tap empty floor to move. Select a cat by tapping her portrait.
- Use WASD or the arrow keys to walk, 1–3 to switch cats, and Space near a star to interact.
- Press Escape or tap pause for the current controls and separate music and effects sliders. Turn on **More time for action scenes** for slower hazards and more time to react. The game pauses if the window loses focus.

<details>
<summary>Heist guide · controls, hints and spoilers</summary>

### The Grand Marigold Hotel

Read the plans on the desk and use the telescope to leave. Visit the workbench first for a wind-up mouse.

1. Hold the screen or Space to look innocent until the bellhop looks away. Use the bell or tap the mouse button (M) for a distraction. Take the key to the lift or stairs.
2. Send Catherine to the stool and Shwimp up the railing. Cut the lights with Serena and tap or press Space to pounce in the green zone.
3. Tap a lane or use Up and Down to steer the trolley. Three bumps restart just the chase.

### A Fish Called Evidence

Choose **Aquarium** on the title screen, tap **Aquarium** at the hideout window, or continue from the hotel newspaper.

1. Switch between the cats and turn the valves that match their portraits. Press Space or tap Jump when the red ripples appear. Check the life jackets for protection.
2. Watch the blue capsule, then pick the right shell twice. Tap a shell or use 1–3. Each miss slows the shuffle.
3. Collect eight rubber ducks. Tap the water, drag, or hold Left and Right to steer. The gold ring shows where a duck will land. Honk with Space or the horn button to clear hazards. Three leaks trigger repairs, and you keep the ducks.

### The Midnight Express

Choose **Midnight Express** on the title screen, tap the train ticket in the hideout or continue from the aquarium newspaper.

1. Shwimp runs across eight carriage roofs. When the cue turns green, jump gaps and vents with Space or Up, or duck under low signs with Down. You can also tap Jump or Duck. Clear the obstacles marked with a fish for bonus points.
2. Catherine has eight goose guards to pie. Tap a table or press 1, 2 or 3 from left to right before the gold bar runs out. Spare Otto and the cats.
3. Serena drives the handcar. Switch tracks with Left and Right, press 1–3 or tap a lane. Grab six lightning bolts to catch the case. The striped barriers cost a hit.

Three mishaps in a section trigger a checkpoint. You keep the obstacles cleared, guards pied and boosts collected. A clean streak adds to your score across all three sections.

### The Royal Opera

Pick **Royal Opera** on the title screen or at the hideout window, or use the train’s closing newspaper to go straight to the show.

1. **Catherine** steers the laundry cart with Left and Right or A and D. You can also tap or drag anywhere. Put the basket under each gold ring and dodge the red crosses. Save eight props.
2. **Serena** runs five scenes. Read the cards from left to right and tap the corresponding buttons or press 1 for Moon, 2 for Rain or 3 for Fire. The timer resets for each row. A wrong cue triggers the effect onstage. Keep going from the highlighted card. Play each of the last three scenes without a mistake to earn a golden fish per scene.
3. **Shwimp** swings over the swans. Wait until the line turns green above the blue diamond, then tap anywhere or press Space. The winch pulls you back up automatically. Recover all three jewels.

After three mishaps in an act, take a short intermission. The retry keeps your completed props, scenes and gems, and gives you more time. The headline changes with your performance.

</details>

## Scoring and saves

The hotel has three hidden golden fish across the hideout, lobby and ballroom. The aquarium has three in the jellyfish gallery. The train has three on the roof. The opera awards up to three for perfect scenes. Each chapter has its own best score. Look for a star and your best score beside each completed job on the title screen. The Gazette at the end of a heist shows that heist’s scoreboard for today, this week and all time. Your best scores, timing and volume settings stay in local browser storage when available. Reloading starts a new session.

## Scoreboards

Every finished heist can go on a public scoreboard.

- **A name is optional.** Choose **Skip** and your score stays on your device.
- **Everyone can see your name and scores**, so don't use your full name. **Change name** beside your result also lets you remove all your scores.
- **One name works in every game** on this site that shares these scoreboards.
- **The game plays the same without a connection.** A heist that started online and couldn't be posted is sent the next time you open the game, if that is within a day.

The game contacts `scores.shwimp.dev` when it shows a scoreboard, starts a heist or posts a score. If you choose a name, the service stores that name, your best scores, and your heists from the last 7 days. It also keeps a scrambled fingerprint of your network and browser type for 30 days, to limit spam and to recognize you if you clear your browser. It never stores your network address.

## Build from source

Use Node.js 22 and npm. The project includes Phaser, Scorecade and all game assets. No API keys are required, and only the public scoreboards need a connection.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run check
```

Open `dist/index.html` in your browser. Use `npm run build` to rebuild after edits. The check script compiles the embedded scripts, compares the packaged media with the source files and verifies the bundled licenses and rights notice.

## Project guide

- [src/index.html](src/index.html) contains the page template and the menu styles.
- [src/game.js](src/game.js) runs the Phaser scene, hideout, hotel, controls, animation and sound effects.
- [aquarium.js](src/aquarium.js), [express.js](src/express.js) and [opera.js](src/opera.js) contain the other three heists.
- [build.cjs](build.cjs) embeds the chapters, Phaser, Scorecade, [artwork](art/) and [theme music](audio/) in a single HTML file.

[GitHub Actions](.github/workflows/pages.yml) checks pull requests to `main`. Pushes to `main` and manual runs on that branch deploy the contents of `dist/` to GitHub Pages.

## License and credits

The [MIT license](LICENSE) covers the original game code, sound effect code and build tools. Artwork, character designs, screenshots, music, story and dialogue are excluded. See the [rights notice](NOTICE.md) for details.

[Phaser 3.90.0](https://phaser.io/) ships under its [own MIT license](vendor/Phaser-LICENSE.md), and so does [Scorecade 0.1.0-beta.6](https://github.com/dills122/scorecade), which draws the [scoreboards](vendor/Scorecade-LICENSE.md). The offline game includes all three licenses and the rights notice.

The illustrations were made with OpenAI image generation and the instrumental theme with OpenAI Sound. The game uses the Web Audio API for sound effects.

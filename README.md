<p align="center"><img src="logo.png" alt="Cuatro Chispas" width="456"></p>

<p align="center"><strong>Four original arcade games with an 80s soul.</strong><br>No ads, no accounts, no connection needed.</p>

<p align="center"><img src="screenshot.png" alt="Screens from Hornada, Alto Ahí, Bombero and Apagón"></p>

*Cuatro Chispas* means "Four Sparks". The games themselves are in Spanish.

## The games

| Game | In one sentence | Controls |
|---|---|---|
| **Hornada** ("Oven Batch") | Complete rows so the kiln never fills up. | Move, rotate, lower, drop (SOLTAR) and stoke (AVIVAR) |
| **Alto Ahí** ("Halt!") | Defend your houses from the convoy with a tank. | Left, right and fire (FUEGO) |
| **Bombero** ("Firefighter") | Put out every ember without being touched. | Left, right and water (AGUA) |
| **Apagón** ("Blackout") | Light every street lamp before the shadows catch you. | Four arrows |

**Tips**
- **Hornada:** clearing rows with consecutive pieces builds a streak that multiplies your points.
- **Alto Ahí:** hold FUEGO and release for a wide shot that goes through up to four vehicles.
- **Bombero:** let go of the button to refill the water tank.
- **Apagón:** save the blue lamps for when the shadows line up.

## Install on Android

1. Open the game's address in Chrome.
2. In the ⋮ menu, choose **Install app** or **Add to Home screen**.
3. Open it once while online. After that, it works offline.

## Publish your own copy with GitHub Pages

1. Upload all the files to the root of a repository.
2. Go to **Settings → Pages** and select the `main` branch and the `/ (root)` folder.
3. After a few minutes it will be live at `https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/`.

When you publish changes, also increase the `CACHE` version in `sw.js` so the offline copy is refreshed.

## High scores and privacy

The app shows the three best runs for each game, with your initials. Everything stays on the device: no data is sent anywhere. Clearing the browser data deletes the high scores.

## Files

| File | Contents |
|---|---|
| `index.html` | Title screen, menu, high scores, sound and Hornada |
| `alto.js` | Alto Ahí |
| `bombero.js` | Bombero |
| `apagon.js` | Apagón |
| `sw.js` | Offline support |
| `manifest.webmanifest` | Installation details |
| `icon-*.png` | App icons |
| `logo.png`, `screenshot.png` | Images used in this README |

Built with plain HTML, CSS and JavaScript: no libraries, no build step. On a computer, play with the arrow keys and the space bar. `P` pauses, and `F` stokes the kiln in Hornada.

## Credits

All names, graphics, levels and music were created for this project, inspired by the atmosphere of 80s arcades.

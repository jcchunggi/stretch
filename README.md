# Stretch stacking routine

A phone-friendly stretching app. It has quick routines, goal blueprints with stages and check tests, guided flexibility tests that find your limiting part, a streak, and a follow-along player with a moving figure and voice cues. Progress is kept on the device only.

## Run it

`node serve.mjs`, then open http://127.0.0.1:5191. After the first visit it also works offline.

## Put it on a phone

The app needs a public https address, such as GitHub Pages. Open that address on the phone. On iPhone use Safari, Share, Add to Home Screen. On Android use Chrome, menu, Install app.

## Files

- `index.html`, `app.css`, `app.js`: the page, its look, and the screens and player
- `data.js`: every stretch, routine, blueprint and test. Edit this to change content
- `camera.js`: measures leg angles with the camera, on the device
- `body-rig.js`: poses, muscle highlights and camera
- `body-mesh.js`: generated figure. Rebuild with `node tools/make-body.js`
- `sw.js`, `app.webmanifest`, `icons/`: offline use and phone install. When you add a file to the app, list it in `sw.js`
- `tools/sheet.html`: every pose on one page, for checking

The figure starts from the MakeHuman base mesh, which is CC0 (public domain).

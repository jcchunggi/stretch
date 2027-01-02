# Stretch stacking routine

A phone-friendly stretching app. It coaches you towards eight flexibility skills: tests find what limits you, sessions are built around it, and the plan fits your week. It also has quick routines, a streak, and a follow-along player with a moving figure, soft chimes, a choice of four voices and a preview of the next stretch. Progress is kept on the device only.

## Run it

`node serve.mjs`, then open http://127.0.0.1:5191. After the first visit it also works offline.

## Put it on a phone

The app needs a public https address, such as GitHub Pages. Open that address on the phone. On iPhone use Safari, Share, Add to Home Screen. On Android use Chrome, menu, Install app.

## Files

- `index.html`, `app.css`, `app.js`: the page, its look, and the screens and player
- `data.js`: every stretch, routine, skill, sport and test. Edit this to change content
- `coach.js`: picks each session from test results, free time and feedback. No screens, so it can be tested alone
- `camera.js`: runs the flexibility tests with the camera, on the device. Results are in degrees. The three nerve checks go by feel instead
- `body-rig.js`: poses, muscle highlights and camera
- `body-mesh.js`: generated figure. Rebuild with `node tools/make-body.js`
- `sw.js`, `app.webmanifest`, `icons/`: offline use and phone install. When you add a file to the app, list it in `sw.js`
- `voice/`: the recorded voices, made with [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0). After changing any spoken text, run `tools/voice.mjs` again. Its first lines say how
- `tools/sheet.html`: every pose on one page, for checking
- `tools/form.js`: measures joints, spine, knees and contact points in every pose, and lists the ones outside the limits
- `tools/coach.test.js`, `tools/camera.test.js`, `tools/hint.test.js`, `tools/voice.test.js`, `tools/trust.test.js`: run with `node` after changing the coach, the camera tests or any spoken text

The figure starts from the MakeHuman base mesh, which is CC0 (public domain).

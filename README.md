# Stretch stacking routine

A weekly stretching planner with a 3D figure that shows how each stretch works, and a follow-along player. All-round, badminton and rowing versions.

- `index.html`: the page, exercises, schedule and player
- `body-rig.js`: poses, muscle highlights, arrows and camera
- `body-mesh.js`: generated figure. Rebuild with `node tools/make-body.js`
- `tools/sheet.html`: every pose on one page, for checking

Run it with `node serve.mjs`, then open http://127.0.0.1:5191. The 3D library loads from a CDN, so you need to be online.

// The 3D for larger screens, bundled into scene.js. After changing models.js, stage.js or doctor.js run (needs three 0.170 and esbuild):
// NODE_PATH=<folder with three> esbuild assets/minimal/scene.src.js --bundle --minify --format=esm --alias:three/addons=three/examples/jsm --outfile=assets/minimal/scene.js
export { start } from './stage.js';
export { doctor } from './doctor.js';

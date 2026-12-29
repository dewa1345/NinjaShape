import { copyFile, mkdir } from "node:fs/promises";

const source = new URL(
  "../node_modules/@mediapipe/tasks-vision/wasm/",
  import.meta.url,
);
const destination = new URL("../public/mediapipe-runtime/", import.meta.url);

await mkdir(destination, { recursive: true });
for (const extension of ["js", "wasm"]) {
  const name = `vision_wasm_module_internal.${extension}`;
  await copyFile(new URL(name, source), new URL(name, destination));
}

// p5 requests the browser locale beside the demo page, but ships English as "en".
await copyFile(
  new URL("../node_modules/p5/translations/en/extracted.json", import.meta.url),
  new URL("../dev/en-US.json", import.meta.url),
);

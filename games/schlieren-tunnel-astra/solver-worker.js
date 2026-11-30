import { EulerField } from "./physics.js";
let field,
  generation,
  active = true,
  timer;
function publish() {
  const image = field.sample();
  postMessage({ ...image, generation }, [
    image.pixels.buffer,
    image.velocity.buffer,
  ]);
}
function advance() {
  timer = undefined;
  if (!active || !field) return;
  for (let i = 0; i < 16; i++) field.step();
  publish();
  timer = setTimeout(advance, 24);
}
onmessage = ({ data }) => {
  if (data.config) {
    field = new EulerField(data.config);
    generation = data.generation;
  }
  if (typeof data.mach === "number" && field) field.mach = data.mach;
  active = data.active;
  clearTimeout(timer);
  if (active) advance();
  else if (data.config) publish();
};

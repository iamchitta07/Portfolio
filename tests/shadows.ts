import assert from "node:assert/strict";
import { OrthographicCamera, Sphere, Vector3 } from "three";
import { shadowView } from "@/features/world/shadows";
const camera = new OrthographicCamera(-5, 5, 5, -5, 0.1, 100);
camera.position.set(0, 25, 0);
camera.up.set(0, 0, -1);
camera.lookAt(0, 0, 0);
const view = shadowView();
view.update(camera, new Vector3(1, 1, 0));
assert(view.reaches(new Sphere(new Vector3(9, 6, 0), 1), 0));
assert(!view.reaches(new Sphere(new Vector3(-9, 6, 0), 1), 0));
for (const aspect of [0.46, 1.6, 2.2]) {
  camera.left = -12 * aspect;
  camera.right = 12 * aspect;
  camera.top = 12;
  camera.bottom = -12;
  camera.up.set(0, 1, 0);
  camera.position.set(25, 35, 25);
  camera.lookAt(0, 0, 0);
  camera.updateProjectionMatrix();
  for (const x of [-36, 0, 36]) {
    const sun = new Vector3(x, 16, 21);
    view.update(camera, sun);
    for (let i = -10; i <= 10; i++)
      for (let j = -10; j <= 10; j++) {
        const receiver = new Vector3(i / 10, j / 10, 0).unproject(camera);
        receiver.addScaledVector(
          camera.getWorldDirection(new Vector3()),
          -receiver.y / camera.getWorldDirection(new Vector3()).y,
        );
        for (const height of [0, 3, 15, 27]) {
          const caster = receiver.clone().addScaledVector(sun, height / sun.y);
          assert(view.reaches(new Sphere(caster, 0.1), -10));
        }
      }
  }
}

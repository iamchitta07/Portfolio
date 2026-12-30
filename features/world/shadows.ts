import { Frustum, Matrix4, Sphere, Vector3, type Camera, type Mesh } from "three";

// Sweep each bound along the light rays down to the lowest possible receiver.
// A caster outside the screen may still cast a visible shadow.
export function shadowView() {
  const view = new Frustum(),
    matrix = new Matrix4(),
    ray = new Vector3(),
    sphere = new Sphere();
  return {
    update(camera: Camera, sun: Vector3) {
      camera.updateMatrixWorld();
      view.setFromProjectionMatrix(
        matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
      );
      ray.copy(sun).multiplyScalar(-1 / sun.y);
    },
    reaches(bound: Sphere, floor: number) {
      const distance = Math.max(0, bound.center.y + bound.radius - floor);
      for (const plane of view.planes) {
        if (
          plane.distanceToPoint(bound.center) +
            bound.radius +
            Math.max(0, plane.normal.dot(ray) * distance) <
          -0.5
        )
          return false;
      }
      return true;
    },
    filter(meshes: Mesh[], floor: number) {
      for (const mesh of meshes) {
        if (!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere();
        sphere.copy(mesh.geometry.boundingSphere!).applyMatrix4(mesh.matrixWorld);
        mesh.castShadow = this.reaches(sphere, floor);
      }
    },
  };
}

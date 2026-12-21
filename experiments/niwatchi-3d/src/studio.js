import * as T from 'three';

export function newStage(canvas, capture = false) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: capture,
    powerPreference: 'low-power',
  });
  renderer.setClearColor(0, 0);
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.05, 30);
  const rig = new T.Group();
  scene.add(rig);
  const sun = (color, intensity, x, y, z) => {
    const light = new T.DirectionalLight(color, intensity);
    light.position.set(x, y, z);
    rig.add(light);
  };
  scene.add(new T.HemisphereLight(0xfffaff, 0xffe3c6, 1.72));
  sun(0xfff9f4, 1.96, -2, 5, 5);
  sun(0xfff7df, 2.55, -2, 5, -3);
  sun(0xe3edff, 0.62, 4, 1, 2);
  sun(0xffeabf, 1.28, 3.7, 2.8, -5.5);
  const shadowMap = document.createElement('canvas');
  shadowMap.width = shadowMap.height = 128;
  const ctx = shadowMap.getContext('2d');
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, '#5f381fde');
  gradient.addColorStop(0.5, '#724a2780');
  gradient.addColorStop(1, '#92693900');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  const map = new T.CanvasTexture(shadowMap);
  map.colorSpace = T.SRGBColorSpace;
  const ground = new T.Group();
  scene.add(ground);
  function shade(x, z, width, depth, alpha) {
    const mat = new T.MeshBasicMaterial({ map, transparent: true, opacity: alpha, depthWrite: false });
    const p = new T.Mesh(new T.PlaneGeometry(width, depth), mat);
    p.rotation.x = -Math.PI / 2;
    p.position.set(x, -0.002, z);
    ground.add(p);
  }
  shade(0.044, 0, 0.91, 0.6, 0.38);
  shade(-0.13, 0.057, 0.28, 0.39, 0.48);
  shade(0.13, 0.057, 0.28, 0.39, 0.48);
  shade(0.35, -0.15, 0.51, 0.56, 0.16);
  function frame(yaw = 12, pitch = 4, span = 700, cx = 68, cy = 296) {
    const a = (yaw * Math.PI) / 180,
      b = (pitch * Math.PI) / 180;
    rig.rotation.y = a - (12 * Math.PI) / 180;
    const aspect = canvas.width / canvas.height;
    const h = span * 0.001;
    camera.left = -h * aspect;
    camera.right = h * aspect;
    camera.bottom = -h;
    camera.top = h;
    camera.updateProjectionMatrix();
    // Pan in the view plane so every turntable shot keeps the same scale.
    const center = new T.Vector3(cx * 0.002 * Math.cos(a), cy * 0.002, -cx * 0.002 * Math.sin(a));
    camera.position
      .set(4 * Math.sin(a) * Math.cos(b), 4 * Math.sin(b), 4 * Math.cos(a) * Math.cos(b))
      .add(center);
    camera.lookAt(center);
  }
  return { renderer, scene, camera, ground, frame, draw: () => renderer.render(scene, camera) };
}

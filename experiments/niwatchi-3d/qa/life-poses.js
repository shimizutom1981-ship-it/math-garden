import * as T from 'three';
import { stage } from '../src/life/stage.js';
import { Behavior, photos, cues } from '../src/life/behavior.js';

export async function studio() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 800;
  const scene = await stage(canvas, { capture: true, model: '/models/niwatchi-C-lite.glb' });
  const make = () => new Behavior({ random: () => 0.64 });
  function shot([name, side = 1, x, y, t = cues[name][1]]) {
    const b = make();
    if (['count', 'try', 'jump', 'bravo'].includes(name)) b.quiz = true;
    b.enter(name, side);
    b.t = b.now = t;
    b.travel = Number(b.near);
    b.seat = Number(b.seated);
    if (x !== undefined) b.watch(x, y);
    scene.render(b, 0, true);
    return canvas.toDataURL().split(',')[1];
  }
  const meshes = [];
  scene.root.traverse((n) => {
    if (n.isMesh) meshes.push(n);
  });
  const pv = new T.Matrix4(),
    screen = new T.Matrix4(),
    point = new T.Vector3();
  // Measure deformed positions after TRS, including the mouth, hands and lids.
  function measure() {
    pv.multiplyMatrices(scene.camera.projectionMatrix, scene.camera.matrixWorldInverse);
    let l = 1,
      r = -1,
      top = -1,
      bottom = 1,
      footL = Infinity,
      footR = Infinity,
      low = Infinity;
    for (const m of meshes) {
      const a = m.geometry.attributes.position;
      const world = m.matrixWorld.elements;
      const mvp = screen.multiplyMatrices(pv, m.matrixWorld).elements;
      const morph = m.morphTargetInfluences?.some((v) => v !== 0);
      let floor = Infinity;
      for (let i = 0; i < a.count; i++) {
        if (morph) m.getVertexPosition(i, point);
        else point.fromBufferAttribute(a, i);
        const { x, y, z } = point;
        const w = mvp[3] * x + mvp[7] * y + mvp[11] * z + mvp[15];
        const u = (mvp[0] * x + mvp[4] * y + mvp[8] * z + mvp[12]) / w;
        const v = (mvp[1] * x + mvp[5] * y + mvp[9] * z + mvp[13]) / w;
        l = Math.min(l, u);
        r = Math.max(r, u);
        top = Math.max(top, v);
        bottom = Math.min(bottom, v);
        floor = Math.min(floor, world[1] * x + world[5] * y + world[9] * z + world[13]);
      }
      if (m.name === 'FootLToes') footL = floor;
      if (m.name === 'FootRToes') footR = floor;
      low = Math.min(low, floor);
    }
    return [
      (1 + l) / 2,
      (1 - top) / 2,
      (1 - r) / 2,
      (1 + bottom) / 2,
      1000 * low,
      1000 * Math.min(footL, footR),
    ];
  }
  function inspect() {
    const rate = 20;
    const report = {
      sampleHz: rate,
      meshes: meshes.length,
      vertices: meshes.reduce((n, m) => n + m.geometry.attributes.position.count, 0),
      cases: {},
    };
    const transitions = {
      nearSleep: ['sleep', 4],
      nearGaze: ['chase', 8],
      greetPet: ['come', 3],
      glance: ['idle', 8],
      earlyNext: ['jump', 3],
      getUp: ['sleep', 6],
      turnBack: ['come', 2],
      nearTouch: ['come', 6],
      quizGaze: ['count', 5],
      sitWalk: ['come', 8],
    };
    for (const name of [...Object.keys(cues), ...Object.keys(transitions)]) {
      const stats = [1, 1, 1, 1, Infinity, 0];
      let frames = 0;
      const duration = transitions[name]?.[1] ?? { idle: 6, sleep: 6, chase: 8 }[name] ?? cues[name][0];
      const both = ['pet', 'ear', 'paw', 'wash', 'try', 'look'].includes(name);
      for (const near of [
        'pet',
        'paw',
        'wash',
        'ear',
        'tail',
        'tickle',
        'sprout',
        'look',
        'catch',
        'chase',
        'idle',
      ].includes(name)
        ? [false, true]
        : [false]) {
        for (const side of both ? [-1, 1] : [1]) {
          const b = make();
          if (['count', 'try', 'jump', 'bravo', 'earlyNext', 'quizGaze'].includes(name)) b.quiz = true;
          if (near || name.startsWith('near') || name === 'back') {
            b.near = true;
            b.travel = 1;
          }
          b.enter(transitions[name]?.[0] ?? name, side);
          scene.pose(b, 0, true);
          for (let i = 0; i <= Math.floor(rate * duration); i++) {
            const t = i / rate;
            if (name === 'sitWalk') {
              if (i === 12) b.touch('sleep');
              if (i === 57) b.touch('come');
              if (i === 68) b.touch('sleep');
              if (i === 96) b.touch('wake');
              if (i === 102) b.touch('come');
            }
            if (name === 'quizGaze') {
              b.watch(Math.sin(t * 4), 1);
              if (i === 23) b.enter('try', -1);
              if (i === 51) b.enter('try', 1);
            }
            if (name === 'greetPet' && i === 24) b.touch('pet', -1);
            if (name === 'earlyNext' && i === 11) b.enter('count');
            if (name === 'getUp' && i === 62) b.touch('wake');
            if (name === 'turnBack' && i === 13) b.touch('come');
            if (name === 'nearTouch') {
              if (i === 24) b.touch('ear', -1);
              if (i === 30) b.touch('paw');
              if (i === 56) b.touch('chase');
              if (i === 66) b.watch(-1, 1);
              if (i === 70) b.touch('catch');
              if (i === 99) b.touch('tickle');
            }
            if (name === 'pet' || b.name === 'pet') b.strokeHead(Math.sin(t * 8));
            if (['nearGaze', 'glance', 'chase'].includes(name)) {
              const k = Math.floor(t) % 8;
              b.watch([-1, 0, 1, 1, 1, 0, -1, -1][k], [-1, -1, -1, 0, 1, 1, 1, 0][k]);
            }
            if (i) b.update(1 / rate);
            scene.pose(b, 1 / rate);
            const row = measure();
            row.forEach((v, j) => {
              stats[j] = j === 5 ? Math.max(stats[j], v) : Math.min(stats[j], v);
            });
            frames++;
          }
        }
      }
      report.cases[name] = {
        frames,
        minMarginsLTRB: stats.slice(0, 4).map((v) => +v.toFixed(5)),
        lowestVertexMm: +stats[4].toFixed(4),
        highestLowerFootMm: +stats[5].toFixed(3),
      };
    }
    return report;
  }
  return { shot, photos, inspect };
}

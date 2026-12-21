// Only procedurally painted swatches enter the GLB. No atlas pixels are sampled.
import * as T from 'three';
import { TAU, sequence } from './shape.js';

function paint(name, size, draw, repeat = false) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  draw(ctx, size, sequence(97742));
  const map = new T.CanvasTexture(canvas);
  map.name = name;
  map.flipY = false;
  map.colorSpace = T.SRGBColorSpace;
  if (repeat) map.wrapS = map.wrapT = T.RepeatWrapping;
  map.anisotropy = 4;
  return map;
}
function gradient(g, stops) {
  for (const [n, c] of stops) g.addColorStop(n, c);
  return g;
}
function ellipse(c, x, y, rx, ry, fill, angle = 0) {
  c.fillStyle = fill;
  c.beginPath();
  c.ellipse(x, y, rx, ry, angle, 0, TAU);
  c.fill();
}
function fill(c, s, color) {
  c.fillStyle = color;
  c.fillRect(0,0,s,s);
}

function fiber(c, s, random) {
  fill(c, s, '#fff9f1');
  // Tapered locks in two scales, wrapped across tile borders.
  for (let i=0; i<13500; i++) {
    const x = random()*s, y = random()*s;
    const w = i<1100 ? 1 + random()*7 : .25 + random()*1.5;
    const h = 12 + 65*random();
    const a = 8 * Math.sin(TAU * (x*2+y*.75)/s) + 8*(random()-.5);
    c.fillStyle = random() < .46 ? 'rgba(179,111,59,'+(.025+.15*random())+')' : 'rgba(255,255,255,.55)';
    for (let xx = x<24 ? x+s : x; xx>=x-s*(x>s-24?1:0)-.01; xx-=s) {
      for (let yy = y; yy+h>0; yy-=s) {
        c.beginPath();
        c.moveTo(xx, yy);
        c.bezierCurveTo(xx+w*.25,yy+h*.34,xx+a+w*.5,yy+h*.72,xx+a*.8,yy+h);
        c.bezierCurveTo(xx+a-w*.7,yy+h*.7,xx-w,yy+h*.24,xx,yy);
        c.fill();
      }
    }
  }
}

function pebble(c, s, random) {
  fill(c,s,'#fff9ef');
  for (let i=0;i<23000;i++) {
    const x=random()*s, y=random()*s;
    ellipse(c,x,y,.25+random()*2,.4+random(),random()<.47?'#ffffffa8':'#95573036',random()*TAU);
  }
}

function cuticle(c,s,random) {
  fill(c,s,'#fffefa');
  for(let i=0;i<9500;i++) {
    const x=random()*s,y=random()*s;
    ellipse(c,x,y,.36+random()*1.2,.42+random()*2,
      random()>.43?'#fffde668':'#6883221f',.2*Math.sin(y));
  }
}

function iris(c, s, random) {
  // A domed almond clips this UV square. Its inside corner is always at u=0.
  fill(c, s, gradient(c.createLinearGradient(0,0,0,s),
    [[0,'#aa7662'],[.25,'#f5d2bf'],[.61,'#fff9f2'],[1,'#ffe1cc']]));
  const cx = s*.406, cy = s*.529, rx = s*.352, ry=s*.482;
  c.save();
  c.translate(cx,cy);
  c.scale(rx,ry);
  ellipse(c,0,0,1.025,1.03,gradient(c.createLinearGradient(0,-1,0,1),
    [[0,'#2b1616'],[.6,'#39250f'],[1,'#966422']]));
  ellipse(c,0,0,.947,.961,gradient(c.createLinearGradient(0,-1,0,1),
    [[0,'#251722'],[.32,'#192517'],[.57,'#3c6d22'],[.8,'#69921f'],[1,'#ced542']]));
  for (let i=0;i<390;i++) {
    const a=random()*TAU, r=.48+random()*.28, end=.78+random()*.135;
    c.strokeStyle=random()<.52 ? '#ffed6c36' : '#32481a38';
    c.lineWidth=.002+random()*.016;
    c.beginPath();
    c.moveTo(Math.cos(a)*r,Math.sin(a)*r);
    c.lineTo(Math.cos(a)*end,Math.sin(a)*end);
    c.stroke();
  }
  ellipse(c,-.045,-.085,.558,.59,gradient(c.createLinearGradient(0,-.68,0,.47),
    [[0,'#201019'],[.6,'#1a2017'],[1,'#29421b']]));
  const glow=gradient(c.createRadialGradient(.05,.8,0,.05,.8,.57),[[0,'#ffff9387'],[1,'#e4fc3900']]);
  ellipse(c,0,0,.94,.94,glow);
  const sky=gradient(c.createLinearGradient(0,-.96,0,.07),[[0,'#40202c00'],[.69,'#76aad330'],[1,'#74b3de00']]);
  ellipse(c,.03,-.475,.86,.465,sky);
  ellipse(c,-.36,-.57,.194,.152,'#fff9ec',-.36);
  ellipse(c,.52,-.33,.137,.188,'#a7e6ffb9',-.42);
  ellipse(c,.64,-.4,.055,.058,'#e6faffce');
  ellipse(c,-.39,.52,.062,.05,'#fff8b8cc');
  c.restore();
}

function mouth(c,s) {
  fill(c,s,gradient(c.createLinearGradient(0,0,0,s),[[0,'#541a17'],[.52,'#9f3822'],[1,'#dc755b']]));
  ellipse(c,.57*s,.97*s,.55*s,.565*s,'#761b1d');
  ellipse(c,.57*s,.98*s,.55*s,.55*s,gradient(c.createLinearGradient(0,.42*s,0,s),
    [[0,'#ca513a'],[.5,'#ff8064'],[1,'#ffab90']]));
  ellipse(c,.36*s,.76*s,.056*s,.022*s,'#ffdbbdad',-.38);
  ellipse(c,.28*s,.8*s,.023*s,.016*s,'#ffe1c6a0');
}

export function paints() {
  const mat = (name, options = {}) => new T.MeshStandardMaterial({
    name, vertexColors: true, roughness: .86, ...options
  });
  const right = paint('HazelRight', 256, iris);
  const left = paint('HazelLeft', 256, (c,s,r) => {
    // The gaze converges, but both corneal catches reflect one light source.
    iris(c,s,r);
    const data=c.getImageData(0,0,s,s);
    for (let y=0;y<s;y++) for (let x=0;x<s/2;x++) {
      const q=Math.round(s*.812)-x;
      if (x>=q) continue;
      for (let k=0;k<3;k++) {
        const a=(y*s+x)*4+k,b=(y*s+q)*4+k;
        [data.data[a],data.data[b]]=[data.data[b],data.data[a]];
      }
    }
    c.putImageData(data,0,0);
  });
  return {
    fur: mat('Apricot down', { map:paint('Comb', 384, fiber, true), roughness: .97 }),
    lock: mat('Silk tips', { roughness:1 }),
    matte: mat('Soft details'),
    lash: mat('Cocoa'),
    lip: mat('Smile', {map: paint('Peach',128,mouth)}),
    eye: [left,right].map(map=> mat(map.name, {map, roughness:.53})),
    leaf: mat('Young leaves', {map:paint('Cuticle',256,cuticle,true),roughness:.67}),
    vein: mat('Leaf piping', {roughness:.64}),
    hide: mat('Chestnut leather',{side:T.DoubleSide,map:paint('Leather grain',256,pebble,true),roughness:.73}),
    brass: mat('Honey gold', {metalness:.37, roughness:.31})
  };
}

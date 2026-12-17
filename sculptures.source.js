// Bundled into art.js with Three.js 0.187.0. Rebuild with rolldown sculptures.source.js --format iife --minify -o art.js
import * as T from "three";
window.makeArt = (canvas) => {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  const camera = new T.OrthographicCamera(-2.2, 2.2, 2.2, -2.2, 0.1, 30);
  camera.position.z = 10;
  const shapes = [0, 1].map((i) => {
    const geometry = new T.TorusKnotGeometry(
      1,
      i ? 0.31 : 0.405,
      400,
      80,
      2,
      i ? 5 : 3,
    );
    geometry.center();
    const material = new T.ShaderMaterial({
      vertexShader: `
 varying vec3 n; varying vec2 v; varying vec3 pos;
 void main(){v=uv;n=normalMatrix*normal;pos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,
      fragmentShader: `
 varying vec3 n; varying vec2 v; varying vec3 pos;
 float stripe(float x,float width){return 1.-smoothstep(width,width+0.035,abs(x));}
 void main(){
 vec3 N=normalize(n);vec3 R=reflect(vec3(0,0,-1),N);
 float l=dot(N,normalize(vec3(-.5,.85,.55)));
 vec3 c;
 ${
   i
     ? `
 vec2 p=v*vec2(144.,20.);
 vec2 d=abs(fract(p-.5)-.5)/fwidth(p);
 float line=1.-smoothstep(.35,1.15,min(d.x,d.y));
 c=mix(vec3(.048,.29,.21),vec3(.87,.98,.85),clamp(.53+.45*l+.11*pos.z,0.,1.));
 c=mix(c,vec3(.012,.19,.14),line*.94);
 `
     : `
 float y=R.y+.28*R.x+.18*sin(R.x*5.+pos.y*2.);
 c=mix(vec3(.22,.045,.72),vec3(.72,.67,1.),.43+.4*l+.14*pos.z);
 c+=vec3(.24,.28,.2)*sin(6.*y+R.x*2.)*.62;
 c=mix(c,vec3(.19,.035,.68),.7*stripe(y+.27,.14));
 c+=vec3(.58,.65,.52)*stripe(y-.52,.11)*smoothstep(-.4,.4,R.z);
 c+=vec3(.42,.52,.45)*stripe(y+.69,.035);
 c+=vec3(.5,.46,.4)*stripe(R.x+.85,.045);
 c+=vec3(.7,.82,.65)*pow(max(0.,dot(R,normalize(vec3(-.45,.65,.8)))),24.);
 c=mix(c,vec3(.92,.84,1.),pow(1.-max(N.z,0.),3.));
 `
 }
 gl_FragColor=vec4(c,1.);}
 `,
    });
    return new T.Mesh(geometry, material);
  });
  return (i, size, angle, tilt) => {
    if (canvas.width !== size) renderer.setSize(size, size, false);
    let mesh = shapes[i];
    mesh.rotation.set(0.28 + tilt, 0.25 + angle, i ? 0.38 : -0.32);
    renderer.render(mesh, camera);
  };
};

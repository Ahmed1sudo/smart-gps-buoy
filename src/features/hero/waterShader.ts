import * as THREE from 'three'

/*
 * Ocean surface shader.
 * - Vertex: long, slow swells displace the plane.
 * - Fragment: an analytic normal adds short ripples; seen from above it mixes
 *   deep water with a sky reflection (Fresnel) and a sun glitter path; seen
 *   from below it shows the bright Snell's window and darker total internal
 *   reflection around it.
 */

const WAVES = /* glsl */ `
  uniform float uTime;
  // direction.xy, frequency, amplitude, speed
  const int NW = 6;
  vec4 W[NW];
  float S[NW];
  void initWaves() {
    W[0] = vec4(normalize(vec2(1.0, 0.25)), 0.11, 0.26); S[0] = 0.9;
    W[1] = vec4(normalize(vec2(-0.35, 1.0)), 0.17, 0.14); S[1] = 1.25;
    W[2] = vec4(normalize(vec2(0.8, -0.6)), 0.42, 0.06); S[2] = 1.9;
    W[3] = vec4(normalize(vec2(-1.0, -0.15)), 0.9, 0.025); S[3] = 2.7;
    W[4] = vec4(normalize(vec2(0.3, 1.0)), 1.7, 0.012); S[4] = 3.6;
    W[5] = vec4(normalize(vec2(1.0, -1.0)), 3.1, 0.006); S[5] = 4.4;
  }
  float heightAt(vec2 p, int maxW) {
    float h = 0.0;
    for (int i = 0; i < NW; i++) {
      if (i >= maxW) break;
      h += W[i].w * sin(dot(p, W[i].xy) * W[i].z + uTime * S[i]);
    }
    return h;
  }
  vec3 normalAt(vec2 p) {
    float dx = 0.0;
    float dz = 0.0;
    for (int i = 0; i < NW; i++) {
      float c = W[i].w * W[i].z * cos(dot(p, W[i].xy) * W[i].z + uTime * S[i]);
      dx += c * W[i].x;
      dz += c * W[i].y;
    }
    return normalize(vec3(-dx, 1.0, -dz));
  }
`

export function createWaterMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uSunDir: { value: new THREE.Vector3(-0.42, 0.26, -0.87).normalize() },
      uZenith: { value: new THREE.Color('#1f4d7a') },
      uHorizon: { value: new THREE.Color('#c9cfcf') },
      uDeep: { value: new THREE.Color('#06283a') },
      uShallow: { value: new THREE.Color('#0f4a5c') },
      uUnderFog: { value: new THREE.Color('#0b4152') },
      uWindow: { value: new THREE.Color('#bfe6e4') },
    },
    vertexShader: /* glsl */ `
      ${WAVES}
      varying vec3 vWorld;
      void main() {
        initWaves();
        vec4 w = modelMatrix * vec4(position, 1.0);
        w.y += heightAt(w.xz, 3);
        vWorld = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }
    `,
    fragmentShader: /* glsl */ `
      ${WAVES}
      uniform vec3 uSunDir;
      uniform vec3 uZenith;
      uniform vec3 uHorizon;
      uniform vec3 uDeep;
      uniform vec3 uShallow;
      uniform vec3 uUnderFog;
      uniform vec3 uWindow;
      varying vec3 vWorld;

      vec3 skyColor(vec3 d) {
        float t = clamp(d.y * 2.2, 0.0, 1.0);
        vec3 c = mix(uHorizon, uZenith, pow(t, 0.7));
        float s = max(dot(d, uSunDir), 0.0);
        c += vec3(1.0, 0.86, 0.62) * (pow(s, 8.0) * 0.35 + pow(s, 64.0) * 0.6);
        return c;
      }

      void main() {
        initWaves();
        vec3 n = normalAt(vWorld.xz);
        vec3 V = normalize(cameraPosition - vWorld);
        float dist = length(cameraPosition - vWorld);
        // soften ripples with distance to avoid shimmer
        n = normalize(mix(n, vec3(0.0, 1.0, 0.0), smoothstep(40.0, 320.0, dist)));
        vec3 col;
        if (gl_FrontFacing) {
          float ndv = max(dot(n, V), 0.0);
          float fres = 0.02 + 0.98 * pow(1.0 - ndv, 5.0);
          vec3 R = reflect(-V, n);
          vec3 refl = skyColor(R);
          vec3 water = mix(uDeep, uShallow, 0.35 + 0.4 * n.x);
          col = mix(water, refl, clamp(fres, 0.0, 1.0) * 0.72);
          // sun glitter
          float spec = pow(max(dot(R, uSunDir), 0.0), 420.0);
          col += vec3(1.0, 0.9, 0.7) * spec * 7.0;
          // aerial perspective toward the horizon
          col = mix(col, uHorizon * 0.95, smoothstep(220.0, 1100.0, dist));
          // foam collar around the buoy
          float r = length(vWorld.xz);
          float foam = smoothstep(5.4, 4.1, r) * (0.55 + 0.45 * sin(r * 9.0 - uTime * 2.0));
          col = mix(col, vec3(0.93, 0.96, 0.95), clamp(foam, 0.0, 1.0) * 0.55);
        } else {
          // looking up from below the surface
          vec3 up = vec3(0.0, 1.0, 0.0);
          float c = dot(-V, up);
          float window = smoothstep(0.62, 0.72, c);
          vec3 tir = mix(uUnderFog * 0.9, uUnderFog * 1.6, 0.5 + 0.5 * n.x);
          col = mix(tir, uWindow, window);
          col += 0.12 * vec3(0.6, 0.9, 0.9) * (n.x + n.z);
          col = mix(col, uUnderFog, smoothstep(20.0, 140.0, dist));
        }
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  })
}

/** Height of the long swells at a point, matching the vertex shader (for bobbing). */
export function swellHeight(x: number, z: number, t: number) {
  const waves: [number, number, number, number, number][] = [
    [1.0, 0.25, 0.11, 0.26, 0.9],
    [-0.35, 1.0, 0.17, 0.14, 1.25],
    [0.8, -0.6, 0.42, 0.06, 1.9],
  ]
  let h = 0
  for (const [dx, dz, f, a, s] of waves) {
    const l = Math.hypot(dx, dz)
    h += a * Math.sin(((x * dx + z * dz) / l) * f + t * s)
  }
  return h
}

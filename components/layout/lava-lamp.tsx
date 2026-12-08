"use client";

import React, { useEffect, useRef } from "react";

const VERT = `
attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
uniform vec2 u_res;
uniform float u_time;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  float aspect = u_res.x / u_res.y;
  vec2 p = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  float t = u_time * 0.22;

  // gentle liquid wobble
  vec2 q = p + 0.045 * (vec2(noise(p * 3.0 + t), noise(p * 3.0 - t + 7.3)) - 0.5);

  float field = 0.0;
  vec2 grad = vec2(0.0);
  float size = clamp(aspect, 0.6, 1.0);

  // metaballs
  for (int i = 0; i < 10; i++) {
    float fi = float(i);
    float a = hash(vec2(fi, 1.7));
    float b = hash(vec2(fi, 9.2));

    float x = ((fi + 0.5) / 10.0 - 0.5) * aspect
            + sin(t * (0.4 + b * 0.5) + a * 6.28) * 0.12;
    float y = sin(t * (0.35 + a * 0.55) + b * 6.28) * 0.52;
    float r = (0.07 + 0.09 * hash(vec2(fi, 4.4))) * size;

    vec2 d = q - vec2(x, y);
    d.y *= 0.88 + 0.1 * sin(t + fi); // stretch and squash
    float d2 = dot(d, d) + 0.0002;
    float f = r * r / d2;

    field += f;
    grad -= 2.0 * f * d / d2;
  }

  // molten pools at the bottom and top
  float wave = 0.035 * sin(q.x * 5.0 + t * 1.3) + 0.025 * sin(q.x * 9.0 - t);
  float db = max(q.y + 0.57 - wave, 0.03);
  float dt = max(0.59 - q.y + wave, 0.03);
  field += 0.012 / (db * db) + 0.006 / (dt * dt);
  grad.y += -0.024 / (db * db * db) + 0.012 / (dt * dt * dt);

  // background: ink to plum
  vec3 col = mix(vec3(0.11, 0.025, 0.16), vec3(0.025, 0.02, 0.09), uv.y);

  // soft glow around the wax
  float glow = smoothstep(0.1, 1.0, field);
  vec3 glowCol = mix(vec3(0.85, 0.12, 0.35), vec3(0.38, 0.14, 0.75), uv.y);
  col += glowCol * glow * glow * 0.45;

  // wax colour: amber at the base, coral, then magenta and violet
  vec3 wax = mix(vec3(1.0, 0.62, 0.16), vec3(1.0, 0.26, 0.32), smoothstep(0.0, 0.45, uv.y));
  wax = mix(wax, vec3(0.86, 0.12, 0.62), smoothstep(0.4, 0.75, uv.y));
  wax = mix(wax, vec3(0.48, 0.18, 0.92), smoothstep(0.7, 1.0, uv.y));

  // fake 3D lighting from the field gradient
  float depth = sqrt(clamp(1.0 - 1.0 / max(field, 1.0), 0.0, 1.0));
  vec3 n = normalize(vec3(-grad / max(field * field, 1.0) * 0.07, depth + 0.25));
  vec3 light = normalize(vec3(-0.45, 0.6, 0.65));

  float diff = max(dot(n, light), 0.0);
  float spec = pow(max(dot(reflect(-light, n), vec3(0.0, 0.0, 1.0)), 0.0), 28.0);
  float rim = pow(1.0 - n.z, 2.0);

  vec3 lit = wax * (0.65 + 0.45 * diff);
  lit += vec3(1.0, 0.55, 0.2) * smoothstep(1.4, 5.0, field) * 0.16;
  lit += glowCol * rim * 0.45;
  lit += vec3(1.0, 0.9, 0.85) * spec * 0.35;

  col = mix(col, lit, smoothstep(0.96, 1.06, field));

  // vignette + grain
  col *= mix(0.65, 1.0, smoothstep(1.5, 0.4, length(uv - 0.5) * 2.0));
  col += (hash(gl_FragCoord.xy + fract(u_time)) - 0.5) * 0.025;

  gl_FragColor = vec4(col, 1.0);
}
`;

export function LavaLamp({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.error(gl.getShaderInfoLog(s));
      }
      return s;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(prog));
      return;
    }
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, "u_res");
    const uTime = gl.getUniformLocation(prog, "u_time");

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    let raf = 0;

    const draw = () => {
      const time = reduced ? 12 : (performance.now() - start) / 1000;
      gl.uniform1f(uTime, time);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const loop = () => {
      draw();
      raf = requestAnimationFrame(loop);
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio, 1.5);
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      draw();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    // only animate while on screen
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry.isIntersecting && !reduced) loop();
    });
    io.observe(canvas);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={`absolute inset-0 h-full w-full ${className}`}
    />
  );
}
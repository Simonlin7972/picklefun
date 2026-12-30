"use client";

import { Suspense, useRef, useState } from "react";
import { Canvas, useFrame, useThree, type GLProps } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useSearchParams } from "next/navigation";
import { Bloom, EffectComposer, N8AO, SMAA, ToneMapping } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import * as THREE from "three";
import { WebGPURenderer } from "three/webgpu";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { GpuPost, type GpuFx } from "./GpuPost";
import { LabCourt, START } from "./LabCourt";

/*
 * The same court drawn twice: on the left the way the site draws today (WebGL with
 * the current finishing passes), on the right with WebGPU and screen-space
 * reflections, bounced light and temporal anti-aliasing. Both cameras move together.
 */

type View = "both" | "webgl" | "webgpu";
type Side = "webgl" | "webgpu";

/** The shared camera: whichever view was moved last leads, the other follows. */
const shared = { position: new THREE.Vector3(...START.position), target: new THREE.Vector3(...START.target), from: "" as Side | "", rev: 0 };

function Controls({ side }: { side: Side }) {
  const controls = useRef<OrbitControlsImpl>(null);
  const camera = useThree((s) => s.camera);
  const seen = useRef(-1);
  const following = useRef(false);
  useFrame(() => {
    const c = controls.current;
    if (!c || shared.rev === seen.current) return;
    seen.current = shared.rev;
    if (shared.from === side) return;
    following.current = true;
    camera.position.copy(shared.position);
    c.target.copy(shared.target);
    c.update();
    following.current = false;
  });
  return (
    <OrbitControls
      ref={controls}
      target={START.target}
      maxPolarAngle={Math.PI / 2 - 0.03}
      minDistance={1.5}
      maxDistance={60}
      onChange={() => {
        const c = controls.current;
        if (!c || following.current) return;
        shared.position.copy(camera.position);
        shared.target.copy(c.target);
        shared.from = side;
        shared.rev++;
        seen.current = shared.rev;
      }}
    />
  );
}

/** Frames per second, written straight into a label so React does not redraw for it. */
function Fps({ out }: { out: (text: string) => void }) {
  const acc = useRef({ t: 0, n: 0 });
  useFrame((_, dt) => {
    acc.current.t += dt;
    acc.current.n++;
    if (acc.current.t >= 0.5) {
      out(`${Math.round(acc.current.n / acc.current.t)} fps`);
      acc.current = { t: 0, n: 0 };
    }
  });
  return null;
}

const CAMERA = { position: START.position, fov: 38, near: 0.1, far: 400 };

function GlView({ fps }: { fps: (text: string) => void }) {
  return (
    <Canvas shadows dpr={[1, 2]} gl={{ antialias: false, powerPreference: "high-performance" }} camera={CAMERA}>
      <Suspense fallback={null}>
        <LabCourt />
      </Suspense>
      {/* The same chain the site uses today, minus the per-location grade. */}
      <EffectComposer multisampling={0} frameBufferType={THREE.HalfFloatType}>
        <N8AO aoRadius={0.6} intensity={2.2} distanceFalloff={1} quality="high" />
        <Bloom mipmapBlur intensity={0.35} luminanceThreshold={0.85} luminanceSmoothing={0.2} radius={0.6} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        <SMAA />
      </EffectComposer>
      <Controls side="webgl" />
      <Fps out={fps} />
    </Canvas>
  );
}

function GpuView({ fx, fps, onBackend }: { fx: GpuFx; fps: (text: string) => void; onBackend: (name: string) => void }) {
  // R3F waits for the async renderer before it draws anything.
  const [gl] = useState<GLProps>(() => async (props: object) => {
    const renderer = new WebGPURenderer({ ...props, antialias: false, powerPreference: "high-performance" });
    await renderer.init();
    // WebGPU is only offered to secure pages (https or localhost), so a phone opening
    // the dev server by its Wi-Fi address always lands on the fallback.
    const why = !window.isSecureContext ? "（非 https）" : !("gpu" in navigator) ? "（瀏覽器不支援）" : "";
    onBackend("isWebGPUBackend" in renderer.backend ? "WebGPU" : `WebGL2 fallback${why}`);
    return renderer as unknown as THREE.WebGLRenderer;
  });
  return (
    <Canvas shadows dpr={[1, 2]} gl={gl} camera={CAMERA}>
      <Suspense fallback={null}>
        <LabCourt />
      </Suspense>
      <GpuPost fx={fx} />
      <Controls side="webgpu" />
      <Fps out={fps} />
    </Canvas>
  );
}

const FX: { key: keyof GpuFx; label: string }[] = [
  { key: "ssr", label: "反射 SSR" },
  { key: "gi", label: "全域光照 GI" },
  { key: "ao", label: "遮蔽 AO" },
  { key: "bloom", label: "光暈" },
  { key: "traa", label: "反鋸齒 TRAA" },
];

const DEFAULT_FX: GpuFx = { ssr: true, gi: false, ao: true, bloom: true, traa: true };

/**
 * The starting setup can come from the address, for browsers that are driven without
 * clicks: `?view=webgpu&fx=ssr,ao,traa` (`fx=none` for none).
 */
function fromAddress(params: URLSearchParams): { view: View; fx: GpuFx } {
  const v = params.get("view");
  const view: View = v === "webgl" || v === "webgpu" ? v : "both";
  const list = params.get("fx");
  if (list === null) return { view, fx: DEFAULT_FX };
  const on = new Set(list.split(","));
  return { view, fx: { ssr: on.has("ssr"), gi: on.has("gi"), ao: on.has("ao"), bloom: on.has("bloom"), traa: on.has("traa") } };
}

export default function WebGPULab() {
  const params = useSearchParams();
  const [start] = useState(() => fromAddress(new URLSearchParams(params.toString())));
  const [view, setView] = useState<View>(start.view);
  const [fx, setFx] = useState<GpuFx>(start.fx);
  const [backend, setBackend] = useState("…");
  const glFps = useRef<HTMLSpanElement>(null);
  const gpuFps = useRef<HTMLSpanElement>(null);
  const showGl = (text: string) => {
    if (glFps.current) glFps.current.textContent = text;
  };
  const showGpu = (text: string) => {
    if (gpuFps.current) gpuFps.current.textContent = text;
  };
  const btn = (on: boolean) => `px-3 py-1.5 rounded-full text-sm ${on ? "bg-white text-black" : "bg-white/10 text-white"}`;
  const tag = "absolute top-14 px-2 py-1 rounded bg-black/55 text-xs tabular-nums";
  return (
    <div className="fixed inset-0 bg-[#0b1222] text-white">
      <div className="absolute inset-0 flex">
        {view !== "webgpu" && (
          <div className="relative flex-1 min-w-0">
            <GlView fps={showGl} />
            <div className={`${tag} left-3`}>
              WebGL · 現在 · <span ref={glFps}>– fps</span>
            </div>
          </div>
        )}
        {view === "both" && <div className="w-px bg-white/40" />}
        {view !== "webgl" && (
          <div className="relative flex-1 min-w-0">
            <GpuView fx={fx} fps={showGpu} onBackend={setBackend} />
            <div className={`${tag} left-3`}>
              {backend} · 實驗 · <span ref={gpuFps}>– fps</span>
            </div>
          </div>
        )}
      </div>
      <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center gap-2">
        {(
          [
            ["both", "並排"],
            ["webgl", "只看 WebGL"],
            ["webgpu", "只看 WebGPU"],
          ] as const
        ).map(([v, label]) => (
          <button key={v} className={btn(view === v)} onClick={() => setView(v)}>
            {label}
          </button>
        ))}
        <span className="w-3" />
        {FX.map(({ key, label }) => (
          <button key={key} className={btn(fx[key])} onClick={() => setFx({ ...fx, [key]: !fx[key] })}>
            {label}
          </button>
        ))}
      </div>
      <div className="absolute bottom-3 left-3 text-xs opacity-60">拖曳旋轉、滾輪縮放，兩邊鏡頭同步 · 開關只影響右邊</div>
    </div>
  );
}

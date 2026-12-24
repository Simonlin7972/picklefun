"use client";

import { useEffect, useMemo } from "react";
import { useLoader, type ThreeElements } from "@react-three/fiber";
import * as THREE from "three";
import { QUALITY, useQuality } from "@/lib/quality";
import SURFACES from "./surfaces.json";

export type SurfaceName = keyof typeof SURFACES;

type Props = Omit<ThreeElements["meshStandardMaterial"], "args"> & {
  surface: SurfaceName;
  /** The painted colour map, which keeps each location's colours; the photo adds grain over it. */
  map?: THREE.Texture | null;
  /**
   * How many metres the mesh's texture coordinates span from 0 to 1, along u and v (one number
   * when they are the same), so the photographed grain is drawn at its real size. This is the
   * mesh's own uv, whatever repeat the painted map has.
   */
  metres: number | [number, number];
  /** How strongly the photo's own light and dark shows through the painted colour, 0 to 1. */
  detail?: number;
  /** How strongly the photo's bumps catch the light. */
  bumps?: number;
  /** Turn the grain a quarter turn, as for boards that run along the texture's x. */
  turned?: boolean;
};

/**
 * A ground, path or timber surface. On the lowest tier it is the painted map alone, which
 * needs no download; on the others the location's colours stay as painted and a photographed
 * surface (Poly Haven, CC0) adds fine light and dark, bumps, and rougher and smoother spots,
 * at its true size.
 */
export function Surface(props: Props) {
  const photos = QUALITY[useQuality((s) => s.tier)].surfaces;
  if (photos) return <PhotoSurface {...props} />;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { surface, metres, detail, bumps, turned, ...plain } = props;
  return <meshStandardMaterial {...plain} />;
}

const FILES = ["color", "normal", "arm"] as const;

/**
 * The photos are decoded into bitmaps off the main thread, flipped the way WebGL expects. Loaded
 * as plain images instead, each one was decoded on the main thread the moment it went to the GPU,
 * which held up the first frames of the court by seconds on a phone.
 */
const bitmapOptions = (loader: THREE.ImageBitmapLoader) => {
  loader.setOptions({ imageOrientation: "flipY", premultiplyAlpha: "none", colorSpaceConversion: "none" });
};

/** One texture per photo, shared by every surface that uses it, as the image loader did. */
const shared = new WeakMap<ImageBitmap, THREE.Texture>();
function photoTexture(bitmap: ImageBitmap) {
  let t = shared.get(bitmap);
  if (!t) {
    t = new THREE.Texture(bitmap);
    // Already flipped when decoded.
    t.flipY = false;
    t.needsUpdate = true;
    shared.set(bitmap, t);
  }
  return t;
}

/**
 * A copy of `texture` repeated `u` by `v` times across the mesh's uv. Copies share the image,
 * and three uploads a shared image once.
 */
function repeated(texture: THREE.Texture, [u, v]: [number, number], turned: boolean, srgb = false) {
  const t = texture.clone();
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  // Three turns the coordinates before it scales them, so a turned photo takes the repeats swapped.
  if (turned) {
    t.rotation = Math.PI / 2;
    t.repeat.set(v, u);
  } else t.repeat.set(u, v);
  t.needsUpdate = true;
  return t;
}

function PhotoSurface({ surface, map, metres, detail = 0.6, bumps = 1, turned = false, ...rest }: Props) {
  const bitmaps = useLoader(THREE.ImageBitmapLoader, FILES.map((f) => `/assets/shared/${surface}/${f}.webp`), bitmapOptions);
  const [color, normal, arm] = bitmaps.map(photoTexture);
  const { metres: size, mean } = SURFACES[surface];
  const [mu, mv] = typeof metres === "number" ? [metres, metres] : metres;
  const tu = mu / size;
  const tv = mv / size;

  const { dispose, ...material } = useMemo(() => {
    const times: [number, number] = [tu, tv];
    const normalMap = repeated(normal, times, turned);
    const armMap = repeated(arm, times, turned);
    const photo = repeated(color, times, turned, true);
    const uniforms = {
      detailMap: { value: photo },
      detailMean: { value: new THREE.Vector3(...mean) },
      detailStrength: { value: detail },
    };
    return {
      normalMap,
      // Ambient occlusion, roughness and metalness, in the red, green and blue.
      roughnessMap: armMap,
      aoMap: armMap,
      // The photo's light and dark, around its own average, so the painted colour keeps its tone.
      // It is read through the normal map's repeat, which is the same.
      onBeforeCompile: (shader: THREE.WebGLProgramParametersWithUniforms) => {
        Object.assign(shader.uniforms, uniforms);
        shader.fragmentShader = shader.fragmentShader
          .replace(
            "#include <map_pars_fragment>",
            "#include <map_pars_fragment>\nuniform sampler2D detailMap;\nuniform vec3 detailMean;\nuniform float detailStrength;",
          )
          .replace(
            "#include <map_fragment>",
            "#include <map_fragment>\ndiffuseColor.rgb *= mix(vec3(1.0), texture2D(detailMap, vNormalMapUv).rgb / detailMean, detailStrength);",
          );
      },
      customProgramCacheKey: () => "surface-detail",
      // Where the scene can find the photo, to upload it before the first frame that shows it.
      userData: { detailMap: photo },
      dispose: () => [normalMap, armMap, photo].forEach((t) => t.dispose()),
    };
  }, [color, normal, arm, tu, tv, turned, mean, detail]);

  // The copies go when this surface does; the shared images stay for the next use.
  useEffect(() => dispose, [dispose]);

  return (
    // A new material when the grain changes, since its shader takes the photo when it is built.
    <meshStandardMaterial
      key={`${tu}-${tv}-${turned}-${detail}`}
      map={map ?? null}
      normalScale={[bumps, bumps]}
      aoMapIntensity={0.8}
      {...material}
      {...rest}
    />
  );
}

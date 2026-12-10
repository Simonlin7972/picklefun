import * as THREE from "three";

/**
 * Rooms behind the windows of a facade, drawn without any geometry ("interior mapping").
 *
 * The facade texture is a grid of `cells` windows, each a pane inside a frame `frame` wide (as a
 * fraction of the cell). For every pixel of a pane the shader follows the view ray into a box room
 * behind it and shades whatever wall it hits: a bright ceiling, a dimmer back wall with desks
 * along it, side walls, a dark floor. The room slides behind the glass as the camera moves, so a
 * tower reads as floors of offices rather than a painted grid.
 *
 * Lit windows (those the emissive map lights) show the room lit; dark ones show it faintly behind
 * glass that turns glossy and reflects the sky. Rooms vary in depth and tone, and some have their
 * blinds half down. Far away, where a window is only a pixel or two, the effect fades out so the
 * grid does not shimmer.
 */
export function withInteriors(
  material: THREE.MeshStandardMaterial,
  { cells, frame = 0.125, seed = 0 }: { cells: [number, number]; frame?: number; seed?: number },
) {
  const uniforms = {
    roomCells: { value: new THREE.Vector2(...cells) },
    roomFrame: { value: frame },
    roomSeed: { value: seed },
  };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vRoomWorld;")
      .replace(
        "#include <project_vertex>",
        `#include <project_vertex>
        vec4 roomWorld = vec4( transformed, 1.0 );
        #ifdef USE_INSTANCING
          roomWorld = instanceMatrix * roomWorld;
        #endif
        vRoomWorld = ( modelMatrix * roomWorld ).xyz;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${ROOM_PARS}`)
      .replace("#include <map_fragment>", `#include <map_fragment>\n${ROOM_MAP}`)
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>\nroughnessFactor = mix( roughnessFactor, 0.08, max( roomMask * ( 1.0 - roomLit ), paneGlass ) );`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>\n${PANE_TILT}`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>\ntotalEmissiveRadiance *= mix( 1.0, roomShade, roomMask * roomLit );`);
  };
  material.customProgramCacheKey = () => "interiors";
  return material;
}

/**
 * Real curtain-wall panes are never quite flat or quite in line: each is held a hair off true,
 * so the sky they mirror breaks into a patchwork of slightly different tones from pane to pane.
 * A small random tilt per pane, on the glass only, does the same.
 */
const PANE_TILT = /* glsl */ `
#ifdef USE_MAP
{
  vec2 paneCell = floor( vMapUv * roomCells );
  vec2 tilt = vec2( roomHash( paneCell + 3.1 ), roomHash( paneCell + 7.7 ) ) - 0.5;
  normal = normalize( normal + vec3( tilt * 0.12, 0.0 ) * paneGlass * ( 1.0 - paneFar ) );
}
#endif
`;

const ROOM_PARS = /* glsl */ `
varying vec3 vRoomWorld;
uniform vec2 roomCells;
uniform float roomFrame;
uniform float roomSeed;

float roomHash( vec2 p ) {
  p = fract( p * vec2( 123.34, 456.21 ) + roomSeed * 0.137 );
  p += dot( p, p + 45.32 );
  return fract( p.x * p.y );
}

/**
 * How bright the room behind this pixel's pane is, relative to the pane's own colour:
 * x is the shade, y is 1 where the pixel is on a pane close enough to show a room.
 */
vec2 roomAt( vec2 uv, vec3 p, vec3 eye ) {
  // Every screen-space derivative first, while all pixels still run the same code.
  vec2 grid = uv * roomCells;
  vec2 footprint = fwidth( grid );
  vec3 dp1 = dFdx( p );
  vec3 dp2 = dFdy( p );
  vec2 du = vec2( dFdx( uv.x ), dFdy( uv.x ) );
  vec2 dv = vec2( dFdx( uv.y ), dFdy( uv.y ) );

  // Panes under about three pixels across show no room: too small to see, and it would shimmer.
  float near = 1.0 - smoothstep( 0.18, 0.34, max( footprint.x, footprint.y ) );
  if ( near <= 0.0 ) return vec2( 1.0, 0.0 );

  vec2 cell = floor( grid );
  vec2 inCell = fract( grid );
  vec2 pane = ( inCell - roomFrame ) / ( 1.0 - 2.0 * roomFrame );
  if ( any( lessThan( pane, vec2( 0.0 ) ) ) || any( greaterThan( pane, vec2( 1.0 ) ) ) ) return vec2( 1.0, 0.0 );

  // The surface's own directions, from how position and uv change across the screen.
  vec3 n = normalize( cross( dp1, dp2 ) );
  vec3 view = normalize( p - eye );
  if ( dot( n, view ) > 0.0 ) n = -n;
  vec3 perp2 = cross( dp2, n );
  vec3 perp1 = cross( n, dp1 );
  float det = dot( dp1, perp2 );
  if ( abs( det ) < 1e-12 ) return vec2( 1.0, 0.0 );
  // Gradients of u and v along the surface, per metre.
  vec3 gu = ( perp2 * du.x + perp1 * du.y ) / det;
  vec3 gv = ( perp2 * dv.x + perp1 * dv.y ) / det;
  float lu = length( gu );
  float lv = length( gv );
  if ( lu < 1e-9 || lv < 1e-9 ) return vec2( 1.0, 0.0 );

  // The room in metres: as wide and tall as the pane, and deeper than it is wide.
  float r = roomHash( cell );
  float r2 = roomHash( cell + 17.0 );
  float span = 1.0 - 2.0 * roomFrame;
  vec3 room = vec3( span / ( lu * roomCells.x ), span / ( lv * roomCells.y ), 0.0 );
  room.z = max( room.x, room.y ) * ( 1.4 + r * 1.6 );

  vec3 ro = vec3( pane * room.xy, 0.0 );
  vec3 rd = vec3( dot( view, gu / lu ), dot( view, gv / lv ), -dot( view, n ) );
  rd = normalize( rd );
  vec3 far = vec3( rd.x > 0.0 ? room.x : 0.0, rd.y > 0.0 ? room.y : 0.0, room.z );
  // Distance to each wall the ray heads for; a ray almost parallel to a wall reaches it far away.
  vec3 t3 = abs( far - ro ) / max( abs( rd ), vec3( 1e-5 ) );
  float t = min( min( t3.x, t3.y ), t3.z );
  vec3 hit = ro + rd * t;
  vec3 h = hit / room;

  float shade;
  if ( t == t3.z ) {
    // Back wall, with a row of desks or cabinets along its lower part, and now and then a door.
    shade = 0.95;
    if ( h.y < 0.34 ) shade = 0.42 + 0.12 * r2;
    if ( r2 > 0.6 && abs( h.x - 0.3 ) < 0.08 && h.y < 0.75 ) shade = 0.55;
  } else if ( t == t3.x ) {
    shade = 0.68 + 0.1 * r;
    if ( h.y < 0.34 ) shade *= 0.7;
  } else if ( rd.y < 0.0 ) {
    // Floor, lit more near the window.
    shade = 0.38 - 0.1 * h.z;
  } else {
    // A dim ceiling with rows of bright light panels, about every 2.4 m back from the glass.
    float panel = step( 0.78, fract( hit.z / 2.4 + 0.35 ) ) * step( abs( h.x - 0.5 ), 0.36 );
    shade = mix( 0.55, 2.6, panel );
  }
  // Light falls off deeper into the room.
  shade *= mix( 1.0, 0.72, h.z );
  shade *= 0.85 + 0.3 * r;

  // About a third of the rooms have their blinds part way down.
  float blind = r2 < 0.33 ? 0.35 + r2 * 1.6 : 2.0;
  if ( pane.y > blind ) shade = 0.92 + 0.06 * step( 0.5, fract( pane.y * 28.0 ) );

  return vec2( mix( 1.0, shade, near ), near );
}
`;

const ROOM_MAP = /* glsl */ `
#ifdef USE_MAP
  vec2 roomInfo = roomAt( vMapUv, vRoomWorld, cameraPosition );
#else
  vec2 roomInfo = vec2( 1.0, 0.0 );
#endif
float roomShade = roomInfo.x;
float roomMask = roomInfo.y;
float roomLit = 0.0;
#ifdef USE_EMISSIVEMAP
  vec3 roomGlow = texture2D( emissiveMap, vEmissiveMapUv ).rgb;
  roomLit = step( 0.04, max( max( roomGlow.r, roomGlow.g ), roomGlow.b ) );
#endif
// The glass of an unlit pane, near or far: far off, where no room shows, it is still glossy glass.
float paneGlass = 0.0;
float paneFar = 1.0;
#ifdef USE_MAP
{
  vec2 paneGrid = vMapUv * roomCells;
  vec2 paneIn = fract( paneGrid );
  float sharp = step( roomFrame, min( paneIn.x, paneIn.y ) ) * step( max( paneIn.x, paneIn.y ), 1.0 - roomFrame );
  // Where a pane is only a pixel or so, the share of the cell that is glass, so the grid does not shimmer.
  vec2 paneFoot = fwidth( paneGrid );
  float span = 1.0 - 2.0 * roomFrame;
  paneFar = smoothstep( 0.2, 0.6, max( paneFoot.x, paneFoot.y ) );
  paneGlass = mix( sharp, span * span, paneFar ) * ( 1.0 - roomLit );
}
#endif
// A lit room shows its walls in its own light; a dark one shows dimly through the glass.
diffuseColor.rgb *= mix( 1.0, mix( 0.45 + 0.4 * roomShade, roomShade, roomLit ), roomMask );
`;

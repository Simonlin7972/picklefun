/**
 * Where things in Xinyi stand in the Taipei scene, placed from their real latitude and longitude.
 *
 * The court is on the roof of a twelve-storey block about 515 m south-west of Taipei 101, among the
 * flats off Wuxing Street, looking north-east at the tower: the same side as the photographs taken
 * from the hills south of the city, with The Sky Taipei and Cathay Landmark to its left and
 * Nan Shan Plaza to its right.
 */

/** Street level, below the roof the court stands on. */
export const GROUND = -52;

/** Taipei 101, in the scene: straight ahead and a little to the left of the court. */
export const TOWER: [number, number, number] = [-47, GROUND, -514];

/** Taipei 101's own latitude and longitude, from which every other spot is measured. */
const ORIGIN = { lat: 25.03361, lon: 121.56444 };
const M_PER_LAT = 110_900;
const M_PER_LON = 100_900;

/** The court's roof on the map. */
const VIEWER = { lat: 25.03033, lon: 121.56083 };

/** The way the court looks at the tower, on the map, as a unit [east, north]. */
const AHEAD = (() => {
  const e = (ORIGIN.lon - VIEWER.lon) * M_PER_LON;
  const n = (ORIGIN.lat - VIEWER.lat) * M_PER_LAT;
  const l = Math.hypot(e, n);
  return { e: e / l, n: n / l };
})();

/** The same direction in the scene, from the court to the tower. */
const SIGHT = (() => {
  const l = Math.hypot(TOWER[0], TOWER[2]);
  return { x: TOWER[0] / l, z: TOWER[2] / l };
})();

/** A real spot's place in the scene, as [x, z], from its latitude and longitude. */
export function at(lat: number, lon: number): [number, number] {
  const e = (lon - ORIGIN.lon) * M_PER_LON;
  const n = (lat - ORIGIN.lat) * M_PER_LAT;
  const ahead = e * AHEAD.e + n * AHEAD.n;
  const right = e * AHEAD.n - n * AHEAD.e;
  return [TOWER[0] + ahead * SIGHT.x - right * SIGHT.z, TOWER[2] + ahead * SIGHT.z + right * SIGHT.x];
}

/**
 * The turn that lines a building up with Xinyi's streets, which run close to north–south and
 * east–west. Taipei 101 and its neighbours all face the grid.
 */
export const GRID_TURN = (() => {
  const x = AHEAD.e * SIGHT.x - AHEAD.n * SIGHT.z;
  const z = AHEAD.e * SIGHT.z + AHEAD.n * SIGHT.x;
  return Math.atan2(-z, x);
})();

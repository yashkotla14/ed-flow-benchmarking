import { readFileSync, writeFileSync } from "node:fs";
import { geoAlbersUsa, geoPath } from "d3-geo";
const states = JSON.parse(readFileSync("raw/states.json"));
const path = geoPath(geoAlbersUsa().scale(820).translate([360, 224])).digits(1);
const shapes = Object.entries(states).map(([code, [name, shape]]) => ({
  code,
  name,
  path: path(shape),
  point: path.centroid(shape).map(Math.round),
}));
writeFileSync(
  "src/map.json",
  JSON.stringify(shapes.sort((a, b) => a.name.localeCompare(b.name))),
);

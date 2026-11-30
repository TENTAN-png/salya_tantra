export const boundarySource = 'https://github.com/geohacker/india';
const indiaGeoJsonUrl = '/data/india_states.geojson';

type Point = [number, number];
type Ring = Point[];

interface GeoFeature {
  type: 'Feature';
  properties?: Record<string, unknown>;
  geometry: {
    type: 'Polygon' | 'MultiPolygon';
    coordinates: Ring[] | Ring[][];
  };
}

interface GeoCollection {
  type: 'FeatureCollection';
  features: GeoFeature[];
}

export const width = 640;
export const height = 600;

// Tight Equirectangular projection centered on India (lon 67..98.5, lat 6..37.5)
export function project([longitude, latitude]: Point): Point {
  const x = (longitude - 67.0) * (width / 31.5);
  const y = (37.8 - latitude) * (height / 32.0);
  return [x, y];
}

function ringToPath(ring: Ring): string {
  if (!ring.length) return '';
  return (
    'M' +
    ring
      .map((pt) => {
        const [x, y] = project(pt);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join('L') +
    'Z'
  );
}

export async function loadBoundaries() {
  const response = await fetch(indiaGeoJsonUrl);
  if (!response.ok) throw new Error('India boundary load failed');
  const data: GeoCollection = await response.json();

  return data.features.map((feat, idx) => {
    const polys =
      feat.geometry.type === 'Polygon'
        ? [feat.geometry.coordinates as Ring[]]
        : (feat.geometry.coordinates as Ring[][]);

    const path = polys
      .map((poly) => poly.map(ringToPath).join(''))
      .join('');

    const stateName =
      String(feat.properties?.NAME_1 ?? feat.properties?.st_nm ?? `State ${idx + 1}`);

    return {
      id: '356',
      key: `${stateName}-${idx}`,
      name: stateName,
      path,
    };
  });
}

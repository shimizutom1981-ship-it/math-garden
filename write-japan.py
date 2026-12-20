"""Make a compact classroom map. Requires pyshp 2.3 and Shapely 2.1.

Usage: python write-japan.py ne_10m_admin_1_states_provinces.zip
Source: Natural Earth Admin 1, 1:10m, v5.1.1, public domain.
https://naturalearth.s3.amazonaws.com/10m_cultural/ne_10m_admin_1_states_provinces.zip
https://www.naturalearthdata.com/about/terms-of-use/
"""
import json
import sys
from pathlib import Path

import shapefile
from shapely import get_parts
from shapely.geometry import Polygon, shape
from shapely.ops import polylabel

# Equirectangular at 36 degrees north. Use integral, shared boundary points.
# Only the main islands and larger neighbours are retained at this scale.
def project(lon, lat):
    return round((lon - 128) * 60), round((46 - lat) * 74)


def coordinates(poly):
    points = [project(*p) for p in poly.exterior.coords]
    return [p for i,p in enumerate(points) if not i or p != points[i-1]]


def region(code, feature):
    parts = sorted(get_parts(shape(feature)), key=lambda p: -p.area)
    # Rounding can collapse tiny bays. Repair the label polygon only.
    main = max(get_parts(Polygon(coordinates(parts[0])).buffer(0)), key=lambda p: p.area)
    center = polylabel(main, tolerance=0.5)
    path = ""
    for p in parts:
        lon, lat = p.centroid.coords[0]
        if p.area < 0.004 or (code != 47 and lat < 29.6):
            continue
        if code == 47 and not (127.1 < lon < 128.6 and 26 < lat < 27.1):
            continue
        pts = coordinates(p)
        if len(pts) > 3:
            path += "M" + " ".join(f"{x},{y}" for x,y in pts[:-1]) + "Z"
    assert path and main.is_valid, code
    return [round(center.x), round(center.y), list(map(int, main.bounds)), path]


reader = shapefile.Reader(sys.argv[1])
records = {int(r.record.iso_3166_2[3:]): r for r in reader.iterShapeRecords()
           if r.record.adm0_a3 == "JPN"}
assert set(records) == set(range(1,48))
maps = [region(i, records[i].shape) for i in range(1,48)]
header = "/* Made with Natural Earth, Admin 1 v5.1.1 (public domain). See write-japan.py. */\n"
output = "globalThis.GardenJapan=[\n" + ",\n".join(json.dumps(a) for a in maps) + "\n];\n"
Path("dist/garden-japan.js").write_text(header + output, encoding="utf-8")

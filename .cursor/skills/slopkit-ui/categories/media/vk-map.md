# vk-map

media · `packages/components/media/vk-map.js`

Interactive tile map with pan and zoom, powered by Leaflet.

## attrs
lat: num = 48.8566
lng: num = 2.3522
zoom: num = 12
tiles: osm|dark|voyager|topo = osm — Basemap tile style
height: num = 300
markers: string — JSON array of {lat, lng, label?}

## events
vk-map-click — Fired with { lat, lng } when the map is clicked

## example

<vk-map lat="48.8566" lng="2.3522" zoom="12" height="280" tiles="dark" markers='[{"lat":48.8566,"lng":2.3522,"label":"Paris"}]'></vk-map>

## mentions

src · bundle · docs(api,example,live,variants) · skill

let mapLoaded = false;

function toGeoJSONFeatures() {
  const searchableLists = document.querySelectorAll(".searchable > li");
  const groupedByCoordinate = new Map();
  for(const place of searchableLists) {
    const match =
      /:\/\/www\.openstreetmap\.org\/\?mlat=(.+)&(?:amp;)?mlon=(.+)#map/g.exec(
        place.innerHTML,
      );
    if (!match) {
      continue;
    }
    const lat = match[1];
    const lon = match[2];
    const matchTime = /datetime="(\d{4}-\d{2}-\d{2}T\d{1,2}:\d{2}.*)"/g.exec(place.innerHTML)
    const key = `${Math.round(lat * 1000)}|${Math.round(lon * 1000)}`;
    const coordinateList = groupedByCoordinate.get(key) ?? [];
    const newEntry = { html: place.innerHTML, coordinates: [lon, lat], time: matchTime?.[1] || '3000' };
    groupedByCoordinate.set(key, [...coordinateList, newEntry]);
  }
  return [...groupedByCoordinate.values()]
    .map((places) => {
      // sort by time ASC and if they are equal by the html ASC
      places.sort((a, b) => a.time.localeCompare(b.time) || a.html.localeCompare(b.html))

      return {
        type: "Feature",
        properties: { description: places.map(e=> e.html).join('<hr/>') },
        geometry: {
          type: "Point",
          coordinates: places[0].coordinates,
        },
      };
    });
}

function addMap(containerId) {
  if (mapLoaded) {
    return;
  }
  mapLoaded = true;

  document.getElementById(containerId).classList.add("loaded");

  import("/maplibre-gl.js")
    .then(() => {
      mapLoaded = true;

      const map = new maplibregl.Map({
        container: containerId,
        style: {
          version: 8,
          sources: {
            "raster-tiles": {
              type: "raster",
              tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
              tileSize: 256,
              attribution:
                'Map data &copy; <a href="https://www.openstreetmap.org/about" target="_blank">OpenStreetMap</a> contributors',
            },
          },
          layers: [
            {
              id: "simple-tiles",
              type: "raster",
              source: "raster-tiles",
              minzoom: 0,
              maxzoom: 22,
            },
          ],
        },
        center: [0, 30],
        zoom: 1.5,
      });

      const features = toGeoJSONFeatures();

      map.addControl(
        new maplibregl.NavigationControl({
          visualizePitch: true,
          visualizeRoll: true,
          showZoom: true,
          showCompass: false,
        }),
        "top-right",
      );

      const geolocate = new maplibregl.GeolocateControl({});
      map.addControl(geolocate);

      map.on("load", () => {
        map.addSource("places", {
          type: "geojson",
          data: {
            type: "FeatureCollection",
            features: features,
          },
        });

        map.addLayer({
          id: "places",
          source: "places",
          type: "circle",
          paint: {
            "circle-radius": 5,
            "circle-stroke-width": 2,
            "circle-stroke-color": "#21497a",
            "circle-color": "#3476c7",
          },
        });

        map.on("click", "places", (e) => {
          const coordinates = e.features[0].geometry.coordinates.slice();
          const description = e.features[0].properties.description;

          while (Math.abs(e.lngLat.lng - coordinates[0]) > 180) {
            coordinates[0] += e.lngLat.lng > coordinates[0] ? 360 : -360;
          }

          new maplibregl.Popup()
            .setLngLat(coordinates)
            .setHTML(description)
            .addTo(map);
        });

        map.on("mouseenter", "places", () => {
          map.getCanvas().style.cursor = "pointer";
        });

        map.on("mouseleave", "places", () => {
          map.getCanvas().style.cursor = "";
        });

        const search = document.querySelector(".search > input");
        if (search) {
          search.addEventListener("input", (event) => {
            const needle = event.target.value.toLowerCase();
            const filtered = features.filter((feature) =>
              feature.properties.description.toLowerCase().includes(needle),
            );
            map.getSource("places").setData({
              type: "FeatureCollection",
              features: filtered,
            });
          });
        }
      });
    })
    .catch((error) => {
      console.log(error);
    });
}

const init = () => {
  document.querySelector("#loadMap").addEventListener("click", (event) => {
    addMap("map");
    event.preventDefault();
  });
};

if (document.readyState !== "loading") {
  init();
} else {
  document.addEventListener("DOMContentLoaded", init);
}

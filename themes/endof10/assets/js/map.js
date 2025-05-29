let mapLoaded = false;

function toGeoJSONFeatures() {
  const searchableLists = document.querySelectorAll(".searchable > li");
  const regex =
    /:\/\/www\.openstreetmap\.org\/\?mlat=(.+)&(?:amp;)?mlon=(.+)#map/g;
  return [...searchableLists]
    .map((place) => {
      const match = regex.exec(place.innerHTML);
      if (!match) {
        return null;
      }
      return {
        type: "Feature",
        properties: {
          description: place.innerHTML,
        },
        geometry: {
          type: "Point",
          coordinates: [match[2], match[1]],
        },
      };
    })
    .filter((e) => !!e);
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

        geolocate.on("trackuserlocationend", (e) => {
          console.log("A trackuserlocationend event has occurred.", e);
        });
        geolocate.on("geolocate", (e) => {
          console.log(
            "Position is ${e.coords.latitude}x${e.coords.longitude} (${e.coords.accuracy})",
            e,
          );
        });
        geolocate.on("error", (e) => {
          console.log("An error event has occurred.", e);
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

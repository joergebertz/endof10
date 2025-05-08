let locale;
let regionNames;

let mapLoaded = false;
let mapVisible = false;

function localizeCountry(country) {
    if (!locale) {
        locale = document.querySelector("html")?.getAttribute("lang") ?? navigator.language ?? "en";
        regionNames = new Intl.DisplayNames(locale, { type: "region" });
    }

    try {
        return regionNames?.of(country) || country;
    } catch (error) {
        return country;
    }
}

function popupContentPlace(place) {
    return `
    <h2>${place.name ?? "-"}</h2>
    <p>${place.streetAddress}, ${place.postalCode} ${place.addressLocality}, ${localizeCountry(place.addressCountry)}</p>
    <p><strong>Open</strong>: ${place.openingHours}</p>
    <p><strong>Link</strong>: <a href="${place.url}">${place.url}</a></p>
    <p><strong>Email</strong>: <a href="mailto:${place.email ?? '-'}">${place.email ?? '-'}</a></p>
    `;
}

function popupContentEvent(place) {
    return `
    <h2>${place.name ?? "-"}</h2>
    <p>${place.description}</p>
    <p>${place.streetAddress}, ${place.postalCode} ${place.addressLocality}, ${localizeCountry(place.addressCountry)}</p>
    <p><strong>Start</strong>: ${place.startDate}</p>
    <p><strong>End</strong>: ${place.endDate}</p>
    <p><strong>Link</strong>: <a href="${place.url}">${place.url}</a></p>
    <p><strong>Email</strong>: <a href="mailto:${place.email ?? '-'}">${place.email ?? '-'}</a></p>
    `;
}

function toGeoJSONFeatures(places, type) {
    return places.map((place) => (
        {
            'type': 'Feature',
            'properties': {
                'description': type === "place" ? popupContentPlace(place) : popupContentEvent(place),
            },
            'geometry': {
                'type': 'Point',
                'coordinates': [place.longitude, place.latitude],
            },
        }
    ));
}

function toggleVisibility(containerId, linkId) {
    mapVisible = !mapVisible;
    const container = document.querySelector(`#${containerId}`);
    container.style.setProperty("display", mapVisible ? "block" : "none");

    const link = document.querySelector(`#${linkId}`);
    link.innerText = mapVisible ? "Hide map" : "Show map";
}

export function addMap(places, containerId, linkId, type) {
    toggleVisibility(containerId, linkId);

    if (mapLoaded) {
        return;
    }

    import('https://unpkg.com/maplibre-gl@5.5.0/dist/maplibre-gl.js').then(() => {
        mapLoaded = true;

        const map = new maplibregl.Map({
            container: containerId,
            style: {
                'version': 8,
                'sources': {
                    'raster-tiles': {
                        'type': 'raster',
                        'tiles': ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
                        'tileSize': 256,
                        'attribution':
                            'Map data &copy; <a href="https://www.openstreetmap.org/about" target="_blank">OpenStreetMap</a> contributors'
                    }
                },
                'layers': [
                    {
                        'id': 'simple-tiles',
                        'type': 'raster',
                        'source': 'raster-tiles',
                        'minzoom': 0,
                        'maxzoom': 22
                    }
                ]
            },
            center: [0, 30],
            zoom: 1.0,
        });

        const features = toGeoJSONFeatures(places, type);

        map.on("load", () => {
            map.addSource("places", {
                "type": "geojson",
                "data": {
                    "type": "FeatureCollection",
                    "features": features,
                }
            });

            map.addLayer({
                "id": "places",
                "source": "places",
                "type": "circle",
                "paint": {
                    "circle-radius": 5,
                    "circle-stroke-width": 2,
                    "circle-stroke-color": "#007cbf",
                    "circle-color": "#229edf",
                },
            });

            map.on('click', 'places', (e) => {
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

            map.on('mouseenter', 'places', () => {
                map.getCanvas().style.cursor = 'pointer';
            });

            map.on('mouseleave', 'places', () => {
                map.getCanvas().style.cursor = '';
            });

            const search = document.querySelector(".search > input");
            if (search) {
                search.addEventListener("input", (event) => {
                    const needle = event.target.value.toLowerCase();
                    const filtered = features.filter((feature) =>
                        feature.properties.description.toLowerCase().includes(needle));
                    map.getSource("places").setData({
                        "type": "FeatureCollection",
                        "features": filtered,
                    });
                });
            }
        });
    }).catch((error) => {
        console.log(error);
        toggleVisibility(containerId, linkId);
    });
}

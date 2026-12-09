<<<<<<< HEAD
const APP_VERSION = "40";
=======
const APP_VERSION = "37";
>>>>>>> 7092bfd279ca5c6d862ba355ce37049c9190a358
const CACHE_NAME = `ruta-road-guide-v${APP_VERSION}`;
const SIGN_IMAGES = [
  "ic_2_3_distance.png",
  "ic_broken_white_line.png",
  "ic_double_yellow_line.png",
  "ic_flashing_red_signal.png",
  "ic_flashing_yellow_signal.png",
  "ic_give_way_sign.png",
  "ic_green_light.png",
  "ic_no_entry_sign.png",
  "ic_no_parking_sign.png",
  "ic_no_u_turn_sign.png",
  "ic_pedestrian_crossing_sign.png",
  "ic_pedestrian_right_of_way.png",
  "ic_priority_to_the_right.png",
  "ic_red_light.png",
  "ic_road_work_sign.png",
  "ic_sharp_curve_sign.png",
  "ic_slippery_road_sign.png",
  "ic_solid_white_line.png",
  "ic_speed_limit_sign.png",
  "ic_stop_before_through_highway.png",
  "ic_stop_sign.png",
  "ic_vehicle_already_in_the_intersection.png",
  "ic_yellow_box_junction.png",
  "ic_yellow_light.png",
  "ic_zebra_crossing.png",
  "ruta_logo.png",
];
const TRANSPARENT_SIGN_IMAGES = [
  "ic_stop_sign.png",
  "ic_give_way_sign.png",
  "ic_no_entry_sign.png",
  "ic_speed_limit_sign.png",
  "ic_no_parking_sign.png",
  "ic_no_u_turn_sign.png",
  "ic_sharp_curve_sign.png",
  "ic_pedestrian_crossing_sign.png",
  "ic_road_work_sign.png",
  "ic_slippery_road_sign.png",
  "ic_double_yellow_line.png",
  "ic_solid_white_line.png",
  "ic_broken_white_line.png",
  "ic_yellow_box_junction.png",
  "ic_zebra_crossing.png",
  "ic_flashing_red_signal.png",
  "ic_flashing_yellow_signal.png",
];
const APP_FILES = [
  "./",
  "./index.html",
  `./style.css?v=${APP_VERSION}`,
  `./script.js?v=${APP_VERSION}`,
  "./question-bank.js",
  "./manifest.json",
  "./road%20signs%20bg.png",
  ...SIGN_IMAGES.map((image) => `./pics%20for%20Ruta%20Web%20App/${image}`),
  ...TRANSPARENT_SIGN_IMAGES.map((image) => `./pics%20for%20Ruta%20Web%20App/transparent/${image}`),
];
const APP_FILE_PATHS = new Set(
  APP_FILES.map((file) => new URL(file, self.registration.scope).pathname),
);

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_FILES))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => Promise.all(
        cacheNames
          .filter((cacheName) => cacheName.startsWith("ruta-road-guide-") && cacheName !== CACHE_NAME)
          .map((cacheName) => caches.delete(cacheName)),
      ))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const requestUrl = new URL(event.request.url);
  if (event.request.method !== "GET" || requestUrl.origin !== self.location.origin) return;
  if (!APP_FILE_PATHS.has(requestUrl.pathname)) return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response.ok) {
          const responseCopy = response.clone();
          event.waitUntil(
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, responseCopy)),
          );
        }
        return response;
      })
      .catch((networkError) => caches.match(event.request).then((cachedResponse) => {
        if (cachedResponse) return cachedResponse;
        throw networkError;
      })),
  );
});

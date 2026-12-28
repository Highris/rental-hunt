import { useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, Polyline, Circle, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./RentalMap.css";

const NAIROBI = [-1.286389, 36.817223];

const homeIcon = L.divIcon({
  className: "rh-pin",
  html: `<div class="rh-pin-home"><svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M4 11l8-7 8 7" stroke="white" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 10v9h12v-9" stroke="white" stroke-width="2.4" stroke-linejoin="round"/></svg></div>`,
  iconSize: [40, 48],
  iconAnchor: [20, 46],
});

function makeUserIcon(heading, navigating) {
  if (!navigating || heading == null || Number.isNaN(heading)) {
    return L.divIcon({ className: "rh-pin", html: `<div class="rh-pin-user"></div>`, iconSize: [22, 22], iconAnchor: [11, 11] });
  }
  return L.divIcon({
    className: "rh-pin",
    html: `<div class="rh-arrow" style="transform: rotate(${heading}deg)">
      <svg width="34" height="34" viewBox="0 0 34 34"><path d="M17 3 L27 29 L17 23 L7 29 Z" fill="#2b63c9" stroke="white" stroke-width="2.5" stroke-linejoin="round"/></svg>
    </div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
  });
}

/** Moves the map so everything fits. Used before navigation starts. */
function FitToContent({ points, signal, enabled }) {
  const map = useMap();
  const key = JSON.stringify(points);

  useEffect(() => {
    if (!enabled || points.length === 0) return;
    if (points.length === 1) map.setView(points[0], 15);
    else map.fitBounds(points, { padding: [40, 40] });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, key, signal, enabled]);

  return null;
}

/** Keeps you in the middle of the map while navigating. */
/** Keeps you centred, but lets go the moment you drag the map yourself. */
function FollowPoint({ point, enabled, recenterSignal, onUserPan }) {
  const map = useMap();
  const lat = point?.[0];
  const lng = point?.[1];
  const ignoreNext = useRef(false);

  useEffect(() => {
    function handleDragStart() {
      if (!ignoreNext.current) onUserPan?.();
    }
    map.on("dragstart", handleDragStart);
    return () => map.off("dragstart", handleDragStart);
  }, [map, onUserPan]);

  useEffect(() => {
    if (!enabled || lat == null) return;
    ignoreNext.current = true;
    const zoom = map.getZoom() < 16 ? 17 : map.getZoom();
    map.setView([lat, lng], zoom, { animate: true, duration: 0.6 });
    const timer = setTimeout(() => {
      ignoreNext.current = false;
    }, 700);
    return () => clearTimeout(timer);
  }, [map, enabled, lat, lng, recenterSignal]);

  return null;
}

export default function RentalMap({
  home,
  user,
  path,
  travelledPath,
  accuracyMeters,
  heading,
  navigating = false,
  follow = false,
  onUserPan,
  height = 320,
  interactive = true,
  recenterSignal = 0,
}) {
  const center = home ? [home.lat, home.lng] : NAIROBI;
  const fitPoints = path?.length
    ? path
    : [home && [home.lat, home.lng], user && [user.lat, user.lng]].filter(Boolean);
  const userPoint = user ? [user.lat, user.lng] : null;

  return (
    <div className="rental-map" style={{ height }}>
      <MapContainer
        center={center}
        zoom={15}
        scrollWheelZoom={interactive}
        dragging={interactive}
        zoomControl={false}
        doubleClickZoom={interactive}
        touchZoom={interactive}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {travelledPath?.length > 1 && (
          <Polyline positions={travelledPath} pathOptions={{ color: "#9aa5b4", weight: 6, opacity: 0.8 }} />
        )}

        {path?.length > 1 && (
          <>
            <Polyline positions={path} pathOptions={{ color: "#0a1220", weight: 11, opacity: 0.18 }} />
            <Polyline positions={path} pathOptions={{ color: "#1c7a44", weight: 6, opacity: 0.95 }} />
          </>
        )}

        {userPoint && accuracyMeters > 0 && (
          <Circle
            center={userPoint}
            radius={accuracyMeters}
            pathOptions={{ color: "#2b63c9", weight: 1, fillColor: "#2b63c9", fillOpacity: 0.1 }}
          />
        )}

        {home && <Marker position={[home.lat, home.lng]} icon={homeIcon} />}
        {userPoint && <Marker position={userPoint} icon={makeUserIcon(heading, navigating)} />}
        <FitToContent points={fitPoints} signal={recenterSignal} enabled={!follow} />
        <FollowPoint point={userPoint} enabled={follow} recenterSignal={recenterSignal} onUserPan={onUserPan} />
      </MapContainer>
    </div>
  );
}
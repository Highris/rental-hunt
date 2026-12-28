import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api } from "../lib/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useWatchPosition } from "./useWatchPosition.js";
import { useVoiceGuidance } from "./useVoiceGuidance.js";
import { cumulativeDistances, headingAlongPath, metersBetween, nearestOnPath, spokenDistance } from "../utils/navigation.js";

// When to speak, and when to decide you've left the route.
const SETTINGS = {
  driving: { farSpeak: 400, nearSpeak: 80, offRoute: 60 },
  walking: { farSpeak: 100, nearSpeak: 25, offRoute: 35 },
};
const ARRIVED_METERS = 35;
const OFF_ROUTE_FIXES = 3; // ignore one bad GPS reading
const REROUTE_GAP_MS = 20000; // don't ask for a new route too often

export function useNavigation({ propertyId, home, open, navigating, mode }) {
  const { token } = useAuth();
  const { position, status: geoStatus, error: geoError } = useWatchPosition(open);
  const voice = useVoiceGuidance();

  const [route, setRoute] = useState(null);
  const [routing, setRouting] = useState(false);
  const [routeError, setRouteError] = useState(null);
  const [rerouting, setRerouting] = useState(false);
  const [arrived, setArrived] = useState(false);

  const lastRouteAt = useRef(0);
  const offRouteFixes = useRef(0);
  const spokenKeys = useRef(new Set());
  const startSpoken = useRef(false);

  const fetchRoute = useCallback(
    async (from, isReroute = false) => {
      isReroute ? setRerouting(true) : setRouting(true);
      setRouteError(null);
      lastRouteAt.current = Date.now();

      try {
          const query = new URLSearchParams({
          propertyId,
          from: `${from.latitude.toFixed(5)},${from.longitude.toFixed(5)}`,
          mode,
          alternatives: String(!isReroute),
        });
        const data = await api.get(`/directions?${query}`, token);
        setRoute(data);
        spokenKeys.current.clear();
        if (isReroute) voice.speak("New route found.", { interrupt: true });
      } catch (err) {
        setRouteError(err.message);
        if (isReroute) setRoute(null);
      } finally {
        setRouting(false);
        setRerouting(false);
      }
    },
    [propertyId, mode, token, voice]
  );

  // Get the first route once we know where the person is.
  useEffect(() => {
    if (!open || !position || route || routing || routeError) return;
    fetchRoute(position);
  }, [open, position, route, routing, routeError, fetchRoute]);

  // Changing between Drive and Walk means a fresh route.
  useEffect(() => {
    setRoute(null);
    setRouteError(null);
    setArrived(false);
    spokenKeys.current.clear();
    startSpoken.current = false;
  }, [mode]);

  // Forget everything when the sheet closes.
  useEffect(() => {
    if (open) return;
    setRoute(null);
    setRouteError(null);
    setArrived(false);
    spokenKeys.current.clear();
    startSpoken.current = false;
    offRouteFixes.current = 0;
    voice.stop();
  }, [open, voice]);

  const cum = useMemo(() => (route?.path?.length ? cumulativeDistances(route.path) : null), [route]);

  /** Where we are on the route right now. */
  const progress = useMemo(() => {
    if (!route?.path?.length || !cum || !position) return null;

    const point = [position.latitude, position.longitude];
    const near = nearestOnPath(route.path, point);
    if (!near) return null;

    const travelled = cum[near.index] + metersBetween(route.path[near.index], near.snapped);
    const total = cum[cum.length - 1];
    const remaining = Math.max(0, total - travelled);

    // Work out which turn is next.
    let stepIndex = route.steps.findIndex((s) => s.wayPoints && near.index <= s.wayPoints[1]);
    if (stepIndex === -1) stepIndex = route.steps.length - 1;
    const step = route.steps[stepIndex] || null;

    const metersToTurn = step?.wayPoints ? Math.max(0, cum[step.wayPoints[1]] - travelled) : null;

    // Time left, scaled by how far is left.
    const secondsLeft = total > 0 ? route.durationSeconds * (remaining / total) : 0;

    return {
      snapped: near.snapped,
      offRouteMeters: near.distanceMeters,
      pathIndex: near.index,
      routeHeading: headingAlongPath(route.path, near.index),
      travelledPath: [...route.path.slice(0, near.index + 1), near.snapped],
      remainingPath: [near.snapped, ...route.path.slice(near.index + 1)],
      remainingMeters: remaining,
      remainingSeconds: secondsLeft,
      step,
      stepIndex,
      metersToTurn,
      metersToHome: metersBetween(point, [home.lat, home.lng]),
    };
  }, [route, cum, position, home]);

  // Ask for a new route if the person has clearly left this one.
  useEffect(() => {
    if (!navigating || !progress || rerouting || arrived) return;

    const limit = SETTINGS[mode].offRoute;
    if (progress.offRouteMeters > limit) {
      offRouteFixes.current += 1;
      if (offRouteFixes.current >= OFF_ROUTE_FIXES && Date.now() - lastRouteAt.current > REROUTE_GAP_MS) {
        offRouteFixes.current = 0;
        voice.speak("Off route. Finding a new way.", { interrupt: true });
        fetchRoute(position, true);
      }
    } else {
      offRouteFixes.current = 0;
    }
  }, [navigating, progress, mode, rerouting, arrived, position, fetchRoute, voice]);

  // Speak the turns.
  useEffect(() => {
    if (!navigating || !progress || arrived) return;

    if (!startSpoken.current) {
      startSpoken.current = true;
      voice.speak(`Starting navigation. ${progress.step?.instruction || ""}`);
      return;
    }

    const { step, stepIndex, metersToTurn } = progress;
    if (!step || metersToTurn == null) return;

    const { farSpeak, nearSpeak } = SETTINGS[mode];
    const farKey = `${stepIndex}-far`;
    const nearKey = `${stepIndex}-near`;

    if (metersToTurn <= nearSpeak && !spokenKeys.current.has(nearKey)) {
      spokenKeys.current.add(nearKey);
      spokenKeys.current.add(farKey); // too late for the early warning now
      voice.speak(step.instruction, { interrupt: true });
    } else if (metersToTurn <= farSpeak && !spokenKeys.current.has(farKey)) {
      spokenKeys.current.add(farKey);
      voice.speak(`In ${spokenDistance(metersToTurn)}, ${step.instruction}`);
    }
  }, [navigating, progress, mode, arrived, voice]);

  // Say we've arrived.
  useEffect(() => {
    if (!navigating || arrived || !progress) return;
    if (progress.metersToHome <= ARRIVED_METERS) {
      setArrived(true);
      voice.speak("You have arrived at the property.", { interrupt: true });
    }
  }, [navigating, progress, arrived, voice]);

  const retry = useCallback(() => {
    setRouteError(null);
    setRoute(null);
  }, []);

  return { position, geoStatus, geoError, route, progress, routing, rerouting, routeError, arrived, retry, voice };
}
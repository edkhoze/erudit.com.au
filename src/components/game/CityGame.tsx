"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Game, HudState, NearDoor } from "./engine";
import { COLS, PLACE_INFO, PLACE_ORDER, ROWS, SERVICE_INFO, SERVICE_ORDER, type PlaceId, type ServiceId, type Town } from "./map";
import { drawMap, drawTownBase } from "./minimap";
import { placeContent, type PostSummary } from "./content";
import { SECTIONS, SERVICES, TOUR } from "@/content/site";

const PIXEL_FONT = { fontFamily: "var(--font-pixel), monospace" };

function subscribeCoarse(cb: () => void) {
  const mq = window.matchMedia("(pointer: coarse)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
const getCoarse = () => window.matchMedia("(pointer: coarse)").matches;
const getCoarseServer = () => false;

const doorLabel = (d: NearDoor) =>
  d.service ? `${SERVICE_INFO[d.service].name} stall` : PLACE_INFO[d.place].name;

export function CityGame({ posts }: { posts: PostSummary[] }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const areaRef = useRef<string>("");
  const pausedRef = useRef(true);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [game, setGame] = useState<Game | null>(null);
  const [started, setStarted] = useState(false);
  const [hud, setHud] = useState<HudState | null>(null);
  const [open, setOpen] = useState<NearDoor | null>(null);
  const [mapOpen, setMapOpen] = useState(false);
  const [visited, setVisited] = useState<PlaceId[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [touchSeen, setTouchSeen] = useState(false);
  const coarse = useSyncExternalStore(subscribeCoarse, getCoarse, getCoarseServer);
  const touch = coarse || touchSeen;

  // Start the engine (three.js is loaded only on this page).
  useEffect(() => {
    let cancelled = false;
    let instance: Game | null = null;
    import("./engine")
      .then(({ createGame }) => {
        if (cancelled || !containerRef.current) return;
        const font = rootRef.current ? getComputedStyle(rootRef.current).getPropertyValue("--font-pixel") : "";
        instance = createGame(containerRef.current, {
          font,
          onHud: (state) => {
            setHud(state);
            if (state.area !== areaRef.current) {
              const first = areaRef.current === "";
              areaRef.current = state.area;
              if (!first) {
                setToast(state.area);
                if (toastTimer.current) clearTimeout(toastTimer.current);
                toastTimer.current = setTimeout(() => setToast(null), 2200);
              }
            }
          },
          onEnter: (door) => {
            setOpen(door);
            setVisited((v) => (v.includes(door.place) ? v : [...v, door.place]));
          },
        });
        instance.setPaused(pausedRef.current);
        setGame(instance);
        // Handle for poking at the game from the console during development.
        if (process.env.NODE_ENV === "development") (window as unknown as { __game?: Game }).__game = instance;
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
      instance?.destroy();
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  // Pause the game whenever something is open over it.
  const paused = !started || open !== null || mapOpen;
  useEffect(() => {
    pausedRef.current = paused;
    game?.setPaused(paused);
  }, [paused, game]);

  useEffect(() => {
    game?.setVisited(visited);
  }, [visited, game]);

  const closePlace = useCallback(() => {
    setOpen(null);
    // Point the guide at the next place not seen yet.
    if (!game || !hud) return;
    const current = hud.target;
    if (current && !visited.includes(current)) return;
    game.setTarget(PLACE_ORDER.find((id) => !visited.includes(id)) ?? null);
  }, [game, hud, visited]);

  // Start walking. A link such as /play?visit=market&service=cloud puts the visitor at that place
  // and opens it straight away.
  const start = useCallback(() => {
    setStarted(true);
    const params = new URLSearchParams(window.location.search);
    const place = params.get("visit") as PlaceId | null;
    if (!place || !PLACE_ORDER.includes(place)) return;
    const param = params.get("service") as ServiceId | null;
    const service = param && SERVICE_ORDER.includes(param) ? param : undefined;
    // Stand the visitor at that place, so closing the panel leaves them there, not at the start.
    game?.placeAt(place, service);
    setOpen({ place, service });
    setVisited((v) => (v.includes(place) ? v : [...v, place]));
  }, [game]);

  const chooseTarget = useCallback(
    (id: PlaceId) => {
      game?.setTarget(id);
      setMapOpen(false);
    },
    [game],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (open) closePlace();
        setMapOpen(false);
      } else if ((e.key === "m" || e.key === "M") && started && !open) {
        setMapOpen((m) => !m);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, started, closePlace]);

  const content = open ? placeContent(open.place, posts, open.service) : null;
  const target = hud?.target ? PLACE_INFO[hud.target] : null;

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-[100] touch-none select-none overflow-hidden bg-[#1f5f7e] text-[#f4efe6]"
      onPointerDown={(e) => {
        if (e.pointerType === "touch" && !touchSeen) setTouchSeen(true);
      }}
    >
      <div ref={containerRef} className="absolute inset-0" aria-hidden="true" />

      {/* Top-left: name, area, way out */}
      <div className="pointer-events-none absolute left-3 top-3 sm:left-4 sm:top-4">
        <div className="pointer-events-auto flex flex-col gap-1 rounded-md bg-[#15171c]/85 px-3 py-2">
          <span className="text-lg font-bold tracking-wide" style={PIXEL_FONT}>
            Erudit
          </span>
          {hud && (
            <span className="text-[11px] text-[#c9c3b8]" style={PIXEL_FONT}>
              {hud.area}
            </span>
          )}
          <Link href="/" className="pt-1 text-xs font-semibold text-[#f2b54a] hover:text-[#ffd58a]">
            Skip to the website →
          </Link>
        </div>
      </div>

      {/* Top-right: minimap and what's next */}
      {game && started && (
        <div
          className="absolute right-3 top-3 flex flex-col items-stretch gap-1 sm:right-4 sm:top-4"
          style={{ width: (touch ? 132 : 180) + 4 }}
        >
          <button
            type="button"
            onClick={() => setMapOpen(true)}
            className="overflow-hidden rounded-md border-2 border-[#15171c] bg-[#15171c] shadow-lg"
            aria-label="Open the map"
          >
            <MapCanvas game={game} town={game.town} width={touch ? 132 : 180} target={hud?.target ?? null} visited={visited} />
          </button>
          <div className="rounded-md bg-[#15171c]/85 px-2 py-1.5 text-[10px] leading-snug" style={PIXEL_FONT}>
            {target ? (
              <>
                <span className="text-[#a7a296]">Next: </span>
                <span style={{ color: target.color }}>{target.section}</span>
                <span className="text-[#a7a296]"> · {hud?.distance} m</span>
              </>
            ) : (
              <span className="text-[#6cc04a]">You&apos;ve seen it all. Say hello!</span>
            )}
            <br />
            <span className="text-[#a7a296]">
              {visited.length} of {PLACE_ORDER.length} visited
            </span>
          </div>
        </div>
      )}

      {/* Area name when you walk into a new one */}
      {toast && started && (
        <div className="pointer-events-none absolute inset-x-0 top-24 flex justify-center">
          <span className="rounded bg-[#15171c]/80 px-4 py-2 text-sm text-[#f2b54a]" style={PIXEL_FONT}>
            {toast}
          </span>
        </div>
      )}

      {/* Enter prompt (keyboard and mouse) */}
      {started && !touch && hud?.near && !open && !mapOpen && (
        <div className="absolute inset-x-0 bottom-16 flex justify-center">
          <button
            type="button"
            onClick={() => game?.action()}
            className="flex items-center gap-3 rounded-md bg-[#f4efe6] px-4 py-3 text-sm text-[#15171c] shadow-lg"
            style={PIXEL_FONT}
          >
            <kbd className="rounded bg-[#15171c] px-2 py-0.5 text-[#f4efe6]">E</kbd>
            Enter {doorLabel(hud.near)}
          </button>
        </div>
      )}

      {/* Controls hint (keyboard) */}
      {started && !touch && (
        <div
          className="pointer-events-none absolute bottom-3 left-3 rounded bg-[#15171c]/80 px-3 py-2 text-[10px] text-[#c9c3b8]"
          style={PIXEL_FONT}
        >
          Arrows/WASD walk · E enter · M map
        </div>
      )}

      {/* Touch controls */}
      {started && touch && !open && !mapOpen && (
        <>
          <Joystick onChange={(x, y) => game?.setStick(x, y)} />
          {hud?.near && (
            <button
              type="button"
              onClick={() => game?.action()}
              className="absolute bottom-8 right-6 flex h-24 w-24 items-center justify-center rounded-full bg-[#f4efe6] px-3 text-center text-[11px] leading-tight text-[#15171c] shadow-lg"
              style={PIXEL_FONT}
            >
              Enter {hud.near.service ? SERVICE_INFO[hud.near.service].short : PLACE_INFO[hud.near.place].name}
            </button>
          )}
        </>
      )}

      {/* Start screen */}
      {!started && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#15171c]/75 p-6">
          <div className="flex max-w-md flex-col gap-5 rounded-lg border border-[#3a3f4b] bg-[#1e2129] p-6 sm:p-8">
            <span className="text-xs text-[#a7a296]" style={PIXEL_FONT}>
              Prototype v0.2
            </span>
            <h1 className="text-3xl font-bold" style={PIXEL_FONT}>
              Erudit
            </h1>
            <p className="leading-relaxed text-[#d8d3c8]">
              You&apos;re the client. Take a walk around town to find out who we are, what makes us different, what we
              do, and what we&apos;re writing about.
            </p>
            <ul className="flex flex-col gap-1.5 text-sm text-[#d8d3c8]">
              {PLACE_ORDER.map((id, i) => (
                <li key={id} className="flex items-center gap-2">
                  <span
                    className="flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold text-[#15171c]"
                    style={{ background: PLACE_INFO[id].color }}
                  >
                    {i + 1}
                  </span>
                  {PLACE_INFO[id].section}
                  <span className="text-[#a7a296]">· {PLACE_INFO[id].name}</span>
                </li>
              ))}
            </ul>
            <p className="text-[11px] leading-relaxed text-[#a7a296]" style={PIXEL_FONT}>
              {touch
                ? "Drag the stick to walk. Follow the arrows, then tap Enter."
                : "Arrows or WASD to walk. Follow the arrows, then press E to go in."}
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                autoFocus
                disabled={!hud}
                onClick={start}
                className="flex h-12 items-center rounded-md bg-[#f2b54a] px-5 font-semibold text-[#1a1d24] disabled:opacity-50"
              >
                {hud ? "Start walking" : failed ? "Couldn't load the game" : "Loading…"}
              </button>
              <Link
                href="/"
                className="flex h-12 items-center rounded-md border border-[#4a4f5e] px-5 font-semibold text-[#f4efe6]"
              >
                Skip to the website
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Full map */}
      {mapOpen && game && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Map"
          className="absolute inset-0 flex items-center justify-center bg-[#15171c]/75 p-4"
          onClick={() => setMapOpen(false)}
        >
          <div
            className="flex max-h-full w-full max-w-2xl flex-col gap-3 overflow-y-auto rounded-lg border border-[#3a3f4b] bg-[#1e2129] p-4 touch-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm" style={PIXEL_FONT}>
                Map · pick where to go
              </span>
              <button
                type="button"
                autoFocus
                onClick={() => setMapOpen(false)}
                className="h-10 rounded-md border border-[#4a4f5e] px-3 text-sm"
              >
                Close
              </button>
            </div>
            <FullMap game={game} target={hud?.target ?? null} visited={visited} onPick={chooseTarget} />
            <div className="grid gap-2 sm:grid-cols-2">
              {PLACE_ORDER.map((id, i) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => chooseTarget(id)}
                  className="flex h-12 items-center gap-3 rounded-md px-3 text-left hover:bg-[#2a2e39]"
                  style={id === hud?.target ? { outline: `2px solid ${PLACE_INFO[id].color}` } : undefined}
                >
                  <span
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-[#15171c]"
                    style={{ background: PLACE_INFO[id].color }}
                  >
                    {visited.includes(id) ? "✓" : i + 1}
                  </span>
                  <span className="flex flex-col leading-tight">
                    <span className="text-sm font-semibold">{PLACE_INFO[id].section}</span>
                    <span className="text-xs text-[#a7a296]">{PLACE_INFO[id].name}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Place content */}
      {content && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="place-title"
          className="absolute inset-0 flex items-end justify-center bg-[#15171c]/60 p-3 sm:items-center sm:p-6"
        >
          <div className="flex max-h-[85vh] w-full max-w-lg flex-col gap-4 overflow-y-auto rounded-lg border border-[#3a3f4b] bg-[#1e2129] p-6 touch-auto">
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-col gap-1">
                <span className="inline-flex items-center gap-2 text-[11px] text-[#e6e1d6]" style={PIXEL_FONT}>
                  {/* The place colour as a marker: as text it is too faint on the dark panel. */}
                  <span aria-hidden="true" className="h-2.5 w-2.5 rounded-sm" style={{ background: PLACE_INFO[open!.place].color }} />
                  {content.section}
                </span>
                <h2 id="place-title" className="text-2xl font-bold">
                  {content.title}
                </h2>
              </div>
              <button
                type="button"
                autoFocus
                onClick={closePlace}
                className="h-10 shrink-0 rounded-md border border-[#4a4f5e] px-3 text-sm"
              >
                Back outside
              </button>
            </div>
            {content.body}
            {open && open.place !== "news" && (
              <Link
                href={
                  open.service ? `${SECTIONS[open.place].path}#${SERVICES[open.service].slug}` : SECTIONS[open.place].path
                }
                className="text-sm text-[#f2b54a] underline underline-offset-4 hover:text-[#ffd58a]"
              >
                {TOUR.openAsPage}
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/** Live map canvas: redraws from the game state about 20 times a second. */
function MapCanvas({
  game,
  town,
  width,
  target,
  visited,
  badge,
}: {
  game: Game;
  town: Town;
  width: number;
  target: PlaceId | null;
  visited: PlaceId[];
  badge?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const height = Math.round((width * ROWS) / COLS);
  const stateRef = useRef({ target, visited });
  useEffect(() => {
    stateRef.current = { target, visited };
  }, [target, visited]);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const base = drawTownBase(town, 8);
    let raf = 0;
    let lastDraw = 0;
    const start = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - lastDraw < 50) return;
      lastDraw = now;
      drawMap(ctx, base, town, width, height, {
        player: game.getPlayer(),
        target: stateRef.current.target,
        visited: stateRef.current.visited,
        time: (now - start) / 1000,
        badge: badge ?? Math.max(5, width / 30),
      });
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [game, town, width, height, badge]);

  return <canvas ref={ref} style={{ width, height, display: "block" }} />;
}

/** The big map: the same drawing, sized to the dialog, with clickable places. */
function FullMap({
  game,
  target,
  visited,
  onPick,
}: {
  game: Game;
  target: PlaceId | null;
  visited: PlaceId[];
  onPick: (id: PlaceId) => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth;
      const maxH = window.innerHeight * 0.55;
      setWidth(Math.floor(Math.min(w, (maxH * COLS) / ROWS)));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const town = game.town;
  const s = width / (COLS * 4);
  return (
    <div ref={wrapRef} className="flex w-full justify-center">
      {width > 0 && (
        <div className="relative" style={{ width }}>
          <MapCanvas game={game} town={town} width={width} target={target} visited={visited} badge={Math.max(8, width / 45)} />
          {town.places.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onPick(p.id)}
              className="absolute -translate-x-1/2 translate-y-3 whitespace-nowrap rounded bg-[#15171c]/90 px-2 py-1 text-[10px] font-semibold"
              style={{ left: p.x * s, top: p.z * s, color: PLACE_INFO[p.id].color }}
              tabIndex={-1}
            >
              {PLACE_INFO[p.id].section}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Joystick({ onChange }: { onChange: (x: number, y: number) => void }) {
  const baseRef = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const pointerId = useRef<number | null>(null);
  const R = 56;

  const update = (clientX: number, clientY: number) => {
    const el = baseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    let dx = clientX - (rect.left + rect.width / 2);
    let dy = clientY - (rect.top + rect.height / 2);
    const len = Math.hypot(dx, dy);
    if (len > R) {
      dx = (dx / len) * R;
      dy = (dy / len) * R;
    }
    setKnob({ x: dx, y: dy });
    onChange(dx / R, dy / R);
  };

  const end = () => {
    pointerId.current = null;
    setKnob({ x: 0, y: 0 });
    onChange(0, 0);
  };

  return (
    <div
      ref={baseRef}
      className="absolute bottom-8 left-6 h-36 w-36 rounded-full border-2 border-[#f4efe6]/40 bg-[#15171c]/50"
      onPointerDown={(e) => {
        pointerId.current = e.pointerId;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Capture can fail for synthetic events; dragging still works without it.
        }
        update(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (pointerId.current === e.pointerId) update(e.clientX, e.clientY);
      }}
      onPointerUp={end}
      onPointerCancel={end}
      role="presentation"
    >
      <div
        className="absolute left-1/2 top-1/2 h-14 w-14 rounded-full bg-[#ffc83d]/90"
        style={{ transform: `translate(calc(-50% + ${knob.x}px), calc(-50% + ${knob.y}px))` }}
      />
    </div>
  );
}

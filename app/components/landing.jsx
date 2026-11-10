"use client";

import { vessels, watch } from "../lib/fleet";
import { AuthActions } from "./auth-actions";

const tracks = [
  { name: "Sable Current", lane: "Rotterdam → Halifax", delay: "0s", speed: "ship" },
  { name: "Night Relay", lane: "Bergen → Boston", delay: "-6s", speed: "ship-fast" },
  { name: "Ochre Route", lane: "Casablanca → Norfolk", delay: "-11s", speed: "ship-slow" },
];

export function Landing() {
  const inbound = vessels.filter((vessel) => vessel.status !== "Berthed").length;
  const berthed = vessels.filter((vessel) => vessel.status === "Berthed").length;

  return (
    <main className="grain chart-grid relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute -left-24 top-24 h-72 w-72 rounded-full bg-tide/10 blur-3xl" />
      <div className="pointer-events-none absolute right-0 top-0 h-96 w-96 rounded-full bg-signal/5 blur-3xl" />

      <header className="relative mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-6 sm:px-8">
        <div className="flex items-center gap-3">
          <Mark />
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-signal">Halyard</p>
            <p className="text-sm text-mist">Night desk</p>
          </div>
        </div>
        <AuthActions />
      </header>

      <section className="relative mx-auto grid w-full max-w-6xl gap-12 px-5 pb-16 pt-8 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:pt-16">
        <div className="rise">
          <p className="font-mono text-xs uppercase tracking-[0.32em] text-mist">
            {watch.desk} · {watch.tide}
          </p>
          <h1 className="mt-5 max-w-xl font-display text-5xl leading-[0.95] text-foam sm:text-7xl">
            The harbor keeps moving after dark.
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-mist">
            Halyard is the watch desk for inbound lanes, berth windows, and the night ledger.
            One board. Every vessel that still owes you a light.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <AuthActions compact />
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-mist">
              Wind {watch.wind} · Vis {watch.visibility}
            </p>
          </div>
          <dl className="mt-12 grid max-w-lg grid-cols-3 gap-4 border-t border-line pt-6">
            <Stat label="Inbound" value={String(inbound).padStart(2, "0")} />
            <Stat label="Berthed" value={String(berthed).padStart(2, "0")} />
            <Stat label="On window" value="96%" />
          </dl>
        </div>

        <div className="rise rise-late rounded-3xl border border-line bg-ink-2/80 p-5 shadow-[0_30px_80px_rgba(0,0,0,0.35)] backdrop-blur">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-mist">Approach board</p>
            <span className="inline-flex items-center gap-2 font-mono text-[11px] text-signal">
              <span className="h-1.5 w-1.5 rounded-full bg-signal" />
              Live watch
            </span>
          </div>
          <div className="mt-6 space-y-5">
            {tracks.map((track) => (
              <div key={track.name} className="overflow-hidden rounded-2xl border border-line bg-ink/70">
                <div className="flex items-center justify-between px-4 py-3">
                  <p className="text-sm">{track.name}</p>
                  <p className="font-mono text-[11px] text-mist">{track.lane}</p>
                </div>
                <div className="relative h-10 border-t border-line">
                  <div
                    className={`ship ${track.speed} absolute top-1/2 flex -translate-y-1/2 items-center gap-2`}
                    style={{ animationDelay: track.delay }}
                  >
                    <span className="h-px w-10 bg-signal/70" />
                    <span className="h-2 w-2 rotate-45 bg-signal" />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <ul className="mt-6 divide-y divide-line border-t border-line">
            {vessels.slice(0, 4).map((vessel) => (
              <li key={vessel.id} className="flex items-center justify-between py-3 text-sm">
                <span>
                  <span className="font-mono text-[11px] text-mist">{vessel.id}</span>
                  <span className="ml-3">{vessel.name}</span>
                </span>
                <Status status={vessel.status} />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}

function Mark() {
  return (
    <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">
      <rect x="1" y="1" width="34" height="34" rx="10" fill="#10201a" stroke="rgba(231,242,234,0.2)" />
      <path d="M8 24 V12 h6.5 c3.4 0 5.2 1.6 5.2 4.1 0 2.6-1.9 4.2-5.3 4.2 H12 V24 H8Zm4-7.2 h2.2 c1.4 0 2.1-.6 2.1-1.6s-.7-1.6-2.1-1.6H12v3.2Z" fill="#d6ff4a" />
      <path d="M22 24 V12 h4 v12 h-4Z" fill="#e7f2ea" />
    </svg>
  );
}

function Stat({ label, value }) {
  return (
    <div>
      <dt className="font-mono text-[11px] uppercase tracking-[0.18em] text-mist">{label}</dt>
      <dd className="mt-1 font-display text-3xl">{value}</dd>
    </div>
  );
}

export function Status({ status }) {
  const tone =
    status === "Delayed" || status === "Due"
      ? "text-copper"
      : status === "Tight" || status === "Review"
        ? "text-tide"
        : status === "Berthed"
          ? "text-foam"
          : "text-signal";

  return <span className={`font-mono text-[11px] uppercase tracking-[0.16em] ${tone}`}>{status}</span>;
}

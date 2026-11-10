"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import { berths, lanes, ledger, money, vessels, watch } from "../lib/fleet";
import { Status } from "./landing";

const desks = ["Overview", "Lanes", "Berths", "Ledger"];

export function Console() {
  const [desk, setDesk] = useState("Overview");
  const [lane, setLane] = useState("All lanes");
  const [query, setQuery] = useState("");
  const [note, setNote] = useState("Hold B3 for the copper delay. Pilot is already on the tide.");
  const [selected, setSelected] = useState(vessels[0].id);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return vessels.filter((vessel) => {
      const laneMatch = lane === "All lanes" || vessel.lane === lane;
      const text = `${vessel.name} ${vessel.id} ${vessel.from} ${vessel.to} ${vessel.cargo}`.toLowerCase();
      return laneMatch && (!needle || text.includes(needle));
    });
  }, [lane, query]);

  const active = vessels.find((vessel) => vessel.id === selected) ?? visible[0] ?? vessels[0];
  const tonnes = vessels.reduce((sum, vessel) => sum + vessel.tonnes, 0);
  const due = ledger.filter((row) => row.state !== "Posted").reduce((sum, row) => sum + row.amount, 0);

  return (
    <div className="min-h-screen bg-ink text-foam lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="border-b border-line bg-ink-2 lg:min-h-screen lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between px-5 py-5">
          <Link href="/" className="block">
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-signal">Halyard</p>
            <p className="font-display text-2xl leading-none">Night desk</p>
          </Link>
        </div>
        <nav className="flex gap-2 overflow-x-auto px-4 pb-4 lg:flex-col lg:px-3">
          {desks.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setDesk(item)}
              className={`rounded-full px-4 py-2 text-left text-sm transition lg:rounded-2xl ${
                desk === item ? "bg-signal text-ink" : "text-mist hover:bg-panel hover:text-foam"
              }`}
            >
              {item}
            </button>
          ))}
        </nav>
        <div className="hidden px-5 pb-6 lg:block">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-mist">Conditions</p>
          <p className="mt-3 text-sm">{watch.tide}</p>
          <p className="text-sm text-mist">{watch.wind}</p>
          <p className="text-sm text-mist">Visibility {watch.visibility}</p>
        </div>
      </aside>

      <section className="min-w-0">
        <header className="flex flex-col gap-4 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <label className="block w-full max-w-md">
            <span className="sr-only">Search vessels</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search vessel, port, or cargo"
              className="w-full rounded-full border border-line bg-ink-2 px-4 py-2.5 text-sm outline-none placeholder:text-mist/70 focus:border-signal"
            />
          </label>
          <div className="flex items-center gap-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-mist">{watch.desk}</p>
            <UserButton />
          </div>
        </header>

        <div className="px-5 py-6 sm:px-8">
          {desk === "Overview" && (
            <Overview
              tonnes={tonnes}
              due={due}
              active={active}
              visible={visible}
              note={note}
              setNote={setNote}
              onSelect={setSelected}
            />
          )}
          {desk === "Lanes" && (
            <Lanes lane={lane} setLane={setLane} visible={visible} onSelect={setSelected} selected={active.id} />
          )}
          {desk === "Berths" && <Berths onSelect={setSelected} selected={active.id} />}
          {desk === "Ledger" && <Ledger />}
        </div>
      </section>
    </div>
  );
}

function Overview({ tonnes, due, active, visible, note, setNote, onSelect }) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-mist">This watch</p>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl">Eighteen hours of water.</h1>
        </div>
        <p className="max-w-sm text-sm leading-relaxed text-mist">
          Six vessels still owe the harbor a window. Two are already on the wall.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="On the board" value={String(vessels.length).padStart(2, "0")} detail="Named this watch" />
        <Metric label="Cargo" value={`${Math.round(tonnes / 1000)}k t`} detail="Declared tonnes" />
        <Metric label="Open ledger" value={money(due)} detail="Due or in review" />
        <Metric label="Next light" value="04:20" detail="Sable Current" />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.4fr_0.8fr]">
        <div className="overflow-hidden rounded-3xl border border-line">
          <div className="flex items-center justify-between px-5 py-4">
            <h2 className="font-display text-2xl">Approach</h2>
            <p className="font-mono text-[11px] text-mist">{visible.length} showing</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-y border-line font-mono text-[11px] uppercase tracking-[0.16em] text-mist">
                <tr>
                  <th className="px-5 py-3 font-normal">Vessel</th>
                  <th className="px-3 py-3 font-normal">Lane</th>
                  <th className="px-3 py-3 font-normal">ETA</th>
                  <th className="px-5 py-3 font-normal">Window</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((vessel) => (
                  <tr
                    key={vessel.id}
                    onClick={() => onSelect(vessel.id)}
                    className={`cursor-pointer border-b border-line last:border-0 ${
                      active.id === vessel.id ? "bg-panel" : "hover:bg-ink-2"
                    }`}
                  >
                    <td className="px-5 py-3">
                      <p>{vessel.name}</p>
                      <p className="font-mono text-[11px] text-mist">
                        {vessel.id} · {vessel.flag}
                      </p>
                    </td>
                    <td className="px-3 py-3 text-mist">
                      {vessel.from} → {vessel.to}
                    </td>
                    <td className="px-3 py-3 font-mono">{vessel.eta}</td>
                    <td className="px-5 py-3">
                      <Status status={vessel.status} />
                    </td>
                  </tr>
                ))}
                {visible.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-5 py-8 text-mist">
                      Nothing on this search. Clear it and the board comes back.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <aside className="space-y-4">
          <article className="rounded-3xl border border-line bg-panel p-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-signal">{active.id}</p>
            <h3 className="mt-2 font-display text-3xl">{active.name}</h3>
            <p className="mt-2 text-sm text-mist">
              {active.from} to {active.to} · {active.cargo}
            </p>
            <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-mist">Berth</dt>
                <dd>{active.berth}</dd>
              </div>
              <div>
                <dt className="text-mist">Draft</dt>
                <dd>{active.draft}</dd>
              </div>
              <div>
                <dt className="text-mist">Tonnes</dt>
                <dd>{active.tonnes.toLocaleString()}</dd>
              </div>
              <div>
                <dt className="text-mist">Window</dt>
                <dd>
                  <Status status={active.status} />
                </dd>
              </div>
            </dl>
          </article>
          <form
            className="rounded-3xl border border-line p-5"
            onSubmit={(event) => event.preventDefault()}
          >
            <label htmlFor="watch-note" className="font-mono text-[11px] uppercase tracking-[0.2em] text-mist">
              Watch note
            </label>
            <textarea
              id="watch-note"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              rows={4}
              className="mt-3 w-full resize-none bg-transparent text-sm leading-relaxed outline-none"
            />
            <p className="mt-2 font-mono text-[11px] text-mist">{note.length} characters on the slate</p>
          </form>
        </aside>
      </div>
    </div>
  );
}

function Lanes({ lane, setLane, visible, onSelect, selected }) {
  return (
    <div>
      <h1 className="font-display text-4xl">Lanes</h1>
      <div className="mt-5 flex flex-wrap gap-2">
        {lanes.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setLane(item)}
            className={`rounded-full border px-4 py-2 text-sm ${
              lane === item ? "border-signal bg-signal text-ink" : "border-line text-mist hover:text-foam"
            }`}
          >
            {item}
          </button>
        ))}
      </div>
      <div className="mt-6 grid gap-3 md:grid-cols-2">
        {visible.map((vessel) => (
          <button
            key={vessel.id}
            type="button"
            onClick={() => onSelect(vessel.id)}
            className={`rounded-3xl border p-5 text-left transition ${
              selected === vessel.id ? "border-signal bg-panel" : "border-line hover:border-mist"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[11px] text-mist">{vessel.lane}</p>
                <h2 className="mt-1 font-display text-3xl">{vessel.name}</h2>
              </div>
              <Status status={vessel.status} />
            </div>
            <p className="mt-4 text-sm text-mist">
              {vessel.from} → {vessel.to}
            </p>
            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-ink">
              <div
                className="h-full bg-signal"
                style={{ width: `${Math.max(8, 100 - vessel.hours * 5)}%` }}
              />
            </div>
            <p className="mt-2 font-mono text-[11px] text-mist">
              {vessel.hours === 0 ? "Alongside" : `${vessel.hours} h out`} · {vessel.cargo}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}

function Berths({ onSelect, selected }) {
  return (
    <div>
      <h1 className="font-display text-4xl">Berths</h1>
      <p className="mt-2 max-w-lg text-sm text-mist">
        Occupied walls glow. Empty ones stay dark until a window is claimed.
      </p>
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
        {berths.map((berth) => {
          const vessel = vessels.find((item) => item.berth === berth);
          return (
            <button
              key={berth}
              type="button"
              disabled={!vessel}
              onClick={() => vessel && onSelect(vessel.id)}
              className={`min-h-36 rounded-3xl border p-4 text-left ${
                vessel && selected === vessel.id
                  ? "border-signal bg-panel"
                  : vessel
                    ? "border-line bg-ink-2 hover:border-mist"
                    : "border-dashed border-line text-mist"
              }`}
            >
              <p className="font-mono text-[11px] uppercase tracking-[0.18em]">{berth}</p>
              <p className="mt-3 font-display text-2xl">{vessel ? vessel.name : "Open"}</p>
              <p className="mt-2 text-sm text-mist">{vessel ? vessel.cargo : "No claim"}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Ledger() {
  const total = ledger.reduce((sum, row) => sum + row.amount, 0);
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-4xl">Ledger</h1>
        <p className="font-display text-3xl">{money(total)}</p>
      </div>
      <ul className="mt-6 divide-y divide-line border-y border-line">
        {ledger.map((row) => (
          <li key={row.ref} className="grid gap-2 py-4 sm:grid-cols-[120px_1fr_auto] sm:items-center">
            <p className="font-mono text-[11px] text-mist">{row.ref}</p>
            <div>
              <p>{row.item}</p>
              <p className="text-sm text-mist">{row.vessel}</p>
            </div>
            <div className="flex items-center justify-between gap-6 sm:justify-end">
              <Status status={row.state} />
              <p className="font-mono">{money(row.amount)}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Metric({ label, value, detail }) {
  return (
    <article className="rounded-3xl border border-line bg-ink-2 p-5">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-mist">{label}</p>
      <p className="mt-3 font-display text-4xl">{value}</p>
      <p className="mt-2 text-sm text-mist">{detail}</p>
    </article>
  );
}

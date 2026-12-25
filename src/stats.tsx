import React, { useEffect, useState } from 'react';
import { Game } from './lib';

// Every finished game is kept in the host's browser, so a channel's record survives server restarts.
type Entry = { id: string; at: number; winner: 'chat' | 'gpt'; rounds: number; bots: number; caught: number; spotters: string[] };
const LIMIT = 200;
const key = (game: Game) => `cvg:history:${game.mode === 'demo' ? 'demo' : game.channel}`;

function read(game: Game): Entry[] {
  try {
    const saved = JSON.parse(localStorage.getItem(key(game)) || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch { return []; }
}

function record(game: Game): Entry[] {
  const history = read(game);
  const id = game.seats[0].id;
  if (history.some((e) => e.id === id)) return history;
  const { rounds, spotters, ais } = game.recap!;
  const next = [...history, { id, at: Date.now(), winner: game.winner!, rounds, bots: ais.length, caught: ais.filter((a) => a.caught).length, spotters }].slice(-LIMIT);
  try { localStorage.setItem(key(game), JSON.stringify(next)); } catch { /* storage unavailable */ }
  return next;
}

export function summarize(history: Entry[]) {
  const wins = history.filter((e) => e.winner === 'chat').length;
  let streak = 0;
  for (const e of [...history].reverse()) { if (e.winner !== history.at(-1)!.winner) break; streak++; }
  const bySpotter = new Map<string, number>();
  for (const e of history) for (const name of e.spotters) bySpotter.set(name, (bySpotter.get(name) || 0) + 1);
  return {
    games: history.length, wins, rate: history.length ? Math.round((wins / history.length) * 100) : 0,
    streak, streakBy: history.at(-1)?.winner,
    detectives: [...bySpotter].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 5),
  };
}

export function Record({ game }: { game: Game }) {
  const [history, setHistory] = useState<Entry[]>([]);
  useEffect(() => { setHistory(record(game)); }, [game.seats[0].id]);
  if (!history.length) return null;
  const s = summarize(history);
  const demo = game.mode === 'demo';
  const yours = history.filter((e) => e.spotters.includes('you')).length;
  return <section className="record">
    <span className="eyebrow">{demo ? 'Your practice record' : 'Channel record'}</span>
    <dl>
      <div><dt>Games</dt><dd>{s.games}</dd></div>
      <div><dt>Chat wins</dt><dd>{s.rate}%</dd></div>
      <div><dt>{s.streakBy === 'chat' ? 'Chat' : 'GPT'} streak</dt><dd>{s.streak}</dd></div>
    </dl>
    {demo ? <p className="muted">You voted for a GPT in {yours} of {s.games} game{s.games === 1 ? '' : 's'}.</p>
      : !!s.detectives.length && <ol>{s.detectives.map(([name, count]) => <li key={name}><b>{name}</b><span>spotted GPT in {count} game{count === 1 ? '' : 's'}</span></li>)}</ol>}
  </section>;
}

import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { createGame, configure, join, deal, advance, handleChat, publicState, dispose, games, type Game } from '../server/game.js';
import { prompts, promptAnswers } from '../server/content.js';

after(() => { for (const g of [...games.values()]) dispose(g); });

function table(channel: string, humans: number, bots: number) {
  const g = createGame(channel, 'twitch', { host: 'host', settings: { bots, maxSeats: 8 } });
  for (let i = 0; i < humans; i++) join(g, `player${i}`, false);
  return g;
}
function voteOut(g: Game, role: 'human' | 'ai') {
  advance(g);
  const target = g.seats.find((s) => s.alive && s.role === role)!;
  for (const juror of ['j1', 'j2', 'j3']) handleChat(g, juror, juror, `!vote ${target.name}`);
  advance(g);
  assert.equal(g.lastReveal?.seatId, target.id);
  advance(g);
}

test('one bot: unmasking it wins for chat', () => {
  const g = table('single', 4, 1);
  assert.ok(deal(g));
  voteOut(g, 'ai');
  assert.equal(g.winner, 'chat');
});

test('two bots: both must be unmasked before chat wins', () => {
  const g = table('double', 5, 2);
  assert.ok(deal(g));
  voteOut(g, 'ai');
  assert.equal(g.winner, undefined);
  assert.equal(g.phase, 'talk');
  voteOut(g, 'ai');
  assert.equal(g.winner, 'chat');
  const { recap } = publicState(g);
  assert.equal(recap!.ais.length, 2);
  assert.ok(recap!.ais.every((ai) => ai.caught && ai.votes === 3));
  assert.deepEqual(recap!.spotters.sort(), ['j1', 'j2', 'j3']);
});

test('two bots win once they are level with the humans', () => {
  const g = table('parity', 3, 2);
  assert.ok(deal(g));
  voteOut(g, 'human');
  assert.equal(g.winner, 'gpt');
});

test('two bots need three humans, and get different covers, goals and styles', () => {
  const g = table('needs-three', 2, 2);
  assert.equal(deal(g), false);
  join(g, 'player9', false);
  assert.ok(deal(g));
  const [a, b] = g.seats.filter((s) => s.role === 'ai').map((s) => s.secret!);
  assert.notEqual(a.personality, b.personality);
  assert.notEqual(a.style, b.style);
  assert.ok(![a, b].some((s) => s.objective.includes('{target}')));
});

test('public state never reveals who the living bots are', () => {
  const g = table('secrets', 5, 2);
  deal(g);
  voteOut(g, 'ai');
  const state = publicState(g);
  assert.ok(state.seats.filter((s) => s.alive).every((s) => !('role' in s) && !('owner' in s)));
  assert.equal(state.recap, undefined);
  assert.ok(!JSON.stringify(state).includes('personality'));
});

test('the practice room only lets the bot count change', () => {
  const g = createGame('practice', 'demo', { host: 'you' });
  configure(g, { bots: 2, talkSeconds: 300 });
  assert.equal(g.settings.bots, 2);
  assert.equal(g.settings.talkSeconds, 75);
});

test('every room prompt has scripted answers for keyless games', () => {
  for (const prompt of prompts) assert.ok(promptAnswers[prompt]?.length, prompt);
});

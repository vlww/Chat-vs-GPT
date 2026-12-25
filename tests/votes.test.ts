import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { createGame, join, deal, advance, seatVote, handleChat, tally, dispose, games } from '../server/game.js';

after(() => { for (const g of [...games.values()]) dispose(g); });

function votingTable(channel: string) {
  const g = createGame(channel, 'twitch', { host: 'host' });
  const token = join(g, 'alice', false).token!;
  join(g, 'bob', false);
  assert.ok(deal(g));
  advance(g);
  assert.equal(g.phase, 'vote');
  return { g, token, alice: g.seats.find((s) => s.owner === 'alice')!, bob: g.seats.find((s) => s.owner === 'bob')! };
}

test('a suspect who typed their name gets one vote across phone and chat', () => {
  const { g, token, bob } = votingTable('one-vote');
  assert.equal(seatVote(g, token, bob.id), null);
  handleChat(g, 'alice', 'Alice', `!vote ${bob.name}`);
  assert.equal(tally(g)[bob.id], 1);
});

test('a suspect cannot vote for their own seat from chat', () => {
  const { g, alice } = votingTable('self-vote');
  handleChat(g, 'alice', 'Alice', `!vote ${alice.name}`);
  assert.equal(tally(g)[alice.id], undefined);
});

test('viewers without a seat can vote, and change their vote', () => {
  const { g, alice, bob } = votingTable('jury');
  handleChat(g, 'viewer', 'Viewer', `!vote ${alice.name}`);
  handleChat(g, 'viewer', 'Viewer', `!vote ${bob.name}`);
  assert.equal(tally(g)[alice.id], undefined);
  assert.equal(tally(g)[bob.id], 1);
});

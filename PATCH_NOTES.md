# Patch notes

## December 2026

Everything here is new since [`9ca6879`](https://github.com/vlww/Chat-vs-GPT/commit/9ca6879752bb95636f72c5e2d9ad2062f9ab519c).

### Added
- **Two GPTs in one room.** Pick 1 or 2 hidden GPTs in the lobby, in the demo or on Twitch. Each gets its own cover, secret goal and typing style. Chat has to unmask both. If the bots are ever level with the humans, GPT wins. Two GPTs need at least 3 players.
- **Channel record.** After each game the host sees games played, how often chat wins, the current streak, and the five viewers who have spotted GPT in the most games. It is saved in the host's browser, so it survives a server restart but does not follow you to another computer. The demo keeps a separate practice record.
- **10 new room prompts and 4 new AI personalities.** That makes 28 prompts and 10 personalities.
- **Tests for the game rules.** Run them with `npm test`.

### Changed
- The end screen shows every GPT, and in two-GPT games whether each one was caught or got away.
- "Play again" keeps your lobby settings. It used to reset them every game.
- Only the host sees the "Play again" button.

### Fixed
- **Suspects could vote twice.** Anyone who joined by typing their name, without signing in to Twitch, could vote once on their phone and again in chat. They could also vote for themselves. Now it is one name, one vote.

![Chat vs GPT](https://chat-vs-gpt-banners.vercel.app/title.gif)

Welcome to **Chat vs. GPT**, a social deduction game between Twitch chat and AI!

You join a room full of suspects, but one of them is secretly an AI model. Can Twitch chat figure out who is the impostor? Try the demo today at [chat-vs-gpt.vercel.app](https://chat-vs-gpt.vercel.app/)!

**New:** two GPTs can hide in the same room, and the game now keeps your channel's record. See the [patch notes](PATCH_NOTES.md).

---

# Setup and Run

Check out these instructions to learn how you can play Chat vs. GPT for yourself on the website, either through Demo Mode, or actually hosting the game on your own Twitch stream!

If you prefer to run it locally, I've also added instructions for how you can get the game set up on your own device.

## Play it from the website

**Try the demo:**
Go to [chat-vs-gpt.vercel.app](https://chat-vs-gpt.vercel.app/) and click **Play the demo**. You sit at the table with simulated viewers and one hidden AI, and simulated chat votes.

**Host a real game on your Twitch channel:**
1. Go to [chat-vs-gpt.vercel.app](https://chat-vs-gpt.vercel.app/), click **Host on Twitch**, sign in, and allow chat access.
2. Show the host screen on your stream. You can capture the browser window, or click **Copy OBS overlay URL** and add it in OBS as a **Browser Source** (1920×1080).
3. The game posts a join link and a 4-letter room code in your chat. Players open the link (or scan the QR code on stream), enter the code, and take a seat. You need at least 2 players, or 3 if you hide two GPTs.
4. Click **Deal the cards**. Each round the suspects answer a prompt, and the rest of chat types `!ask` to question them and `!vote <name>` to unmask the AI.

## Run it locally

You need [Node.js](https://nodejs.org) 20 or newer.

```sh
git clone https://github.com/vlww/Chat-vs-GPT.git
cd Chat-vs-GPT
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:3000 and click **Play the demo**. It works with no keys, using scripted lines for the players.

To turn on the extras, fill in `.env` and restart `npm run dev`:

- **Real AI:** set `ANTHROPIC_API_KEY` to your [Anthropic API key](https://console.anthropic.com).
- **Tests:** run `npm test` to check the game rules.
- **Twitch hosting:** create an app in the [Twitch Developer Console](https://dev.twitch.tv/console/apps) with the redirect URL `http://localhost:3000/auth/twitch/callback`, then set `TWITCH_CLIENT_ID`, `TWITCH_CLIENT_SECRET` and any long random `SESSION_SECRET`. Click **Host on Twitch** and follow the same steps as above.

---

![Inspiration](https://chat-vs-gpt-banners.vercel.app/inspiration.gif)

Social deduction games like Mafia and Werewolf are already fun, but they only work with small groups. On stream that usually means a few players on voice while everyone else just watches. What if you could get the entire Twitch chat involved through voting?

So I flipped it around. Instead of a few players hunting each other, chat becomes the detective. A room of suspects talks it out, one of them is secretly an AI, and the whole chat votes on who they think is the impostor.

---

![What It Does](https://chat-vs-gpt-banners.vercel.app/what-it-does.gif)

**Chat vs. GPT** is a social deduction game that runs on a Twitch stream.

1. The streamer signs in with Twitch and opens a room.
2. Viewers type `!join` in chat to take a seat. Every seat gets a codename like Lucky, Velvet, or Ace, so nobody knows who is who.
3. One of the seats is secretly an AI. The host can make it two.
4. Each round the room gets a prompt, and the suspects answer it and talk to each other.
5. Chat asks questions and votes on who they think the AI is.
6. If chat unmasks every AI, chat wins. If the AIs are ever level with the humans, the AI wins.
7. The host's screen keeps a running record: how often chat wins, the current streak, and the viewers who spot GPT the most.

![Live on Twitch](https://chat-vs-gpt-banners.vercel.app/twitch-live.png)
*Chat vs. GPT running live on my Twitch channel. The game overlay is on stream while chat plays along.*

![A round in progress](https://chat-vs-gpt-banners.vercel.app/gameplay-round.png)
*A round in progress. The suspects answer the prompt while chat throws in questions with !ask.*

| Command | What it does |
| --- | --- |
| `!join` | Take a seat in the room |
| `!ask` | Ask the suspects a question |
| `!vote` | Vote to unmask a suspect |
| `!suspects` | See who is still in the room |

![Chat voting](https://chat-vs-gpt-banners.vercel.app/gameplay-vote.png)
*Voting time. Every !vote in chat shows up on the suspects' tallies live.*

The AI is optimized to blend in like a normal viewer typing on their phone. It uses short messages, a bit of slang and the occasional typo. It also gets its own typing style and personality each game, so it never plays the same way twice.

![GPT revealed](https://chat-vs-gpt-banners.vercel.app/gameplay-reveal.png)
*When the game ends, everyone finds out who GPT was, its secret goal, and which viewers called it.*

---

![How I Built It](https://chat-vs-gpt-banners.vercel.app/how-i-built-it.gif)

## Tech Stack

| Part | Tools |
| --- | --- |
| Frontend | React, TypeScript, Vite |
| Backend | Node, Express, Socket.io |
| Twitch | Twitch sign in, EventSub to read chat, Helix API to post in chat |
| AI | Claude Opus 5.5 through the Anthropic API |
| Hosting | Vercel for the site, Render for the backend |

The backend listens to the stream's chat in real time and sends every message to the game. When it is the AI's turn, it sends Claude the room prompt, the recent chat and its secret instructions. Claude replies in a fixed JSON format, so the game always knows whether the AI wants to speak and what it wants to say.

Before an AI message shows up, it goes through a cleanup step. This removes the usual signs of a bot, like long dashes, perfect punctuation and very long replies. If a message ever slips and mentions being an AI, it gets thrown out. This makes it as hard as possible to tell who the bot is.

## Building With Codex

I built Chat vs. GPT with Codex as my main tool for coding. I came up with the game, the rules and the look, and Codex helped me turn that into working code much faster than I could have alone.

| Feature | How Codex helped |
| --- | --- |
| Game setup | Set up the React frontend, the Express server and the Socket.io connection between them |
| Twitch chat | Connected the game to Twitch so it can read chat commands and post updates back into chat |
| The AI suspect | Wrote the prompts that tell the AI how to act like a viewer, and the cleanup step that removes bot habits |
| Mafia theme | Built the dark red theme, the playing card avatars and the logo |
| Deploying | Found out why the first deploy failed and fixed the build settings |

**Where Codex helped the most**
- **Twitch.** The Twitch API has a lot of different parts to consider, like sign in permissions, live chat events and sending messages. Codex read through how they fit together and wrote the code that connects them, which would have taken me a long time to figure out alone.
- **Making the AI sound human.** When the AI kept writing long, tidy sentences, Codex helped me change the prompts so the AI's messages were different lengths, in its own typing style. I tested it until the messages looked like real chat.
- **Fixing bugs fast.** When something broke, like the game reading its own messages back from chat or the deploy failing, I could describe the problem and Codex would track down the cause and fix it.

**The December 2026 update**

The two-GPT mode, the channel record, the voting fix and the tests were written with Claude Code.

---

![Challenges](https://chat-vs-gpt-banners.vercel.app/challenges.gif)


**Making the AI sound human.**
My first version was too easy to spot. Every AI message was a full, tidy sentence. I fixed this by giving the AI a different length goal each turn, a typing style for each game, and the cleanup step that strips out bot habits.

**Reading and writing in the same chat.**
The game posts updates into Twitch chat and also reads chat for commands. At first it could read its own messages back. I fixed this by keeping track of every message the game sends and skipping those.

**Twitch permissions.**
To post in a streamer's chat, the game needs the right permissions from that streamer. I had to set up the sign in flow so it asks for chat access only when someone wants to host.

**Deploying.**
My first deploy on Render failed because the build skipped some packages it needed. Figuring out why took a while, but the fix ended up being a small change to the build command.

---

![Accomplishments](https://chat-vs-gpt-banners.vercel.app/accomplishments.gif)

Here are some things I'm really proud of after building this project:
- The whole game runs inside regular Twitch chat. Viewers do not need to download or open anything.
- The AI gives short, uneven, on topic answers that actually read like chat.
- The game works with any number of viewers, not just a fixed group.
- So far, Chat vs. GPT has actually been pretty fun to play!

---

![What I Learned](https://chat-vs-gpt-banners.vercel.app/what-i-learned.gif)

- Getting an AI to sound casual is harder than getting it to sound smart. Small details like message length and punctuation matter a lot
- Structured output makes AI replies much easier to use in a game, since I never have to guess what the model meant
- I learned how Twitch EventSub, sign in permissions, and chat messages fit together
- Deploying a frontend and a backend on two different hosts takes careful setup of environment variables and URLs

---

![What's Next](https://chat-vs-gpt-banners.vercel.app/whats-next.gif)

As I continue to build Chat vs. GPT, this is what I aim to implement:
- A `!stats` command so chat can see the channel record
- Channel point rewards and other ways for viewers to get involved

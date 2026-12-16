# SantaCircle plan

SantaCircle runs a Secret Santa for a group chat. One link, no participant accounts, and nobody,
including the organizer, can see who drew whom in the app.

## The flow

1. The organizer signs in with Google and creates an event (name, budget, exchange date).
2. They paste one link in the group chat.
3. Each person opens it, types their name, picks a character and a 6-digit PIN, and
   adds a wishlist.
4. The organizer presses **Draw names**.
5. Everyone opens the same link, enters their PIN, and unwraps a present to see their person and
   that person's wishlist.

## Decisions

| Topic | Decision | Why |
|---|---|---|
| Joining | One group link | No email domain is needed, and the organizer never holds a link that shows a match |
| Coming back | Name and 6-digit PIN | Messenger opens links in its own browser, so a saved session often doesn't carry over |
| Organizer sign-in | Google | No passwords to store, confirm or reset by email |
| Event status | `open`, `drawn`, `cancelled` | Readiness is calculated, not stored |
| Matching | Shuffle and check, then an exact fallback | Uniformly random, always finishes, and proves when no match exists |
| Participant access | Server only | Participants have no account, so row-level security can't identify them |
| Dropouts | Draw again | Everyone sees that the names were redrawn |

## Pages

| Route | What it does |
|---|---|
| `/` | Landing page |
| `/login`, `/auth/callback` | Google sign-in |
| `/events`, `/events/new` | List and create events |
| `/events/[id]` | Link, people, rules and draw for one event |
| `/c/[code]` | The group link: join, wait, or reveal |
| `/privacy` | Privacy page |

## Data

- `events`: owner, name, note, date, budget, currency, random `join_code`, status, draw count
- `participants`: name (unique per event), character, PIN hash, failed tries, lock time
- `exclusions`: pairs who can't draw each other, stored once in a fixed order
- `assignments`: one row per giver
- `wishlist_items`: name, note, link, position
- `participant_sessions`: hashed session tokens
- `rate_limits`: short-lived counters for public endpoints

## Security rules

- Row-level security is on for every table. Organizers reach only their own events and can't select
  `assignments`, PIN hashes or sessions.
- Participant requests take the person from a session cookie, never from an ID sent by the browser.
- PINs are hashed with bcrypt in Postgres. Five wrong tries locks that name for 15 minutes.
- An organizer can reset a PIN, and the participant sees when that last happened.
- The draw is saved by one locked database function that rechecks people, rules and status.
- The draw animation uses random threads, never real pairs. A match is sent to the browser only when
  its owner opens the present.

Known limits: anyone with the group link can see the names in that event, and whoever runs the
database can read it directly.

## After Christmas

Email invites and reminders, wishlist photos, CSV import, co-organizers, and replacing one person
without a full redraw.

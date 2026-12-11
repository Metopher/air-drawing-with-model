# AirDraw

Draw and write in the air with your finger and a webcam.

- **Practice**: write letters, numbers and short words one at a time, made for people with dysgraphia. A faint guide can be traced, a handwriting model checks each letter, and the page keeps count of correct letters.
- **Free draw**: draw anything with colours and brush sizes, then download it or save it to your gallery.

You can also draw with a mouse or touch screen if there is no camera.

## Run it

You need Node.js 20+ and PostgreSQL.

```bash
npm install
cp .env.example .env   # set DATABASE_URL if yours is different
npm run db:setup       # creates the "airdraw" database and its tables
npm run dev            # website on http://localhost:5173, API on :3001
```

For production: `npm start` builds the website and serves it and the API from one Express server.

Practice and Free draw work even if the database is down; only sign-in, saving and the gallery need it.

## Project layout

```
src/            React app (pages, components, hooks, lib)
server/         Express API: index.js (routes), auth.js (passwords + sessions), db.js
server/schema.sql   Postgres tables
public/model/   the trained model, loaded in the browser
training/       the original Keras model
```

## How it works

1. **Camera and hand tracking** (`src/hooks/useHandTracking.js`): the webcam frame is drawn mirrored on a canvas and sent to MediaPipe Hands, which returns 21 points on the hand. The camera is turned off when you leave the page.
2. **Gestures** (`src/lib/gestures.js`): a finger counts as raised when its tip is farther from the wrist than its middle joint. Index finger up = draw, index + middle = erase, otherwise the pen is lifted. A gesture must hold for 3 frames before it switches, so a shaky hand doesn't flicker.
3. **Drawing** (`src/components/AirCanvas.jsx`, `src/lib/strokes.js`): a drawing is a list of strokes, each a list of points. The fingertip is smoothed (it moves part of the way to each new position) to steady tremor. Undo removes the last stroke; the eraser removes points near the finger.
4. **Recognition** (`src/lib/recognize.js`): the strokes are redrawn white on black inside a 20x20 box in a 28x28 image, the same layout as the EMNIST training data, and passed to the CNN with TensorFlow.js in the browser.
   - **O vs 0, I vs 1, S vs 5**: these look the same to the model. The app always knows what it asked for, so in letter practice only letters are allowed as answers and in number practice only numbers.
   - The dataset stores lowercase "l" under "L", so "L" is accepted for "I".
   - Upper and lowercase scores are added together ("a" counts as "A").
5. **Server and database** (`server/`): an Express API in front of Postgres.
   - Passwords are hashed with Node's built-in `scrypt` and a random salt; the plain password is never stored.
   - Signing in creates a random session token, saved in the `sessions` table and in an httpOnly cookie the page's JavaScript can't read.
   - Saved drawings are PNGs stored in the `drawings` table. Every drawings query filters by the signed-in user's id, so nobody can see or delete someone else's drawings.

## The model

A CNN trained on EMNIST Balanced (47 classes): two conv + max-pool blocks (32 and 64 filters), Dense 128, Dropout 0.5, softmax. About 230k parameters.

- `public/model/` is the TensorFlow.js version the app loads.
- `training/` has the original Keras model (`emnist_model.h5`) and its config.

## Database

Three tables, defined in [`server/schema.sql`](server/schema.sql):

| Table | One row is | Key columns |
|---|---|---|
| `users` | an account | `name`, `email` (unique), `password_hash` |
| `sessions` | a signed-in browser | `token`, `user_id`, `expires_at` |
| `drawings` | a saved drawing | `user_id`, `title`, `image` (PNG bytes), `created_at` |

Deleting a user deletes their sessions and drawings too (`ON DELETE CASCADE`).

## API

| Method | Path | What it does |
|---|---|---|
| POST | `/api/signup` | Create an account and sign in |
| POST | `/api/signin` | Sign in |
| POST | `/api/signout` | Sign out |
| GET | `/api/me` | The signed-in user, or `null` |
| GET | `/api/drawings` | Your drawings (without images) |
| POST | `/api/drawings` | Save a PNG (the request body) |
| GET | `/api/drawings/:id/image` | One drawing's PNG |
| DELETE | `/api/drawings/:id` | Delete one of your drawings |

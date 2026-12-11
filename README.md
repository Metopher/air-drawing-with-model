# AirDraw

Draw and write in the air with your finger and a webcam.

- **Practice**: write letters, numbers and short words one at a time, made for people with dysgraphia. A faint guide can be traced, a handwriting model checks each letter, and every correct letter earns a star.
- **Free draw**: draw anything with colours and brush sizes, then download it or save it to your gallery.

You can also draw with a mouse or touch screen if there is no camera.

## Run it

```bash
npm install
cp .env.example .env   # optional: add Supabase keys for accounts and the gallery
npm run dev
```

Without Supabase keys, Practice and Free draw still work; only sign-in and the gallery are hidden.

## How it works

1. **Camera and hand tracking** (`src/hooks/useHandTracking.js`): the webcam frame is drawn mirrored on a canvas and sent to MediaPipe Hands, which returns 21 points on the hand. The camera is turned off when you leave the page.
2. **Gestures** (`src/lib/gestures.js`): a finger counts as raised when its tip is farther from the wrist than its middle joint. Index finger up = draw, index + middle = erase, otherwise the pen is lifted. A gesture must hold for 3 frames before it switches, so a shaky hand doesn't flicker.
3. **Drawing** (`src/components/AirCanvas.jsx`, `src/lib/strokes.js`): a drawing is a list of strokes, each a list of points. The fingertip is smoothed (it moves part of the way to each new position) to steady tremor. Undo removes the last stroke; the eraser removes points near the finger.
4. **Recognition** (`src/lib/recognize.js`): the strokes are redrawn white on black inside a 20x20 box in a 28x28 image, the same layout as the EMNIST training data, and passed to the CNN with TensorFlow.js in the browser.
   - **O vs 0, I vs 1, S vs 5**: these look the same to the model. The app always knows what it asked for, so in letter practice only letters are allowed as answers and in number practice only numbers.
   - The dataset stores lowercase "l" under "L", so "L" is accepted for "I".
   - Upper and lowercase scores are added together ("a" counts as "A").

## The model

A CNN trained on EMNIST Balanced (47 classes): two conv + max-pool blocks (32 and 64 filters), Dense 128, Dropout 0.5, softmax. About 230k parameters.

- `public/model/` is the TensorFlow.js version the app loads.
- `training/` has the original Keras model (`emnist_model.h5`) and its config.

## Supabase setup (optional)

- Auth: email and password.
- Storage bucket `drawings` (public).
- Table `drawings`: `id`, `user_id` (uuid), `image_url` (text), `title` (text), `created_at` (timestamp).
- Turn on Row Level Security so users can only select, insert and delete rows where `user_id = auth.uid()`, and only write to their own folder in the bucket.

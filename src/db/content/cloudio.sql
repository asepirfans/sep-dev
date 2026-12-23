-- Adds the Cloudio project. Safe to run twice: an existing project is left alone.
-- Photos and video ship with the site, so deploy the site before running this on the live database.
WITH added AS (
  INSERT INTO projects (title, slug, excerpt, overview, problem, automation_details, architecture, category, role, year, status, featured, display_order, cover_image_url, live_url, published_at)
  VALUES (
    'Cloudio',
    'cloudio',
    'A music streaming web app with synced lyrics, mood picks and a queue that keeps playing.',
    'Cloudio plays music in the browser, on a laptop or a phone. Pick a song or a mood, and it builds the queue and follows along with the lyrics.

The song titles, artists, covers and lyrics in these screenshots and the video are samples.',
    'Picking the next song takes more time than it should. Cloudio starts from one song or one mood and fills the queue by itself.',
    '- Mood picks: choose a mood or type your own, and get a queue of up to 20 songs.
- Synced lyrics: the current line stands out as the song plays, with a translate button.
- Search: songs, artists and albums from one box.
- Song detection: find a song with the microphone or a TikTok or Instagram link.
- Collection: liked songs, playlists and songs saved for offline.
- Phone: full-screen player, and it installs like an app.',
    '```
[ Browser ]
  Next.js + Zustand
  Player, queue, lyrics
        │
        ▼
[ Next.js API ]
  Search, moods, lyrics
        │
        ▼
[ Resolver ]
  FastAPI service
  Prepares the audio stream
```',
    'WEB', 'Software Engineer', 2026, 'published', true, 13,
    '/photos/cloudio/home.webp', 'https://cloudio-music.vercel.app/', now()
  )
  ON CONFLICT (slug) DO NOTHING
  RETURNING id
), photos AS (
  INSERT INTO project_media (project_id, media_type, url, alt_text, display_order)
  SELECT added.id, 'image', '/photos/cloudio/' || p.file, p.alt, p.position
  FROM added, (VALUES
    ('mood.webp', 'Home with the Night Drive mood playing', 1),
    ('lyrics.webp', 'Player with synced lyrics', 2),
    ('search.webp', 'Search results for one word', 3),
    ('collection.webp', 'Collection with liked songs', 4),
    ('detect.webp', 'Song detection with the microphone', 5)
  ) AS p(file, alt, position)
  RETURNING 1
)
INSERT INTO project_technologies (project_id, technology_id)
SELECT added.id, t.id FROM added, technologies t WHERE t.slug IN ('nextjs', 'typescript', 'tailwindcss', 'python', 'fastapi');

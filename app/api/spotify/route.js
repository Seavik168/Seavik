import {
  audiusTrackInfo,
  previewTrackInfo,
  spotifyTrackId,
  trackInfo,
  trackUrl,
} from "../../../lib/spotify.mjs";

const options = () => ({ cache: "no-store", signal: AbortSignal.timeout(6000) });
let appToken;
let pendingToken;

function hasSpotifyCredentials() {
  return Boolean(
    process.env.SPOTIFY_CLIENT_ID?.trim() &&
      process.env.SPOTIFY_CLIENT_SECRET?.trim()
  );
}

function reply(data, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

async function authorize() {
  const client = process.env.SPOTIFY_CLIENT_ID.trim();
  const secret = process.env.SPOTIFY_CLIENT_SECRET.trim();
  const response = await fetch("https://accounts.spotify.com/api/token", {
    ...options(),
    method: "POST",
    headers: {
      Authorization: "Basic " + Buffer.from(`${client}:${secret}`).toString("base64"),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ grant_type: "client_credentials" }),
  });
  if (!response.ok) throw new Error("Spotify authorization failed");
  const { access_token, expires_in } = await response.json();
  if (!access_token) throw new Error("Missing Spotify token");
  appToken = { value: access_token, expires: Date.now() + (expires_in - 60) * 1000 };
  return access_token;
}

async function accessToken() {
  if (appToken?.expires > Date.now()) return appToken.value;
  pendingToken ??= authorize().finally(() => {
    pendingToken = null;
  });
  return pendingToken;
}

// Lookup playable audio stream for a given song title/artist so Spotify cards play directly on the deck
async function findPlayableAudio(title, artist = "") {
  try {
    const term = [title, artist].filter(Boolean).join(" ").trim();
    if (!term) return null;
    const params = new URLSearchParams({
      term,
      media: "music",
      entity: "song",
      limit: "6",
      country: "US",
    });
    const res = await fetch(`https://itunes.apple.com/search?${params}`, options());
    if (!res.ok) return null;
    const data = await res.json();
    const candidates = (data?.results || []).filter((item) => item?.previewUrl);
    const wantsRemix = /\b(remix|live|acoustic|sped up|slowed)\b/i.test(title);
    const match =
      candidates.find(
        (item) => wantsRemix || !/\b(remix|live|acoustic|karaoke|tribute)\b/i.test(item.trackName || "")
      ) || candidates[0];
    return match
      ? {
          audioUrl: match.previewUrl,
          artist: match.artistName || artist,
        }
      : null;
  } catch {
    return null;
  }
}

// Resolve a pasted Spotify track link (works with or without API credentials) and pair audio for in-deck playback
async function fromSpotifyLink(id) {
  let title = "";
  let artist = "";
  let image = null;
  let preview = null;

  if (hasSpotifyCredentials()) {
    try {
      const token = await accessToken();
      const res = await fetch(
        `https://api.spotify.com/v1/tracks/${id}?market=${encodeURIComponent(process.env.SPOTIFY_MARKET || "KH")}`,
        { ...options(), headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.ok) {
        const data = await res.json();
        title = data.name || "";
        artist = (data.artists || []).map((a) => a.name).join(", ");
        image = data.album?.images?.[1]?.url || data.album?.images?.[0]?.url || null;
        preview = data.preview_url || null;
      }
    } catch {
      // Fall back to Spotify oEmbed below
    }
  }

  if (!title) {
    const params = new URLSearchParams({ url: trackUrl(id) });
    const response = await fetch(`https://open.spotify.com/oembed?${params}`, options());
    if (response.status === 404) {
      return reply({ error: "Track not found. Check the Spotify link." }, 404);
    }
    if (!response.ok) throw new Error("Spotify link unavailable");
    const data = await response.json();
    title = data.title || "";
    artist = data.author_name || "";
    image = data.thumbnail_url || null;
  }

  if (!preview && title) {
    const matched = await findPlayableAudio(title, artist);
    if (matched) {
      preview = matched.audioUrl;
      if (!artist && matched.artist) artist = matched.artist;
    }
  }

  const track = trackInfo(id, title, artist, image, preview);
  if (!track) throw new Error("Missing track");
  return reply({ mode: "spotify", tracks: [track] });
}

async function searchSpotify(query, allowRetry = true) {
  const params = new URLSearchParams({
    q: query,
    type: "track",
    limit: "6",
    market: process.env.SPOTIFY_MARKET || "KH",
  });
  const token = await accessToken();
  const response = await fetch(`https://api.spotify.com/v1/search?${params}`, {
    ...options(),
    headers: { Authorization: `Bearer ${token}` },
  });
  if (response.status === 401 && allowRetry) {
    appToken = null;
    return searchSpotify(query, false);
  }
  if (response.status === 429) {
    return reply({ error: "Spotify is busy. Try again in a moment." }, 429);
  }
  if (!response.ok) throw new Error("Spotify search unavailable");
  const { tracks } = await response.json();
  const rawItems = (tracks?.items || []).filter(Boolean).slice(0, 6);

  // Pair playable audio streams in parallel when Spotify omits preview_url
  const enriched = await Promise.all(
    rawItems.map(async (item) => {
      const artistStr = (item.artists || []).map((a) => a.name).join(", ");
      let audio = item.preview_url || null;
      if (!audio) {
        const matched = await findPlayableAudio(item.name, artistStr);
        audio = matched?.audioUrl || null;
      }
      return trackInfo(
        item.id,
        item.name,
        artistStr,
        item.album?.images?.[1]?.url || item.album?.images?.[0]?.url,
        audio
      );
    })
  );

  return reply({ mode: "spotify", tracks: enriched.filter(Boolean) });
}

// Audius open audio-only catalog (returns FULL-LENGTH MP3 streams with zero video)
async function searchAudiusFullTracks(query) {
  try {
    const params = new URLSearchParams({ query, limit: "3" });
    const res = await fetch(
      `https://discoveryprovider.audius.co/v1/tracks/search?${params}`,
      {
        ...options(),
        headers: { Accept: "application/json", "User-Agent": "SeavikAudio/1.0" },
      }
    );
    if (!res.ok) return [];
    const json = await res.json();
    const qLower = query.toLowerCase();
    return (json?.data || [])
      .filter((t) => {
        if (!t?.is_streamable || !t?.id || (t.duration || 0) < 45) return false;
        const hay = `${t.title || ""} ${t.user?.name || ""}`.toLowerCase();
        return qLower.split(/\s+/).some((w) => w.length >= 2 && hay.includes(w));
      })
      .map((t) =>
        audiusTrackInfo(
          t.id,
          t.title,
          t.user?.name || "",
          t.artwork?.["480x480"] || t.artwork?.["150x150"] || null,
          t.duration
        )
      )
      .filter(Boolean)
      .slice(0, 2);
  } catch {
    return [];
  }
}

async function searchPreviews(query) {
  const params = new URLSearchParams({
    term: query,
    media: "music",
    entity: "song",
    limit: "6",
    country: "US",
  });
  const [itunesRes, fullTracks] = await Promise.all([
    fetch(`https://itunes.apple.com/search?${params}`, options()),
    searchAudiusFullTracks(query),
  ]);
  if (!itunesRes.ok && fullTracks.length === 0) throw new Error("Song search unavailable");
  const data = itunesRes.ok ? await itunesRes.json() : { results: [] };
  const previewTracks = (data?.results || [])
    .map((item) =>
      previewTrackInfo(
        item.trackId,
        item.trackName,
        item.artistName,
        item.artworkUrl100,
        item.previewUrl
      )
    )
    .filter(Boolean)
    .slice(0, 5);

  // Present full-length audio tracks alongside mainstream catalog matches
  return reply({
    mode: "audio",
    tracks: [...fullTracks, ...previewTracks].slice(0, 6),
  });
}

export async function GET() {
  return reply({ catalogEnabled: hasSpotifyCredentials() });
}

export async function POST(request) {
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return reply({}, 415);
  }
  const data = await request.json().catch(() => null);
  const query = typeof data?.query === "string" ? data.query.trim() : "";
  if (!query || query.length > 512) {
    return reply({ error: "Enter a song name, artist, or Spotify track link." }, 400);
  }

  const spId = spotifyTrackId(query);
  if (spId) {
    try {
      return await fromSpotifyLink(spId);
    } catch {
      return reply({ error: "Couldn’t load this Spotify track. Check the link and try again." }, 503);
    }
  }

  if (/^(?:\w+:|(?:www\.)?(?:open\.spotify\.com|spotify\.link|youtube\.com|youtu\.be|music\.youtube\.com)\/)/i.test(query)) {
    return reply(
      { error: "For audio-only playback, search by song name, paste a Spotify track link, or load an audio file from your device." },
      400
    );
  }

  if (query.length > 120) {
    return reply({ error: "Use a shorter song or artist name." }, 400);
  }

  try {
    if (hasSpotifyCredentials()) {
      try {
        return await searchSpotify(query);
      } catch {
        return await searchPreviews(query);
      }
    }
    return await searchPreviews(query);
  } catch {
    return reply({ error: "Song search is temporarily unavailable. Try again shortly." }, 503);
  }
}

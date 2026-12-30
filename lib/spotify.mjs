const spotifyIdPattern = /^[a-zA-Z0-9]{22}$/;
const audiusIdPattern = /^[a-zA-Z0-9_-]{3,32}$/;

export function spotifyTrackId(value) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("spotify:track:")) {
    const id = trimmed.slice("spotify:track:".length);
    return spotifyIdPattern.test(id) ? id : null;
  }
  const normalized = /^(?:www\.)?open\.spotify\.com\//i.test(trimmed)
    ? `https://${trimmed}`
    : trimmed;
  try {
    const url = new URL(normalized);
    if (
      (url.protocol !== "https:" && url.protocol !== "http:") ||
      url.hostname.toLowerCase() !== "open.spotify.com" ||
      url.username ||
      url.password
    ) {
      return null;
    }
    const path = url.pathname.match(
      /^\/(?:intl-[a-z]{2}(?:-[a-z0-9]+)?\/)?track\/([a-zA-Z0-9]{22})\/?$/i
    );
    return path?.[1] ?? null;
  } catch {
    return null;
  }
}

export function trackUrl(id) {
  return `https://open.spotify.com/track/${id}`;
}

export function safeAudioUrl(url) {
  if (typeof url !== "string") return null;
  const trimmed = url.trim();
  if (/^https:\/\/p\.scdn\.co\/mp3-preview\/[a-zA-Z0-9?=&._-]+$/.test(trimmed)) {
    return trimmed;
  }
  if (/^https:\/\/audio-ssl\.itunes\.apple\.com\/[^\s]+$/i.test(trimmed)) {
    return trimmed;
  }
  if (/^https:\/\/discoveryprovider\.audius\.co\/v1\/tracks\/[a-zA-Z0-9_-]{3,32}\/stream$/i.test(trimmed)) {
    return trimmed;
  }
  return null;
}

export function trackInfo(id, title, artist, artwork, previewUrl = null) {
  if (!spotifyIdPattern.test(id) || typeof title !== "string" || !title.trim()) return null;
  const image =
    typeof artwork === "string" &&
    /^https:\/\/(?:i\.scdn\.co|[a-z0-9-]+\.spotifycdn\.com)\/image\/[a-zA-Z0-9]+$/.test(artwork)
      ? artwork
      : null;
  return {
    id: `sp-${id}`,
    spotifyId: id,
    source: "spotify",
    title: title.trim(),
    artist: typeof artist === "string" ? artist.trim() : "",
    image,
    url: trackUrl(id),
    audioUrl: safeAudioUrl(previewUrl),
    fullLength: false,
  };
}

export function previewTrackInfo(trackId, title, artist, artwork, previewUrl) {
  if (!trackId || typeof title !== "string" || !title.trim()) return null;
  const audio = safeAudioUrl(previewUrl);
  if (!audio) return null;
  const hiResArt =
    typeof artwork === "string" &&
    /^https:\/\/is[0-9]+-ssl\.mzstatic\.com\/image\/thumb\/[^\s]+$/i.test(artwork)
      ? artwork.replace(/\/[0-9]+x[0-9]+bb\.[a-z]+$/i, "/600x600bb.jpg")
      : null;
  return {
    id: `pv-${String(trackId).replace(/[^a-zA-Z0-9_-]/g, "")}`,
    source: "preview",
    title: title.trim(),
    artist: typeof artist === "string" ? artist.trim() : "",
    image: hiResArt,
    audioUrl: audio,
    fullLength: false,
  };
}

export function audiusTrackInfo(trackId, title, artist, artwork, durationSec) {
  if (!audiusIdPattern.test(String(trackId || "")) || typeof title !== "string" || !title.trim()) {
    return null;
  }
  const safeArt =
    typeof artwork === "string" && /^https:\/\/[^\s]+$/i.test(artwork)
      ? artwork
      : null;
  const stream = safeAudioUrl(`https://discoveryprovider.audius.co/v1/tracks/${trackId}/stream`);
  if (!stream) return null;
  return {
    id: `au-${trackId}`,
    source: "audius",
    title: title.trim(),
    artist: typeof artist === "string" ? artist.trim() : "",
    image: safeArt,
    audioUrl: stream,
    durationSec: typeof durationSec === "number" && durationSec > 0 ? Math.round(durationSec) : null,
    fullLength: true,
  };
}

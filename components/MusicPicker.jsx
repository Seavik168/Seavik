"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Disc3, FileAudio, Plus, Search, X } from "lucide-react";
import { spotifyTrackId } from "../lib/spotify.mjs";

export function SpotifyIcon() {
  return <span className="spotify-mark" aria-hidden="true" />;
}

const formatDuration = (sec) =>
  `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;

export default function MusicPicker({ catalogEnabled, onChoose }) {
  const dialog = useRef(null);
  const input = useRef(null);
  const request = useRef(null);
  const [query, setQuery] = useState("");
  const [tracks, setTracks] = useState(null);
  const [message, setMessage] = useState("");
  const [waiting, setWaiting] = useState(false);

  const value = query.trim();
  const isSpotifyLink = Boolean(spotifyTrackId(value));

  useEffect(() => () => request.current?.abort(), []);

  function reset(text = "") {
    request.current?.abort();
    setWaiting(false);
    setQuery(text);
    setTracks(null);
    setMessage("");
  }

  function choose(song) {
    dialog.current.close();
    onChoose(song);
  }

  async function submit(event) {
    event.preventDefault();
    if (!value || waiting) return;
    const controller = new AbortController();
    request.current = controller;
    setWaiting(true);
    setTracks(null);
    setMessage("");
    try {
      const response = await fetch("/api/spotify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: value }),
        signal: controller.signal,
      });
      const data = await response.json();
      if (controller.signal.aborted) return;
      if (data.error) setMessage(data.error);
      else if (data.tracks?.length) setTracks(data.tracks);
      else setMessage("No songs found. Try another title or artist.");
    } catch {
      if (!controller.signal.aborted) {
        setMessage("Couldn’t connect. Check your connection and try again.");
      }
    } finally {
      if (!controller.signal.aborted) setWaiting(false);
    }
  }

  return (
    <>
      <button
        type="button"
        className="find-song"
        aria-haspopup="dialog"
        onClick={() => {
          dialog.current.showModal();
          input.current.focus();
        }}
      >
        {catalogEnabled ? (
          <SpotifyIcon />
        ) : (
          <Search size={16} strokeWidth={2.1} aria-hidden="true" />
        )}
        <span>{catalogEnabled ? "Search Spotify" : "Find song"}</span>
      </button>

      <dialog
        className="music-picker"
        aria-labelledby="picker-heading"
        ref={dialog}
        onClose={() => reset()}
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current.close();
        }}
      >
        <div className="picker-panel">
          <div className="picker-heading">
            <h2 id="picker-heading">Make a song card</h2>
            <button
              type="button"
              aria-label="Close song search"
              onClick={() => dialog.current.close()}
            >
              <X size={20} />
            </button>
          </div>
          <p>
            Search any song, paste a Spotify track link, or load a full MP3 from your device to play directly on the deck.
          </p>
          <form onSubmit={submit}>
            {isSpotifyLink || catalogEnabled ? (
              <SpotifyIcon />
            ) : (
              <Search size={18} strokeWidth={2.1} className="picker-search-ico" aria-hidden="true" />
            )}
            <input
              id="music-search-query"
              name="song-query"
              ref={input}
              type="search"
              maxLength={512}
              placeholder="Song name, artist, or Spotify link"
              aria-label="Song name, artist, or Spotify link"
              autoComplete="off"
              value={query}
              onChange={(event) => reset(event.target.value)}
            />
            <button
              type="submit"
              disabled={!value || waiting}
              aria-label={isSpotifyLink ? "Look up Spotify track" : "Search songs"}
            >
              <ArrowRight size={20} />
            </button>
          </form>

          <div role="status" className="picker-feedback">
            {waiting ? "Searching songs…" : message}
          </div>

          {tracks && (
            <ul aria-label="Song results" className="picker-results">
              {tracks.map((track) => {
                const badge =
                  track.source === "audius" && track.durationSec
                    ? `Full · ${formatDuration(track.durationSec)}`
                    : track.source === "audius"
                      ? "Full track"
                      : track.source === "spotify"
                        ? track.audioUrl
                          ? "Spotify · Audio ready"
                          : "Spotify"
                        : "30s preview";
                const subtitle = track.artist ? `${track.artist} · ${badge}` : badge;

                return (
                  <li key={track.id}>
                    <div className="picker-track-meta">
                      {track.image ? (
                        <img
                          alt=""
                          width="48"
                          height="48"
                          src={track.image}
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <Disc3 />
                      )}
                      <span>
                        <strong>{track.title}</strong>
                        <small>{subtitle}</small>
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => choose(track)}
                      aria-label={`Make card for ${track.title}`}
                    >
                      <Plus size={16} /> Card
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          <label className="picker-file">
            <FileAudio size={23} />
            <span>
              <strong>Play a full song from your device</strong>
              <small>Full MP3 / WAV · Stays in this browser, no upload.</small>
            </span>
            <input
              id="music-local-file"
              name="audio-file"
              type="file"
              accept="audio/*"
              onChange={(event) => {
                const file = event.target.files[0];
                event.target.value = "";
                if (!file) return;
                if (
                  !file.type.startsWith("audio/") ||
                  !document.createElement("audio").canPlayType(file.type)
                ) {
                  setMessage("Choose a supported audio file, such as an MP3.");
                  return;
                }
                choose({
                  id: "file",
                  source: "local",
                  fullLength: true,
                  title: file.name.replace(/\.[^.]+$/, ""),
                  src: URL.createObjectURL(file),
                });
              }}
            />
            <Plus size={18} />
          </label>
        </div>
      </dialog>
    </>
  );
}

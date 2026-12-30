"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  AudioLines,
  Disc3,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { SONGS } from "../data/music";
import MusicPicker, { SpotifyIcon } from "./MusicPicker";
import ThemeToggle from "./ThemeToggle";
import useCardScanner from "./useCardScanner";

const number = (value) => String(value).padStart(2, "0");
const time = (seconds) => `${Math.floor(seconds / 60)}:${number(Math.floor(seconds % 60))}`;

function Contactless() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3.1" strokeLinecap="round">
      <path d="M7 15q3 5 0 10m6-14q6 9 0 18m6-22q9 13 0 26m6-30q12 17 0 34" />
    </svg>
  );
}

function Spectrum({ graph, playing, color }) {
  const canvas = useRef(null);
  useEffect(() => {
    const ctx = canvas.current.getContext("2d");
    const analyser = graph.current?.analyser;
    const levels = analyser && new Uint8Array(analyser.frequencyBinCount);
    const animate = playing && analyser && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame;
    function paint() {
      if (animate) analyser.getByteFrequencyData(levels);
      ctx.clearRect(0, 0, 600, 84);
      ctx.fillStyle = color;
      for (let i = 0; i < 75; i++) {
        const band = Math.floor(1 + 190 * (i / 75) ** 2);
        const idle = (Math.sin(i * 0.55) + 1.2) * (Math.cos(i * 0.24) + 1.3);
        const height = animate ? 4 + 80 * (levels[band] / 255) ** 2 : 5 + 12 * idle;
        ctx.fillRect(i * 8 + 1, (84 - height) / 2, 4, height);
      }
      if (animate) frame = requestAnimationFrame(paint);
    }
    paint();
    return () => cancelAnimationFrame(frame);
  }, [graph, playing, color]);
  return <canvas aria-hidden="true" width="600" height="84" ref={canvas} />;
}

function SongCard({ song, index, scanner, selected }) {
  const flying = scanner.scanning === index;
  const held = scanner.carried === index;
  const hasArtwork = Boolean(song.image || song.url || song.src || song.audioUrl);
  const subtitle = song.artist || song.genre;
  const [imgSrc, setImgSrc] = useState(song.image || "");

  useEffect(() => {
    setImgSrc(song.image || "");
  }, [song.image]);

  return (
    <div
      className="key-slot"
      data-album={hasArtwork ? "true" : undefined}
      style={{ "--tint": song.color }}
    >
      <button
        type="button"
        className="song-key"
        aria-label={`Scan ${song.title}, ${subtitle}`}
        aria-current={selected ? "true" : undefined}
        data-pose={held ? "held" : flying ? "scanning" : "rest"}
        {...scanner.cardProps(index)}
      >
        <span className="key-body" aria-hidden="true">
          <span
            className="key-print"
            style={hasArtwork ? undefined : { backgroundImage: `url(/music/${song.id}.svg)` }}
          >
            {imgSrc && (
              <span className="key-backdrop">
                <img src={imgSrc} alt="" draggable="false" referrerPolicy="no-referrer" />
              </span>
            )}
            <span className="key-id">{number(index + 1)}</span>
            <span className="key-hole" />
            <Contactless />
            {hasArtwork && (
              <span className="key-cover">
                {imgSrc ? (
                  <img
                    src={imgSrc}
                    alt=""
                    draggable="false"
                    referrerPolicy="no-referrer"
                    onError={() => {
                      if (song.fallbackImage && imgSrc !== song.fallbackImage) {
                        setImgSrc(song.fallbackImage);
                      } else {
                        setImgSrc("");
                      }
                    }}
                  />
                ) : (
                  <Disc3 />
                )}
              </span>
            )}
            <span className="key-info">
              <strong>{song.title}</strong>
              <span className="key-meta">
                <span className="key-sub">{subtitle}</span>
                {song.source === "spotify" ? <span className="key-spotify" /> : <i />}
              </span>
            </span>
            {flying && <span className="key-beam" />}
          </span>
        </span>
      </button>
    </div>
  );
}

export default function MusicDeck({ catalogEnabled }) {
  const audio = useRef(null);
  const graph = useRef(null);
  const retried = useRef(new Set());
  const [index, setIndex] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(65);
  const [muted, setMuted] = useState(false);
  const [guest, setGuest] = useState(null);

  const songs = guest ? [...SONGS, guest] : SONGS;
  const song = songs[index];
  const playableAudio = song ? Boolean(song.audioUrl || song.src || song.audio || !song.url) : true;
  const scanner = useCardScanner(loadTrack);
  const scanning = scanner.scanning !== null;
  const tint = songs[scanner.carried ?? index]?.color || "#ff4d5a";
  const silent = muted || volume === 0;
  const stopped = duration > 0 && elapsed >= duration - 0.25 ? "Finished" : "Paused";
  const status =
    error ||
    (scanning
      ? "Scanning"
      : !playableAudio
        ? "No preview"
        : playing
          ? "Playing"
          : song
            ? stopped
            : "Standby");

  useEffect(() => {
    if (guest) scanner.cards.current[SONGS.length]?.focus({ preventScroll: true });
    return () => {
      if (guest?.src) URL.revokeObjectURL(guest.src);
    };
  }, [guest, scanner.cards]);

  function changeGuest(track) {
    if (index === SONGS.length) {
      audio.current.pause();
      audio.current.removeAttribute("src");
      audio.current.load();
      setIndex(null);
      setError("");
      setPlaying(false);
      setElapsed(0);
      setDuration(0);
    }
    if (!track) {
      setGuest(null);
      return;
    }
    const accent =
      track.source === "spotify"
        ? "#57e9a0"
        : track.source === "audius"
          ? "#a78bfa"
          : track.source === "preview"
            ? "#60a5fa"
            : "#ffca63";
    const fallbackGenre =
      track.source === "spotify"
        ? "Spotify"
        : track.source === "audius"
          ? "Full track"
          : track.source === "preview"
            ? "Preview"
            : "Local file";
    setGuest({
      ...track,
      color: accent,
      genre: track.artist || fallbackGenre,
    });
  }

  useEffect(() => {
    const player = audio.current;
    return () => {
      player.pause();
      graph.current?.context.close();
    };
  }, []);

  function setLevel(level) {
    const gain = graph.current?.gain;
    if (gain) gain.gain.setTargetAtTime(level / 100, graph.current.context.currentTime, 0.015);
    else audio.current.volume = level / 100;
  }

  function play() {
    const player = audio.current;
    setError("");
    const Context = window.AudioContext || window.webkitAudioContext;
    if (Context && !graph.current) {
      try {
        const context = new Context();
        const analyser = context.createAnalyser();
        analyser.fftSize = 512;
        const gain = context.createGain();
        gain.gain.value = silent ? 0 : volume / 100;
        context.createMediaElementSource(player).connect(analyser).connect(gain).connect(context.destination);
        graph.current = { context, analyser, gain };
      } catch {
        // The audio element can still play without a Web Audio visualizer.
      }
    }
    graph.current?.context.resume().catch(() => setError("Tap play"));
    setLevel(muted ? 0 : volume);
    player.play().catch((reason) => {
      if (reason.name !== "AbortError") setError(reason.name === "NotAllowedError" ? "Tap play" : "Try again");
    });
  }

  function loadTrack(next) {
    const player = audio.current;
    const track = songs[next];
    if (!track) return;
    setIndex(next);
    setElapsed(0);
    setDuration(0);
    setError("");

    const src = track.audioUrl || track.src || track.audio || (!track.url ? `/music/${track.id}.mp3` : null);
    if (!src) {
      player.pause();
      player.removeAttribute("src");
      player.load();
      setPlaying(false);
      return;
    }
    player.src = src;
    play();
  }

  function togglePlay() {
    if (!song || error) {
      scanner.scan(index ?? 0);
      return;
    }
    if (!playableAudio) return;
    if (audio.current.paused) play();
    else audio.current.pause();
  }

  function skip(direction) {
    const start = index ?? (direction === 1 ? -1 : 0);
    scanner.scan((start + direction + songs.length) % songs.length);
  }

  return (
    <>
      <header className="room-header">
        <Link href="/"><ArrowLeft size={17} /> Portfolio</Link>
        <MusicPicker catalogEnabled={catalogEnabled} onChoose={changeGuest} />
        <ThemeToggle className="room-theme" />
      </header>

      <div className="music-kit" style={{ "--signal": tint }} data-scanning={scanning}>
        <audio
          ref={audio}
          crossOrigin="anonymous"
          preload="none"
          onPlaying={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
          onError={async () => {
            const active = songs[index];
            if (active?.spotifyId && !retried.current.has(active.id)) {
              retried.current.add(active.id);
              try {
                const res = await fetch("/api/spotify", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ query: `https://open.spotify.com/track/${active.spotifyId}` }),
                });
                const fresh = (await res.json())?.tracks?.[0]?.audioUrl;
                if (fresh && audio.current) {
                  audio.current.src = fresh;
                  play();
                  return;
                }
              } catch {
                // Fall through to error display below.
              }
            }
            setPlaying(false);
            setError("Try again");
          }}
          onTimeUpdate={(event) => setElapsed(event.currentTarget.currentTime)}
          onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
        />

        <div className="deck-shell" ref={scanner.deck} data-over={scanner.over}>
          <div className="deck-face">
            <div className="deck-console">
              <div className="deck-brand" aria-hidden="true">
                <AudioLines strokeWidth={3} /> Seavik <span>Audio</span>
                <i className="deck-speaker" />
              </div>

              <div className="deck-screen">
                <div className="deck-status">
                  <span role="status">
                    {status}
                    <span className="sr-only">{song && ` — ${song.title}`}</span>
                  </span>
                  <span>{song ? `KEY ${number(index + 1)}` : "KEY —"}</span>
                </div>

                <strong title={song?.title}>{song?.title || "Ready to scan"}</strong>

                <Spectrum graph={graph} playing={playing} color={tint} />

                <div className="deck-seek">
                  <span>{time(elapsed)}</span>
                  <input
                    id="deck-seek"
                    name="seek"
                    aria-label="Seek"
                    type="range"
                    min="0"
                    max={duration || 1}
                    step="0.1"
                    disabled={!duration}
                    value={elapsed}
                    aria-valuetext={`${time(elapsed)} of ${time(duration)}`}
                    style={{ "--position": `${duration ? (100 * elapsed) / duration : 0}%` }}
                    onChange={(event) => {
                      audio.current.currentTime = Number(event.target.value);
                      setElapsed(audio.current.currentTime);
                    }}
                  />
                  <span>{time(duration)}</span>
                </div>
              </div>

              <div className="transport">
                <button type="button" aria-label="Previous song" onClick={() => skip(-1)}>
                  <SkipBack />
                </button>
                <button
                  type="button"
                  aria-label={playing ? "Pause" : "Play"}
                  disabled={!playableAudio}
                  className="deck-play"
                  onClick={togglePlay}
                >
                  {playing ? <Pause /> : <Play />}
                </button>
                <button type="button" aria-label="Next song" onClick={() => skip(1)}>
                  <SkipForward />
                </button>
                <button
                  type="button"
                  aria-label={silent ? "Unmute" : "Mute"}
                  disabled={!playableAudio}
                  className="deck-mute"
                  onClick={() => {
                    if (!volume) setVolume(65);
                    const nextMuted = !silent;
                    setMuted(nextMuted);
                    setLevel(nextMuted ? 0 : volume || 65);
                  }}
                >
                  {silent ? <VolumeX /> : <Volume2 />}
                </button>
                <label className="volume-dial" title={`Volume ${silent ? 0 : volume}% · Drag left or right`}>
                  <span style={{ transform: `rotate(${(silent ? 0 : volume) * 2.7 - 135}deg)` }} />
                  <input
                    id="deck-volume"
                    name="volume"
                    aria-label="Volume"
                    disabled={!playableAudio}
                    type="range"
                    min="0"
                    max="100"
                    value={silent ? 0 : volume}
                    onChange={(event) => {
                      const level = Number(event.target.value);
                      setVolume(level);
                      setMuted(false);
                      setLevel(level);
                    }}
                  />
                </label>
              </div>
            </div>

            <div className="reader-bed">
              <div className="reader-pad" ref={scanner.reader} aria-hidden="true">
                <i /><i /><i /><i />
                <Contactless />
                <span>{scanner.over ? "Release" : scanning ? "Reading" : "Scan here"}</span>
              </div>
            </div>
          </div>
        </div>

        <div
          className="song-rack"
          data-guest={!!guest}
          role="group"
          aria-label="Song cards"
          aria-describedby="deck-help"
        >
          {songs.map((item, i) => (
            <SongCard key={item.id} song={item} index={i} scanner={scanner} selected={i === index} />
          ))}
        </div>

        {guest && (
          <div className="guest-summary">
            {guest.url ? (
              <a href={guest.url} target="_blank" rel="noreferrer">
                {guest.source === "spotify" && <SpotifyIcon />}
                <span>
                  {guest.title}
                  {guest.artist && ` — ${guest.artist}`}
                </span>{" "}
                <ArrowUpRight size={16} />
              </a>
            ) : (
              <span>
                {guest.title}
                {guest.artist ? ` — ${guest.artist}` : ""}
              </span>
            )}
            <button type="button" aria-label="Remove song card" onClick={() => changeGuest(null)}>
              <X size={16} />
            </button>
          </div>
        )}
      </div>
    </>
  );
}

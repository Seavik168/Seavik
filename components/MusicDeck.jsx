"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  AudioLines,
  ChevronLeft,
  ChevronRight,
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

function SongCard({ song, index, scanner, selected, slotRef, slotStyle }) {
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
      ref={slotRef}
      className="key-slot"
      data-album={hasArtwork ? "true" : undefined}
      data-active-flight={flying || held ? "true" : undefined}
      style={{ "--tint": song.color, ...slotStyle }}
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

function wrapDelta(value, count) {
  let d = ((value % count) + count) % count;
  if (d > count / 2) d -= count;
  return d;
}

export default function MusicDeck({ catalogEnabled, embedded = false }) {
  const audio = useRef(null);
  const graph = useRef(null);
  const retried = useRef(new Set());
  const [hasCatalog, setHasCatalog] = useState(Boolean(catalogEnabled));
  const [index, setIndex] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(65);
  const [muted, setMuted] = useState(false);
  const [guest, setGuest] = useState(null);

  useEffect(() => {
    if (typeof catalogEnabled === "boolean") {
      setHasCatalog(catalogEnabled);
      return;
    }
    let active = true;
    fetch("/api/spotify")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && typeof data.catalogEnabled === "boolean") {
          setHasCatalog(data.catalogEnabled);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [catalogEnabled]);

  const songs = guest ? [...SONGS, guest] : SONGS;
  const song = songs[index];
  const playableAudio = song ? Boolean(song.audioUrl || song.src || song.audio || !song.url) : true;

  // Embedded 3D horizontal Cover-Flow carousel state (zero vertical clipping for flying NFC scans).
  const railRef = useRef(null);
  const slotRefs = useRef([]);
  const carouselState = useRef({
    pos: 1,
    target: null,
    velocity: 0,
    swiping: false,
    hovered: false,
    inView: true,
    stride: 180,
    maxVisible: 2.42,
    pausedUntil: 0,
    lockedCard: null,
  });
  const [centeredIndex, setCenteredIndex] = useState(1);

  const centerOnCard = useCallback((cardIdx, pauseMs = 3600) => {
    const st = carouselState.current;
    const count = songs.length;
    const delta = wrapDelta(cardIdx - st.pos, count);
    st.target = st.pos + delta;
    st.velocity = 0;
    st.pausedUntil = performance.now() + pauseMs;
  }, [songs.length]);

  const handleBeforeScan = useCallback((cardIdx) => {
    if (!embedded) return;
    const st = carouselState.current;
    st.lockedCard = cardIdx;
    st.target = null;
    st.pausedUntil = performance.now() + 5000;
    const el = slotRefs.current[cardIdx];
    if (el) {
      const rel = wrapDelta(cardIdx - st.pos, songs.length);
      const abs = Math.abs(rel);
      const x = rel * st.stride;
      const arcY = Math.min(abs * abs, 4.5) * 5.2;
      el.style.transform = `translate3d(${x.toFixed(2)}px, ${arcY.toFixed(2)}px, 0)`;
      el.style.opacity = "1";
      el.style.zIndex = "50";
      el.style.pointerEvents = "auto";
    }
  }, [embedded, songs.length]);

  const handleScanComplete = useCallback((cardIdx) => {
    if (!embedded) return;
    carouselState.current.lockedCard = null;
    centerOnCard(cardIdx, 5000);
  }, [embedded, centerOnCard]);

  const handleSwipeStart = useCallback(() => {
    const st = carouselState.current;
    st.swiping = true;
    st.target = null;
    st.velocity = 0;
  }, []);

  const handleSwipeMove = useCallback((dx) => {
    const st = carouselState.current;
    st.pos -= dx / Math.max(120, st.stride);
  }, []);

  const handleSwipeEnd = useCallback((velPx) => {
    const st = carouselState.current;
    st.swiping = false;
    const cardVel = -velPx / Math.max(120, st.stride);
    const projected = st.pos + cardVel * 4.5;
    st.target = Math.round(projected);
    st.velocity = 0;
    st.pausedUntil = performance.now() + 2600;
  }, []);

  const scanner = useCardScanner(loadTrack, {
    carousel: embedded,
    onSwipeStart: handleSwipeStart,
    onSwipeMove: handleSwipeMove,
    onSwipeEnd: handleSwipeEnd,
    onBeforeScan: handleBeforeScan,
    onScanComplete: handleScanComplete,
  });
  const scanning = scanner.scanning !== null;
  const carried = scanner.carried;
  const tint = songs[carried ?? index]?.color || "#ff4d5a";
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

  // 60fps smooth 3D scroll & gentle idle glide loop for embedded carousel.
  useEffect(() => {
    if (!embedded) return;
    const rail = railRef.current;
    if (!rail) return;

    const count = songs.length;
    const reducedMedia = window.matchMedia("(prefers-reduced-motion: reduce)");

    function measure() {
      const w = rail.clientWidth || 600;
      const isNarrow = w < 560;
      carouselState.current.stride = isNarrow
        ? Math.max(132, Math.min(156, w * 0.42))
        : Math.max(160, Math.min(184, w * 0.175));
      carouselState.current.maxVisible = isNarrow
        ? 1.48
        : Math.min(2.42, (w / 2) / carouselState.current.stride + 0.25);
    }

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(rail);

    const io = new IntersectionObserver(
      ([entry]) => {
        carouselState.current.inView = entry.isIntersecting;
      },
      { threshold: 0.08 }
    );
    io.observe(rail);

    let rafId = 0;
    let lastTs = performance.now();
    let lastRounded = -1;

    function layoutCards() {
      const st = carouselState.current;
      const stride = st.stride;
      const maxVis = st.maxVisible;
      const reduced = reducedMedia.matches;

      for (let i = 0; i < count; i++) {
        const el = slotRefs.current[i];
        if (!el) continue;
        const rel = wrapDelta(i - st.pos, count);
        const abs = Math.abs(rel);
        const isFlying = st.lockedCard === i || scanner.scanning === i || scanner.carried === i;
        const x = rel * stride;
        const arcY = reduced ? 0 : Math.min(abs * abs, 4.5) * 5.2;
        if (isFlying) {
          // Keep flying/carried slot unscaled and flat so card-to-scanner coordinates match screen space 1:1.
          el.style.transform = `translate3d(${x.toFixed(2)}px, ${arcY.toFixed(2)}px, 0)`;
          el.style.opacity = "1";
          el.style.zIndex = "50";
          el.style.pointerEvents = "auto";
          el.dataset.focal = "true";
          continue;
        }
        const scale = reduced ? 1 : 1.03 - Math.min(abs, 2.5) * 0.062;
        const rotY = reduced ? 0 : Math.max(-24, Math.min(24, -rel * 9.5));
        const fadeStart = Math.max(0.85, maxVis - 0.65);
        const opacity = Math.max(0, Math.min(1, (maxVis - abs) / Math.max(0.35, maxVis - fadeStart)));

        el.style.transform = `translate3d(${x.toFixed(2)}px, ${arcY.toFixed(2)}px, 0) scale(${scale.toFixed(4)}) rotateY(${rotY.toFixed(2)}deg)`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(Math.max(1, Math.round(24 - abs * 6)));
        el.style.pointerEvents = opacity < 0.25 ? "none" : "auto";
        el.dataset.focal = abs < 0.42 ? "true" : "false";
      }

      const nearest = ((Math.round(st.pos) % count) + count) % count;
      if (nearest !== lastRounded) {
        lastRounded = nearest;
        setCenteredIndex(nearest);
      }
    }

    function tick(now) {
      const dt = Math.min(0.05, Math.max(0.004, (now - lastTs) / 1000));
      lastTs = now;
      const st = carouselState.current;
      const reduced = reducedMedia.matches;

      if (!st.swiping && st.lockedCard === null && scanner.scanning === null && scanner.carried === null) {
        if (st.target !== null) {
          const diff = st.target - st.pos;
          if (reduced || Math.abs(diff) < 0.002) {
            st.pos = st.target;
            st.target = null;
          } else {
            st.pos += diff * (1 - Math.exp(-dt * 9.5));
          }
        } else if (
          !reduced &&
          st.inView &&
          !st.hovered &&
          !playing &&
          now > st.pausedUntil
        ) {
          // Gentle, hypnotic continuous showcase glide when idle.
          st.pos += dt * 0.2;
        }
      }

      layoutCards();
      rafId = requestAnimationFrame(tick);
    }

    layoutCards();
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
    };
  }, [embedded, songs.length, playing, scanner.scanning, scanner.carried]);

  useEffect(() => {
    if (scanner.scanning === null && scanner.carried === null) {
      carouselState.current.lockedCard = null;
    }
  }, [scanner.scanning, scanner.carried]);

  useEffect(() => {
    if (embedded && guest) centerOnCard(SONGS.length, 4500);
    if (guest) scanner.cards.current[SONGS.length]?.focus({ preventScroll: true });
    return () => {
      if (guest?.src) URL.revokeObjectURL(guest.src);
    };
  }, [embedded, guest, scanner.cards, centerOnCard]);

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

  function stepRail(delta) {
    const st = carouselState.current;
    const base = st.target !== null ? Math.round(st.target) : Math.round(st.pos);
    st.target = base + delta;
    st.pausedUntil = performance.now() + 3600;
  }

  function handleRailWheel(event) {
    if (!embedded) return;
    if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
    event.preventDefault();
    const st = carouselState.current;
    st.target = null;
    st.pos += event.deltaX / Math.max(150, st.stride * 1.15);
    st.pausedUntil = performance.now() + 2800;
  }

  const audioElement = (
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
  );

  const hardwareDeck = (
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
  );

  const guestBanner = guest && (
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
  );

  if (embedded) {
    return (
      <section
        id="music"
        className="block-section music-section"
        aria-labelledby="music-title"
        style={{ "--signal": tint }}
        data-scanning={scanning}
      >
        {audioElement}
        <h2 id="music-title" className="sr-only">Music deck</h2>
        <span id="deck-help" className="sr-only">
          Swipe through Spotify cards, tap one to play, or drag it onto the scanner.
        </span>

        <div className="music-open-stage">
          <div className="music-deck-unit" style={{ "--signal": tint }} data-scanning={scanning}>
            {hardwareDeck}
          </div>

          <div
            ref={railRef}
            className="music-rail-viewport"
            onPointerEnter={() => { carouselState.current.hovered = true; }}
            onPointerLeave={() => { carouselState.current.hovered = false; }}
            onWheel={handleRailWheel}
          >
            <div
              className="song-rack song-rack-carousel"
              role="group"
              aria-label="Song cards"
              aria-describedby="deck-help"
            >
              {songs.map((item, i) => (
                <SongCard
                  key={item.id}
                  song={item}
                  index={i}
                  scanner={scanner}
                  selected={i === index}
                  slotRef={(el) => { slotRefs.current[i] = el; }}
                />
              ))}
            </div>
          </div>

          <div className="music-rail-controls" aria-label="Card rail navigation">
            <div className="music-rail-pager">
              <button
                type="button"
                className="rail-nav-btn"
                aria-label="Scroll cards left"
                onClick={() => stepRail(-1)}
              >
                <ChevronLeft size={16} />
              </button>
              <div className="rail-dots" role="tablist" aria-label="Select card">
                {songs.map((item, i) => {
                  const isFocused = i === (index ?? centeredIndex);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={isFocused}
                      aria-label={`Center ${item.title}`}
                      className="rail-dot"
                      data-active={i === centeredIndex ? "true" : undefined}
                      data-playing={i === index ? "true" : undefined}
                      style={{ "--dot-color": item.color }}
                      onClick={() => centerOnCard(i, 4500)}
                    />
                  );
                })}
              </div>
              <button
                type="button"
                className="rail-nav-btn"
                aria-label="Scroll cards right"
                onClick={() => stepRail(1)}
              >
                <ChevronRight size={16} />
              </button>
            </div>
            <span className="music-rail-sep" aria-hidden="true" />
            <MusicPicker catalogEnabled={hasCatalog} onChoose={changeGuest} />
          </div>

          {guestBanner}
        </div>
      </section>
    );
  }

  return (
    <>
      <header className="room-header">
        <Link href="/"><ArrowLeft size={17} /> Portfolio</Link>
        <MusicPicker catalogEnabled={hasCatalog} onChoose={changeGuest} />
        <ThemeToggle className="room-theme" />
      </header>
      <div className="music-kit" style={{ "--signal": tint }} data-scanning={scanning}>
        {audioElement}
        {hardwareDeck}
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
        {guestBanner}
      </div>
    </>
  );
}

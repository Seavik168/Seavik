import MusicDeck from "../../components/MusicDeck";
import "./music.css";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Music deck",
  description: "Pick a song card and scan it on Mao Seavik’s interactive music player.",
  alternates: { canonical: "/music" },
};

export default function MusicPage() {
  const catalogEnabled = Boolean(
    process.env.SPOTIFY_CLIENT_ID?.trim() && process.env.SPOTIFY_CLIENT_SECRET?.trim()
  );

  return (
    <main className="listening-room">
      <div className="room-stage">
        <h1>Music deck<span>.</span></h1>
        <p id="deck-help">Drag a card to the scanner or tap it to play.</p>
        <MusicDeck catalogEnabled={catalogEnabled} />
      </div>
    </main>
  );
}

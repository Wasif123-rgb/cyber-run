import '../styles/home.css'

interface HomePageProps {
  onPlay: () => void
  onLevels: () => void
  onScores: () => void
  onSettings: () => void
}

export default function HomePage({
  onPlay,
  onLevels,
  onScores,
  onSettings,
}: HomePageProps) {
  return (
    <main className="cyber-home">
      <img
        className="cyber-home-art"
        src="/cyber-home.png"
        alt="Cyber Run Neon City game menu"
      />

      <div className="home-hotspots">
        <button
          className="home-hotspot hotspot-start"
          onClick={onPlay}
          aria-label="Start Run"
          title="Start Run"
        />

        <button
          className="home-hotspot hotspot-scores"
          onClick={onScores}
          aria-label="High Scores"
          title="High Scores"
        />

        <button
          className="home-hotspot hotspot-levels"
          onClick={onLevels}
          aria-label="Mission Select"
          title="Mission Select"
        />

        <button
          className="home-hotspot hotspot-settings"
          onClick={onSettings}
          aria-label="Settings"
          title="Settings"
        />
      </div>
    </main>
  )
}

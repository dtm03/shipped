export function DemoBanner({ compact }: { compact?: boolean }) {
  return (
    <div className={`demo-banner ${compact ? 'demo-banner-compact' : ''}`}>
      <strong>Demo-Modus</strong>
      <span>
        Konten werden nur in diesem Browser gespeichert (kein Server). Für echte Anbieter und Kunden bräuchtest du später
        ein Backend – z. B. Supabase im Free Tier, oft noch kostenlos neben statischem Hosting auf Vercel.
      </span>
    </div>
  )
}
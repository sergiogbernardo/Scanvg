const HUB_URL = 'https://sergiogbernardo.github.io/';
const BYTEVG_URL = 'https://sergiogbernardo.github.io/Bytevg/';

export default function TopBar() {
  return (
    <header className="sticky top-0 z-20 border-b border-emerald-500/10 bg-black/60 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 lg:px-6">
        <div className="flex items-baseline gap-3">
          <span className="font-display text-lg font-bold tracking-tight text-emerald-300">Scanvg</span>
          <span className="hidden font-mono text-xs text-slate-500 sm:inline">
            monte seu scan no browser
          </span>
        </div>

        <nav className="flex items-center gap-4 font-mono text-xs">
          <span className="flex items-center gap-1.5 text-slate-400">
            <span className="h-1.5 w-1.5 animate-pulse-live rounded-full bg-emerald-400" />
            client-side
          </span>
          <a href={BYTEVG_URL} className="text-slate-400 transition hover:text-emerald-300">
            Bytevg
          </a>
          <a href={HUB_URL} className="text-slate-400 transition hover:text-emerald-300">
            hub ↗
          </a>
        </nav>
      </div>
    </header>
  );
}

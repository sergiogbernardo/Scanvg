export default function Hero() {
  return (
    <section className="bg-grid-glow px-4 pb-2 pt-10 text-center lg:px-6">
      <h1 className="mx-auto max-w-3xl font-display text-3xl font-bold leading-tight text-slate-100 sm:text-4xl">
        Gerador de comandos de scan <span className="text-emerald-300">+</span> recon da sua rede
      </h1>
      <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-400">
        Monte comandos prontos de <span className="font-mono text-emerald-300/80">nmap</span>,{' '}
        <span className="font-mono text-emerald-300/80">masscan</span>,{' '}
        <span className="font-mono text-emerald-300/80">rustscan</span> e descoberta de rede, e veja
        as informações da sua conexão. Tudo roda no navegador — nenhum pacote sai daqui.
      </p>
    </section>
  );
}

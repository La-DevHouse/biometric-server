// Lo que se ve al instante al cambiar de página en el panel, mientras el servidor
// arma la siguiente. Next la precarga junto con cada enlace visible, así que el clic
// responde enseguida aunque los datos tarden (docs de Next: file-conventions/loading).
// Va acompañada de la barra de NavigationProgress.

const block = "animate-pulse bg-neutral-200";

export default function Loading() {
  return (
    <div className="flex max-w-[1100px] flex-col gap-[22px]" aria-busy="true">
      <p className="m-0 flex items-center gap-2 text-sm text-text/70" role="status">
        <span className="inline-block h-[14px] w-[14px] animate-spin rounded-full border-2 border-accent border-t-transparent" aria-hidden />
        Cargando…
      </p>
      <div className="grid gap-[18px]" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))" }} aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={`${block} h-[92px]`} />
        ))}
      </div>
      <div className="flex flex-col gap-2" aria-hidden>
        <div className={`${block} h-[22px] w-[40%]`} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className={`${block} h-[38px]`} />
        ))}
      </div>
    </div>
  );
}

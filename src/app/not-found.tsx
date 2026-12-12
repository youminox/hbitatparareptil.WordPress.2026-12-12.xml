import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="wrap flex min-h-[65vh] flex-col items-center justify-center pt-[90px] text-center">
        <span className="eyebrow">Página no encontrada</span>
        <h1 className="mt-3 font-display text-4xl font-extrabold text-[#0e241d] sm:text-5xl">
          404 · Este terrario no está aquí
        </h1>
        <p className="mt-4 max-w-md text-[var(--muted)]">
          Es posible que la ruta haya sido consolidada o retirada durante nuestra auditoría editorial.
          Puedes explorar nuestras guías verificadas desde la portada.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-primary text-sm">
            Ir a la portada
          </Link>
          <Link href="/tipos-de-terrarios/" className="btn btn-ghost text-sm">
            Ver Tipos de Terrarios
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}

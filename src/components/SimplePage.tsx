import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import ClientEffects from "@/components/ClientEffects";

export default function SimplePage({
  title,
  eyebrow,
  path,
  children,
}: {
  title: string;
  eyebrow: string;
  path: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <Header />
      <main className="pt-[68px]">
        <section className="border-b border-[var(--line)] bg-gradient-to-b from-[#eef7f1] to-white py-12">
          <div className="wrap max-w-4xl">
            <Breadcrumbs items={[{ name: title, href: path }]} />
            <span className="eyebrow mt-5">{eyebrow}</span>
            <h1 className="mt-3 font-display text-3xl font-extrabold text-[#0e241d] sm:text-5xl">
              {title}
            </h1>
          </div>
        </section>

        <section className="wrap max-w-4xl py-12">
          <div className="prose-rh">{children}</div>
        </section>
      </main>
      <Footer />
      <ClientEffects />
    </>
  );
}

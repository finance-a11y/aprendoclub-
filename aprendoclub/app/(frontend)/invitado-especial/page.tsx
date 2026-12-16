import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FORM_URL, getHorarios, hasToken } from "./clickup";
import { GuestForm } from "./guest-form";

const title = "Invitación especial | aprendoclub";
const description =
  "Trae tu tema a aprendoclub: una sesión en vivo de 60 minutos con nuestros estudiantes.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/invitado-especial" },
  // Página de invitación: se comparte por enlace y no compite en Google.
  robots: { index: false, follow: false },
  openGraph: {
    title,
    description,
    url: "/invitado-especial",
    images: [{ url: "/invitado-especial/invitados.webp", width: 1070, height: 607 }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/invitado-especial/invitados.webp"] },
};

export const revalidate = 300;

const PASOS = [
  {
    title: "Traes tu tema",
    text: "Eso que ya hiciste, probaste o aprendiste a golpes. No necesitas un discurso perfecto.",
  },
  {
    title: "Das una clase en vivo",
    text: "Es una llamada de 60 minutos. Tú compartes y nosotros tomamos nota.",
  },
  {
    title: "Los estudiantes te preguntan",
    text: "Varios estudiantes te preguntan en vivo. O sea, una conversación de verdad, no un monólogo.",
  },
];

export default async function InvitadoEspecialPage() {
  const horarios = await getHorarios();

  return (
    <>
      <a href="#formulario" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[var(--primary)] focus:px-4 focus:py-2">
        Ir al formulario
      </a>
      <header className="flex justify-center px-6 py-6">
        <Link href="/" aria-label="aprendoclub, ir al inicio" className="inline-flex min-h-11 items-center">
          <Image src="/logo.svg" alt="" width={160} height={31} priority />
        </Link>
      </header>

      <main className="mx-auto max-w-5xl px-6 pb-20">
        <section className="text-center">
          <p className="inline-block rounded-full bg-[var(--primary)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.15em]">
            Invitación personal
          </p>
          <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-semibold leading-tight md:text-5xl">
            Esta página es para ti. Ven como{" "}
            <span className="box-decoration-clone rounded-md bg-[var(--accent)] px-2 text-black">invitado especial</span>
          </h1>
          <p className="mx-auto mt-6 max-w-[60ch] text-lg text-white/80">
            Hola. Nos encantaría que traigas tu tema a aprendoclub y lo compartas en vivo con nuestra
            comunidad de SEO y marketing.
          </p>
          <a href="#formulario" className="mt-8 inline-flex min-h-14 items-center rounded-lg bg-[var(--accent)] px-8 text-lg font-semibold text-black hover:brightness-110">
            Contar mi tema
          </a>
          <Image
            src="/invitado-especial/invitados.webp"
            alt="Clases e invitados especiales: profesionales que ya participaron en aprendoclub"
            width={1070}
            height={607}
            priority
            sizes="(min-width: 896px) 848px, 100vw"
            className="mx-auto mt-12 h-auto w-full max-w-4xl rounded-2xl border border-white/10"
          />
        </section>

        <section aria-labelledby="como-funciona" className="mt-20">
          <h2 id="como-funciona" className="text-center text-3xl font-semibold md:text-4xl">
            Cómo funciona
          </h2>
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {PASOS.map((paso, i) => (
              <li key={paso.title} className="rounded-2xl border border-white/10 bg-[var(--surface-card)] p-8">
                <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--accent)] font-semibold text-black">
                  {i + 1}
                </span>
                <h3 className="mt-5 text-xl font-semibold">{paso.title}</h3>
                <p className="mt-2 text-white/80">{paso.text}</p>
              </li>
            ))}
          </ol>
          <p className="mx-auto mt-10 max-w-[60ch] text-center text-lg text-white/80">
            Somos más de 300 estudiantes y profesionales activos. Aquí debatimos estrategias y
            compartimos lo que sí funciona. Y queremos escucharte.
          </p>
        </section>

        <section id="formulario" aria-labelledby="formulario-titulo" className="mx-auto mt-20 max-w-3xl scroll-mt-6">
          <h2 id="formulario-titulo" className="text-center text-3xl font-semibold md:text-4xl">
            Cuéntanos sobre ti
          </h2>
          <p className="mt-3 text-center text-white/80">
            Así te conocemos mejor y cuadramos la fecha contigo.
          </p>
          <div className="mt-10">
            {hasToken() && horarios.length > 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[var(--surface-card)] p-6 md:p-10">
                <GuestForm horarios={horarios} />
              </div>
            ) : (
              // Respaldo: sin token o si ClickUp falla, mostramos el form original.
              <>
                <iframe src={FORM_URL} title="Formulario de invitados especiales" className="h-[1400px] w-full rounded-2xl bg-white" />
                <p className="mt-4 text-center">
                  <a href={FORM_URL} className="underline">Abrir el formulario en otra pestaña</a>
                </p>
              </>
            )}
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 px-6 py-8 text-center text-sm text-white/70">
        <p>
          aprendoclub ·{" "}
          <Link href="/politica-privacidad" className="inline-flex min-h-11 items-center underline">
            Política de privacidad
          </Link>
        </p>
      </footer>
    </>
  );
}

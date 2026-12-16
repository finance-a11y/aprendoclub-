"use client";

import { useActionState, useEffect, useRef } from "react";
import { submitGuest, type FormState } from "./actions";
import type { FieldName, Option } from "./clickup";

type Field = {
  name: FieldName;
  label: string;
  type?: string;
  autoComplete?: string;
  inputMode?: "url" | "tel" | "email";
  hint?: string;
  wide?: boolean;
};

const GROUPS: { legend: string; fields: Field[] }[] = [
  {
    legend: "Sobre ti",
    fields: [
      { name: "nombre", label: "Nombre y apellido", autoComplete: "name" },
      { name: "correo", label: "Correo electrónico", type: "email", autoComplete: "email" },
      {
        name: "telefono",
        label: "Teléfono o WhatsApp",
        type: "tel",
        autoComplete: "tel",
        hint: "Con código de país, por ejemplo +58 412 1234567",
      },
      { name: "ciudad", label: "Ciudad de residencia", autoComplete: "address-level2" },
      { name: "cargo", label: "Cargo actual y empresa o agencia", autoComplete: "organization-title", wide: true },
      { name: "red", label: "LinkedIn o Instagram", inputMode: "url", hint: "Pega el enlace de tu perfil" },
      { name: "portafolio", label: "Portafolio o CV", inputMode: "url", hint: "Un enlace: tu web, Drive o Notion" },
    ],
  },
  {
    legend: "Tu clase",
    fields: [
      { name: "tema", label: "¿Qué tema quieres traer?", wide: true },
      { name: "horario", label: "¿Qué horario te queda mejor para presentarte en vivo?", wide: true },
      { name: "otrosTemas", label: "¿De qué otros temas te gustaría hablar en una próxima sesión?", wide: true },
    ],
  },
];

const control =
  "mt-2 block min-h-12 w-full rounded-lg border border-white/40 bg-[var(--bg-primary)] px-4 text-base text-white aria-[invalid=true]:border-[#ff8a8a]";

export function GuestForm({ horarios }: { horarios: Option[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(submitGuest, {
    status: "idle",
  });
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);

  // Lleva el foco al primer error o a la confirmación.
  useEffect(() => {
    if (state.status === "ok") doneRef.current?.focus();
    if (state.status === "error") {
      formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    }
  }, [state]);

  if (state.status === "ok") {
    return (
      <div ref={doneRef} tabIndex={-1} role="status" className="rounded-2xl border border-[var(--accent)]/40 bg-[var(--surface-card)] p-8 text-center">
        <p className="text-2xl font-semibold text-[var(--accent)]">¡Listo! Ya recibimos tu propuesta.</p>
        <p className="mt-3 text-white/80">
          El equipo te escribe para cuadrar la fecha y los detalles. Gracias por querer compartir lo que sabes.
        </p>
      </div>
    );
  }

  return (
    <form ref={formRef} action={action} noValidate className="space-y-10">
      {GROUPS.map((group) => (
        <fieldset key={group.legend}>
          <legend className="text-xs font-semibold uppercase tracking-[0.15em] text-[var(--accent)]">
            {group.legend}
          </legend>
          <div className="mt-4 grid gap-6 md:grid-cols-2">
            {group.fields.map((f) => {
              const error = state.errors?.[f.name];
              const describedBy =
                [f.hint && `${f.name}-hint`, error && `${f.name}-error`].filter(Boolean).join(" ") || undefined;
              const shared = {
                id: f.name,
                name: f.name,
                required: true,
                defaultValue: state.values?.[f.name] ?? "",
                "aria-invalid": error ? true : undefined,
                "aria-describedby": describedBy,
                className: control,
              };
              return (
                <div key={f.name} className={f.wide ? "md:col-span-2" : undefined}>
                  <label htmlFor={f.name} className="block text-sm font-medium text-white">
                    {f.label}
                  </label>
                  {f.name === "horario" ? (
                    // La key vuelve a montar el select para que conserve lo elegido tras un error.
                    <select key={shared.defaultValue} {...shared}>
                      <option value="">Elige un horario</option>
                      {horarios.map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.name}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input {...shared} type={f.type ?? "text"} inputMode={f.inputMode} autoComplete={f.autoComplete} maxLength={500} />
                  )}
                  {f.hint && (
                    <p id={`${f.name}-hint`} className="mt-2 text-sm text-white/70">
                      {f.hint}
                    </p>
                  )}
                  {error && (
                    <p id={`${f.name}-error`} className="mt-2 text-sm font-medium text-[#ff8a8a]">
                      {error}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </fieldset>
      ))}

      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label htmlFor="sitio_web">No llenes este campo</label>
        <input id="sitio_web" name="sitio_web" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div>
        <p role="alert" className="mb-4 text-sm font-medium text-[#ff8a8a] empty:mb-0">
          {state.message}
        </p>
        <button
          type="submit"
          disabled={pending}
          className="min-h-14 w-full rounded-lg bg-[var(--accent)] px-8 text-lg font-semibold text-black transition hover:brightness-110 disabled:opacity-60"
        >
          {pending ? "Enviando…" : "Quiero ser invitado especial"}
        </button>
        <p className="mt-3 text-center text-sm text-white/70">
          Todos los campos son obligatorios. Usamos tus datos solo para coordinar tu sesión.
        </p>
      </div>
    </form>
  );
}

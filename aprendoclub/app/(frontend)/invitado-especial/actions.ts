"use server";

import { createGuestTask, getHorarios, type FieldName } from "./clickup";
import { notifyTeam } from "./email";

export type FormState = {
  status: "idle" | "ok" | "error";
  message?: string;
  errors?: Partial<Record<FieldName, string>>;
  values?: Partial<Record<FieldName, string>>;
};

const LABELS: Record<FieldName, string> = {
  nombre: "Nombre y apellido",
  telefono: "Teléfono",
  ciudad: "Ciudad de residencia",
  cargo: "Cargo actual y empresa o agencia",
  red: "LinkedIn o Instagram",
  correo: "Correo electrónico",
  portafolio: "Portafolio o CV",
  tema: "Tema propuesto",
  horario: "Horario preferido",
  otrosTemas: "Otros temas para una próxima sesión",
};

/** Acepta «linkedin.com/in/x», que es como la gente suele pegar su perfil. */
function toUrl(raw: string): string | null {
  try {
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    return url.hostname.includes(".") ? url.href : null;
  } catch {
    return null;
  }
}

export async function submitGuest(_prev: FormState, data: FormData): Promise<FormState> {
  // Trampa para bots: las personas no ven este campo.
  if (data.get("sitio_web")) return { status: "ok" };

  const values = Object.fromEntries(
    (Object.keys(LABELS) as FieldName[]).map((key) => [
      key,
      String(data.get(key) ?? "").trim().slice(0, 500),
    ]),
  ) as Record<FieldName, string>;
  const typed = { ...values };

  const errors: FormState["errors"] = {};
  for (const key of Object.keys(LABELS) as FieldName[]) {
    if (!values[key]) errors[key] = "Completa este campo.";
  }

  if (values.correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.correo)) {
    errors.correo = "Revisa el correo. Ejemplo: nombre@dominio.com";
  }
  if (values.telefono) {
    const phone = values.telefono.replace(/[^\d+ ]/g, "");
    const digits = phone.replace(/\D/g, "").length;
    if (!phone.startsWith("+") || digits < 8 || digits > 15) {
      errors.telefono = "Incluye el código de país. Ejemplo: +58 412 1234567";
    }
    values.telefono = phone;
  }
  for (const key of ["red", "portafolio"] as const) {
    if (!values[key]) continue;
    const url = toUrl(values[key]);
    if (url) values[key] = url;
    else errors[key] = "Pega un enlace válido. Ejemplo: linkedin.com/in/tu-nombre";
  }

  const horarios = await getHorarios();
  const horario = horarios.find((o) => o.id === values.horario);
  if (values.horario && !horario) errors.horario = "Elige un horario de la lista.";

  if (Object.keys(errors).length) {
    return {
      status: "error",
      message: "Faltan detalles. Revisa los campos marcados.",
      errors,
      values: typed,
    };
  }

  const summary = (Object.keys(LABELS) as FieldName[])
    .map((key) => `**${LABELS[key]}:** ${key === "horario" ? horario!.name : values[key]}`)
    .join("\n\n");

  const [saved, emailed] = await Promise.all([
    createGuestTask(values, summary).catch((error) => {
      console.error("[invitado-especial]", error);
      return false;
    }),
    notifyTeam(values, summary),
  ]);

  // Basta con que llegue por una de las dos vías para no perder la propuesta.
  return saved || emailed
    ? { status: "ok" }
    : {
        status: "error",
        message: "No pudimos enviar tu propuesta. Tus respuestas siguen aquí; intenta de nuevo.",
        values: typed,
      };
}

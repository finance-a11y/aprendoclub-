// Server-only: el token nunca llega al navegador (solo lo importan la página y la server action).
const API = "https://api.clickup.com/api/v2";
const LIST_ID = "901327313941"; // «Invitados especiales | Registro»

export const FORM_URL =
  "https://forms.clickup.com/90131720021/f/2ky49tun-18593/Z135PWDW19RMNPTOZK";

// Los mismos campos personalizados que usa el form de ClickUp.
export const FIELDS = {
  nombre: "54870369-0546-4f10-bdaa-471e412beed7",
  telefono: "eda731f7-b37a-4ee8-98e7-497126e92e0e",
  ciudad: "3386a48c-3aaf-44d7-8555-a570c8d56d52",
  cargo: "6c2a7f82-0218-40ef-af75-1600dd95667f",
  red: "4b36dd5c-7300-437b-894a-e809b7ad8220",
  correo: "b4cd9113-3558-45be-8495-a4dbf5ac2ac5",
  portafolio: "6be2e86e-4b30-4a4a-b8a9-7f357391cdfb",
  tema: "97a98402-a489-4819-a290-ca8efeaa0b40",
  horario: "1a33baef-e941-47cc-aab4-d61d0448fee2",
  otrosTemas: "0d5ffb89-61d3-40a2-8170-10d6f7f194fe",
} as const;

export type FieldName = keyof typeof FIELDS;
export type Option = { id: string; name: string };

export const hasToken = () => Boolean(process.env.CLICKUP_API_TOKEN);

function clickup(path: string, init?: RequestInit & { next?: { revalidate: number } }) {
  return fetch(`${API}${path}`, {
    ...init,
    headers: {
      Authorization: process.env.CLICKUP_API_TOKEN!,
      "Content-Type": "application/json",
    },
  });
}

/** Lee los horarios desde ClickUp para que un cambio allá se refleje aquí. */
export async function getHorarios(): Promise<Option[]> {
  if (!hasToken()) return [];
  try {
    const res = await clickup(`/list/${LIST_ID}/field`, { next: { revalidate: 300 } });
    if (!res.ok) return [];
    const { fields } = (await res.json()) as {
      fields: { id: string; type_config?: { options?: Option[] } }[];
    };
    const options = fields.find((f) => f.id === FIELDS.horario)?.type_config?.options;
    return options?.map(({ id, name }) => ({ id, name })) ?? [];
  } catch {
    return [];
  }
}

export async function createGuestTask(
  values: Record<FieldName, string>,
  summary: string,
): Promise<boolean> {
  const send = (skip: FieldName[]) =>
    clickup(`/list/${LIST_ID}/task`, {
      method: "POST",
      body: JSON.stringify({
        name: `${values.nombre} - ${values.tema}`,
        markdown_description: summary,
        custom_fields: (Object.keys(FIELDS) as FieldName[])
          .filter((key) => !skip.includes(key) && values[key])
          .map((key) => ({ id: FIELDS[key], value: values[key] })),
      }),
    });

  let res = await send([]);
  // ClickUp valida el teléfono con reglas estrictas. La descripción conserva el
  // número, así que reintentamos sin ese campo antes que perder la propuesta.
  if (res.status === 400) res = await send(["telefono"]);
  if (!res.ok) console.error("[invitado-especial] ClickUp", res.status, await res.text());
  return res.ok;
}

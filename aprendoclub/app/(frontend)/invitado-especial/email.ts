// Server-only: aviso al equipo cada vez que llega una propuesta.
import { getPayloadClient } from "@/lib/payload";

const TEAM_EMAIL = "hola@aprendoclub.com";

export async function notifyTeam(guest: { nombre: string; correo: string; tema: string }, summary: string) {
  // Sin la clave, Payload solo escribe el correo en consola: no cuenta como enviado.
  if (!process.env.RESEND_API_KEY) {
    console.error("[invitado-especial] Falta RESEND_API_KEY: no salió el aviso por correo.");
    return false;
  }
  try {
    const payload = await getPayloadClient();
    await payload.sendEmail({
      to: TEAM_EMAIL,
      // «Responder» le escribe directo a la persona invitada.
      replyTo: guest.correo,
      subject: `Invitado especial: ${guest.nombre} propone «${guest.tema}»`.replace(/\s+/g, " "),
      text: `${summary.replaceAll("**", "")}\n\nResponde este correo para escribirle a ${guest.nombre}.`,
    });
    return true;
  } catch (error) {
    console.error("[invitado-especial] correo", error);
    return false;
  }
}

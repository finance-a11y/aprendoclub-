/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Anuncia el asistente chat.aprendoclub.com en /diplomado.
 *
 * Simula por defecto. Solo escribe con APPLY=1:
 *   npx payload run scripts/add-diplomado-chat-asistente.ts
 *   APPLY=1 npx payload run scripts/add-diplomado-chat-asistente.ts
 *
 * Sin migraciones: usa bloques y colecciones existentes. Se puede correr dos veces
 * sin duplicar contenido. Publicar SOLO cuando menciones y adjuntos estén en producción.
 */
import { existsSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { getPayload } from 'payload'
import config from '../payload.config'
import { BENEFICIO, FEATURE_PLAN, faqs, seccion } from './data/asistente-seccion'

const EYEBROW = seccion.eyebrow
const IMAGENES = 'public/diplomado/asistente'

const APPLY = process.env.APPLY === '1'
const ctx = { context: { disableRevalidate: true } }

async function run() {
  const payload = await getPayload({ config })

  const { docs } = await payload.find({
    collection: 'pages',
    where: { slug: { equals: 'programas/diplomado' } },
    limit: 1,
    depth: 0,
  })
  const page: any = docs[0]
  if (!page) throw new Error('No existe la página "programas/diplomado"')

  const layout: any[] = structuredClone(page.layout)
  const block = (type: string) => {
    const found = layout.find((b) => b.blockType === type)
    if (!found) throw new Error(`Falta el bloque ${type}: la página cambió, revisar antes de aplicar`)
    return found
  }

  const howItWorks = block('howItWorks')
  const benefits = block('diplomadoBenefits')
  const pricing = block('diplomadoPricing')
  const faqRef = block('faqRef')

  const falta = !layout.some((b) => b.eyebrow === EYEBROW)
  // Se arma sin imágenes; al aplicar se suben a "media" y se enlazan.
  const nueva: any = {
    ...seccion,
    items: seccion.items.map(({ archivo: _archivo, alt: _alt, ...item }) => ({ ...item })),
  }
  if (falta) {
    for (const { archivo } of seccion.items) {
      if (!existsSync(join(IMAGENES, archivo))) throw new Error('Falta la imagen ' + archivo)
    }
    layout.splice(layout.indexOf(howItWorks) + 1, 0, nueva)
    console.log('+ sección nueva después de "Cómo funciona"')
  }
  if (!benefits.items.some((i: any) => i.texto === BENEFICIO)) {
    benefits.items.push({ texto: BENEFICIO })
    console.log('+ tarjeta en el ecosistema')
  }
  if (!pricing.features.some((f: any) => f.text === FEATURE_PLAN)) {
    pricing.features.push({ text: FEATURE_PLAN })
    console.log('+ línea en el plan')
  }

  const { docs: existentes } = await payload.find({
    collection: 'faq',
    where: { page: { equals: 'diplomado' } },
    limit: 100,
    depth: 0,
  })
  const nuevas = faqs.filter((f) => !existentes.some((e: any) => e.question === f.question))
  nuevas.forEach((f) => console.log('+ FAQ: ' + f.question))

  if (!APPLY) {
    console.log('[simulación] no se escribió nada. Orden de bloques resultante:')
    console.log(layout.map((b) => b.blockType).join(' > '))
    return
  }

  // Sin este token las imágenes caen en el disco local y salen rotas en el sitio.
  if (falta && !process.env.BLOB_READ_WRITE_TOKEN) {
    throw new Error('Falta BLOB_READ_WRITE_TOKEN: no se escribió nada')
  }

  const respaldo = join(tmpdir(), `diplomado-layout-${Date.now()}.json`)
  writeFileSync(respaldo, JSON.stringify({ layout: page.layout }))
  console.log('respaldo: ' + respaldo)

  if (falta) {
    for (const [i, { archivo, alt }] of seccion.items.entries()) {
      const media = await payload.create({
        collection: 'media',
        data: { alt },
        filePath: join(IMAGENES, archivo),
        ...ctx,
      })
      nueva.items[i].image = media.id
    }
  }

  let orden = Math.max(0, ...existentes.map((e: any) => e.orden ?? 0))
  for (const faq of nuevas) {
    const creada = await payload.create({
      collection: 'faq',
      data: { ...faq, page: 'diplomado', orden: ++orden },
      ...ctx,
    })
    faqRef.items = [...(faqRef.items ?? []), creada.id]
  }

  await payload.update({ collection: 'pages', id: page.id, data: { layout }, ...ctx })
  console.log('aplicado')
}

await run()

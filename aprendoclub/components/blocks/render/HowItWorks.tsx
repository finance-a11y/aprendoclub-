'use client'

import { useRef } from 'react'
import Image from 'next/image'
import { useInView } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Eyebrow } from '@/components/ui/eyebrow'
import { BlurFade } from '@/components/ui/blur-fade'
import { LucideIcon } from '@/lib/blocks/icons'
import type { HowItWorksBlock as HowItWorksBlockType } from '@/payload-types'

/**
 * Render de 'howItWorks': eyebrow/título + items[]{icon,titulo,descripcion,
 * iconMode,image} + ctaLabel/ctaHref. Espeja components/diplomado/how-it-works.tsx
 * (grid de tarjetas 2/3 columnas + CTA final). iconMode 'image' (IMG-01, Phase
 * 24, assets reales desde 24-02) reusa el mismo patrón de recorte 12x12 que
 * FeatureGrid.tsx en vez del ícono lucide.
 */
export function HowItWorks({ block }: { block: HowItWorksBlockType }) {
  // Cards con imagen van primero (fila de arriba), cards con ícono después —
  // pedido explícito de Juan tras revisar /diplomado. Sort estable: preserva
  // el orden relativo dentro de cada grupo.
  const items = [...(block.items ?? [])].sort((a, b) => {
    const aImage = a.iconMode === 'image' ? 0 : 1
    const bImage = b.iconMode === 'image' ? 0 : 1
    return aImage - bImage
  })
  // Video sin autoplay: la persona decide cuándo reproducirlo y oír la música.
  const isVideo = block.ctaHref?.endsWith('.mp4')
  // Con video arriba y una captura por tarjeta, cada captura pasa a ser una
  // fila grande con su texto al lado, alternando.
  const isRows = isVideo && items.every((item) => item.iconMode === 'image')
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-50px' })

  return (
    <section ref={ref} className="section-spacing">
      <div className="mx-auto max-w-6xl container-padding">
        {block.eyebrow && <Eyebrow className="mb-4 block">{block.eyebrow}</Eyebrow>}

        <h2 className="max-w-3xl text-balance text-[1.75rem] font-bold leading-[1.2] text-white md:text-4xl">
          {block.titulo}
        </h2>
        {block.subtitulo && (
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-gray-400">
            {block.subtitulo}
          </p>
        )}

        {isVideo && (
          <video
            className="mt-10 aspect-video w-full rounded-2xl border border-[var(--border-card)]"
            src={block.ctaHref ?? undefined}
            poster={block.ctaHref?.replace(/\.mp4$/, '-poster.avif')}
            aria-label={block.ctaLabel ?? block.titulo}
            controls
            playsInline
            preload="none"
            aria-describedby="demo-descripcion"
          />
        )}
        {isVideo && (
          // Alternativa en texto: el video no tiene voz, solo música.
          <p id="demo-descripcion" className="sr-only">
            Video sin voz, con música de fondo. Se escribe @ para mencionar a una coach, se
            envía una pregunta sobre palabras clave y se recorre la respuesta con sus fuentes.
            Después se adjunta una imagen y el asistente sugiere cómo mejorar un título y una
            meta descripción.
          </p>
        )}

        {isRows && (
          <div className="mt-16 flex flex-col gap-12 md:gap-20">
            {items.map((item, i) => {
              const media = item.image && typeof item.image === 'object' ? item.image : null
              return (
                <div
                  key={item.id ?? i}
                  className={`flex flex-col gap-6 md:items-center md:gap-10 ${
                    i % 2 ? 'md:flex-row-reverse' : 'md:flex-row'
                  }`}
                >
                  {media?.url && (
                    <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-[var(--border-card)] md:w-3/5">
                      <Image
                        src={media.url}
                        alt={media.alt ?? item.titulo}
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    </div>
                  )}
                  <div className="md:w-2/5">
                    <h3 className="mb-3 text-xl font-bold text-white md:text-2xl">{item.titulo}</h3>
                    {item.descripcion && (
                      <p className="leading-relaxed text-gray-400 md:text-lg">{item.descripcion}</p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        <div className={isRows ? 'hidden' : 'mt-12 flex flex-wrap justify-center gap-6'}>
          {!isRows && items.map((item, i) => {
            const isImageMode = item.iconMode === 'image'
            const media =
              isImageMode && item.image && typeof item.image === 'object' ? item.image : null

            return (
              <BlurFade
                key={item.id ?? i}
                delay={i * 0.08}
                isInView={isInView}
                className={
                  // Con 4 tarjetas, 2x2: evita una huérfana y deja legibles las capturas.
                  items.length === 4
                    ? 'w-full md:w-[calc(50%-0.75rem)]'
                    : 'w-full md:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)]'
                }
              >
              <div className="h-full overflow-hidden rounded-2xl border border-[var(--border-card)] bg-[var(--surface-card)]">
                {isImageMode ? (
                  media && media.url ? (
                    <div className="relative aspect-video w-full">
                      <Image
                        src={media.url}
                        alt={media.alt ?? item.titulo}
                        fill
                        className="object-cover"
                        // Fotos reales ya livianas (8-17KB, avif) — inmunes a
                        // la cuota de Vercel Image Optimization agotada
                        // (mismo issue diagnosticado en Fase 29).
                        unoptimized
                      />
                    </div>
                  ) : (
                    <div className="aspect-video w-full border-b border-dashed border-white/20" />
                  )
                ) : null}
                <div className="p-6">
                  {!isImageMode && (
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--primary)]/10">
                      <LucideIcon name={item.icon} className="h-6 w-6 text-[var(--primary-light)]" />
                    </div>
                  )}
                  <h3 className="mb-2 font-semibold text-white">{item.titulo}</h3>
                  {item.descripcion && (
                    <p className="text-sm leading-relaxed text-gray-400">
                      {item.descripcion}
                    </p>
                  )}
                </div>
              </div>
              </BlurFade>
            )
          })}
        </div>

        {!isVideo && block.ctaLabel && block.ctaHref && (
          <div className="mt-10 text-center">
            <Button
              href={block.ctaHref}
              target="_blank"
              rel="noopener noreferrer"
              variant="primary"
              size="lg"
            >
              {block.ctaLabel}
            </Button>
          </div>
        )}
      </div>
    </section>
  )
}

export default HowItWorks

'use client'

import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ExternalLink, Trophy, Users, MapPin } from 'lucide-react'

const competitions = [
  { title: "ICPC", description: "International Collegiate Programming Contest. La más prestigiosa del mundo.", url: "https://icpc.global/", image: "/icpc.png", scope: "Mundial", type: "Universitario", tags: ["ICPC", "Equipos"] },
  { title: "IOI", description: "International Olympiad in Informatics para estudiantes de secundaria.", url: "https://ioinformatics.org/", image: "/ioi.png", scope: "Mundial", type: "Olimpiada", tags: ["Secundaria", "Algoritmos"] },
  { title: "CodeVita", description: "Competencia global de TCS con premios y oportunidades laborales.", url: "https://codevita.tcsapps.com/", image: "/codevita.jpg", scope: "Global", type: "TCS", tags: ["TCS", "Empleo"] },
  { title: "Codificadas", description: "Competencia de TCS exclusiva para mujeres en Latinoamérica.", url: "https://tcscodificadas.com/", image: "/codificadas.jpg", scope: "Latam", type: "TCS", tags: ["Mujeres", "Latinoamérica"] },
  { title: "IEEEXtreme", description: "Competencia global de 24 horas organizada por IEEE.", url: "https://ieeextreme.org/", image: "/ieeextreme.jpg", scope: "Global", type: "24h", tags: ["IEEE", "24 horas"] },
  { title: "TPP", description: "Torneo Peruano de Programación. Competencia nacional estilo ICPC.", url: "https://www.facebook.com/TorneoPeruanoDeProgramacion", image: "/tpp.jpg", scope: "Perú", type: "ICPC", tags: ["Nacional", "Perú"] },
  { title: "TPPFem", description: "Torneo Peruano de Programación Femenino.", url: "https://www.facebook.com/TPPFem", image: "/tppfem.jpg", scope: "Perú", type: "Femenino", tags: ["Mujeres", "Nacional"] },
]

const scopeColors = {
  'Mundial': 'bg-primary/10 text-primary border-primary/30',
  'Global': 'bg-trading-up/10 text-trading-up border-trading-up/30',
  'Latam': 'bg-amber-900/30 text-amber-400 border-amber-700/50',
  'Perú': 'bg-blue-900/30 text-blue-400 border-blue-700/50',
}

const communities = [
  { title: "CPC UNJFSC", description: "Club de Programación Competitiva de la UNJFSC (Huacho).", url: "https://www.facebook.com/cpcunjfsc", image: "/cpcunjfsc.jpg", location: "Huacho", type: "Universidad", tags: ["Perú", "UNJFSC"] },
  { title: "GPC UPC", description: "Grupo de Programación Competitiva de la UPC (Lima).", url: "https://www.facebook.com/gpcupc", image: "/gpcupc.jpg", location: "Lima", type: "Universidad", tags: ["Perú", "UPC"] },
  { title: "CPC UTEC", description: "Club de Programación Competitiva de la UTEC (Lima).", url: "https://www.facebook.com/CPC.UTEC", image: "/cpcutec.jpg", location: "Lima", type: "Universidad", tags: ["Perú", "UTEC"] },
  { title: "Coder Bloom", description: "Comunidad peruana de programación con entrenamiento y eventos.", url: "https://www.facebook.com/coderbloom", image: "/coderbloom.jpg", location: "Perú", type: "Comunidad", tags: ["Entrenamiento", "Eventos"] },
]

export default function CommunityPage() {
  return (
    <div className="max-w-5xl mx-auto space-y-12 mb-10 animate-fade-in">
      {/* Sección 1: Competiciones */}
      <section id="competiciones" className="space-y-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-caption text-primary font-medium uppercase tracking-wider">
            <Trophy className="h-4 w-4" />
            Eventos
          </div>
          <h1 className="text-display-sm text-on-surface">Competiciones</h1>
          <p className="text-body-md text-muted max-w-2xl">
            Las competencias más importantes a nivel nacional e internacional.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 auto-rows-fr">
          {competitions.map((c, i) => (
            <Card key={i} className="h-full overflow-hidden rounded-xl transition-all hover:bg-surface-elevated group border border-hairline/60 hover:border-primary/30">
              <div className="aspect-[4/3] bg-surface-elevated flex items-center justify-center p-6">
                <img src={c.image} alt={c.title} className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105" />
              </div>
              <div className="flex min-h-[13.5rem] flex-col p-4">
                <div className="flex items-center gap-1.5">
                  <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-sm border ${scopeColors[c.scope]}`}>{c.scope}</span>
                  <Badge variant="secondary" className="text-[10px]">{c.type}</Badge>
                </div>
                <h3 className="mt-2 text-body-md font-semibold text-on-surface">{c.title}</h3>
                <p className="text-body-sm text-muted line-clamp-2">{c.description}</p>
                <div className="flex flex-wrap gap-1 pt-1">
                  {c.tags.map(t => <Badge key={t} variant="outline" className="text-[10px]">{t}</Badge>)}
                </div>
                <a href={c.url} target="_blank" rel="noopener noreferrer" className="mt-auto pt-3">
                  <Button size="xs" className="gap-1">
                    <ExternalLink className="h-3 w-3" />
                    Conoce más
                  </Button>
                </a>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Sección 2: Comunidades */}
      <section id="comunidades" className="space-y-6 pt-4 border-t border-hairline/60">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-caption text-primary font-medium uppercase tracking-wider">
            <Users className="h-4 w-4" />
            Comunidades
          </div>
          <h2 className="text-display-sm text-on-surface">Comunidades</h2>
          <p className="text-body-md text-muted max-w-2xl">
            Grupos y clubes para aprender y entrenar con otros.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {communities.map((c, i) => (
            <a
              key={i}
              href={c.url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl bg-surface-card overflow-hidden transition-all hover:bg-surface-elevated group border border-hairline/60 hover:border-primary/30"
            >
              <div className="aspect-[16/9] bg-surface-elevated flex items-center justify-center p-6">
                <img src={c.image} alt={c.title} className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105" />
              </div>
              <div className="p-4 space-y-2">
                <div className="flex items-center gap-2">
                  <h3 className="text-title-sm text-on-surface">{c.title}</h3>
                </div>
                <div className="flex items-center gap-3 text-caption text-muted">
                  <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{c.location}</span>
                  <span className="flex items-center gap-1"><Users className="h-3 w-3" />{c.type}</span>
                </div>
                <p className="text-body-sm text-muted">{c.description}</p>
                <div className="flex flex-wrap gap-1 pt-1">
                  {c.tags.map(t => <Badge key={t} variant="secondary" className="text-[10px]">{t}</Badge>)}
                </div>
                <div className="pt-1">
                  <span className="inline-flex items-center gap-1 text-caption text-primary group-hover:underline">
                    Visitar <ExternalLink className="h-3 w-3" />
                  </span>
                </div>
              </div>
            </a>
          ))}
        </div>
      </section>
    </div>
  )
}

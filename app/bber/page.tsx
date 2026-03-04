import { LeadForm } from "@/components/bber/lead-form"
import { ScrollToTopButton } from "@/components/bber/scroll-to-top-button"
import { CheckCircle2, Star } from "lucide-react"
import Image from "next/image"

const benefits = [
  "Aprende a crear un presupuesto que realmente funcione",
  "Descubre como eliminar deudas de forma estrategica",
  "Conoce los secretos de la inversion inteligente",
  "Construye tu fondo de emergencia en tiempo record",
]

const stats = [
  { value: "10,000+", label: "Estudiantes" },
  { value: "4.9/5", label: "Calificacion" },
  { value: "98%", label: "Satisfaccion" },
]

const testimonials = [
  {
    name: "Maria Garcia",
    role: "Emprendedora",
    content: "Gracias a BBER pude organizar mis finanzas y ahora tengo mi primer fondo de inversiones.",
    rating: 5,
  },
  {
    name: "Carlos Rodriguez",
    role: "Ingeniero",
    content: "En 6 meses logre salir de mis deudas siguiendo el metodo que ensenan. Totalmente recomendado.",
    rating: 5,
  },
  {
    name: "Ana Martinez",
    role: "Doctora",
    content: "Por fin entiendo como funciona el dinero. La guia es clara y practica.",
    rating: 5,
  },
]

const features = [
  {
    title: "Evita deudas de consumo",
    description: "Aprende a identificar y evitar las trampas del consumismo que te mantienen endeudado.",
    image: "/images/bber-evita-deudas.jpeg",
  },
  {
    title: "Fondo de Emergencia",
    description: "Ahorra de 3 a 6 meses de tus gastos basicos para protegerte ante cualquier imprevisto.",
    image: "/images/bber-fondo-emergencia.jpeg",
  },
  {
    title: "Define tus Metas Financieras",
    description: "Decide que objetivos financieros quieres alcanzar y trabaja para lograrlos.",
    image: "/images/bber-metas-financieras.jpeg",
  },
]

export default function BBERLandingPage() {
  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <header className="relative z-10 py-6">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Image
            src="/images/bber-logo.jpeg"
            alt="BBER Logo"
            width={140}
            height={50}
            className="h-10 w-auto"
          />
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background decorations */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 h-[500px] w-[500px] rounded-full bg-violet-600/20 blur-[120px]" />
          <div className="absolute top-1/2 -left-40 h-[400px] w-[400px] rounded-full bg-violet-600/10 blur-[100px]" />
          <div className="absolute bottom-0 right-1/4 h-[300px] w-[300px] rounded-full bg-yellow-500/10 blur-[80px]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-16 items-center">
            {/* Left Column - Copy */}
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-2 text-sm text-violet-300">
                <span className="h-2 w-2 rounded-full bg-yellow-400 animate-pulse" />
                <span>Educacion Financiera que Transforma</span>
              </div>

              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
                Deja de vivir{" "}
                <span className="text-yellow-400">al dia</span>{" "}
                y empieza a{" "}
                <span className="text-yellow-400">construir riqueza</span>
              </h1>

              <p className="text-lg text-gray-300 leading-relaxed">
                Aprende el sistema probado que ha ayudado a miles de personas a tomar control 
                de su dinero, eliminar deudas y comenzar a invertir — sin importar cuanto ganes.
              </p>

              {/* Benefits List */}
              <ul className="space-y-3">
                {benefits.map((benefit, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-yellow-400 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-200">{benefit}</span>
                  </li>
                ))}
              </ul>

              {/* Stats */}
              <div className="flex gap-8 pt-4">
                {stats.map((stat, index) => (
                  <div key={index} className="text-center">
                    <p className="text-2xl font-bold text-yellow-400">{stat.value}</p>
                    <p className="text-sm text-gray-400">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column - Form */}
            <div className="lg:pl-8">
              <div className="rounded-2xl border border-violet-500/30 bg-gradient-to-b from-violet-950/50 to-black/50 p-6 sm:p-8 backdrop-blur-sm shadow-2xl shadow-violet-500/10">
                <div className="mb-6 text-center">
                  <h2 className="text-2xl font-bold text-white">
                    Recibe tu regalo gratis
                  </h2>
                  <p className="mt-2 text-gray-400">
                    Elige tu recurso gratuito y comienza hoy
                  </p>
                </div>
                <LeadForm />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section with Images */}
      <section className="relative py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-white sm:text-4xl mb-4">
              Que vas a <span className="text-yellow-400">aprender</span>
            </h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Nuestro metodo te guia paso a paso hacia la libertad financiera
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {features.map((feature, index) => (
              <div
                key={index}
                className="group relative overflow-hidden rounded-2xl border border-violet-500/20 bg-gradient-to-b from-violet-950/30 to-black/30 transition-all hover:border-violet-500/40 hover:shadow-lg hover:shadow-violet-500/10"
              >
                <div className="aspect-square relative overflow-hidden">
                  <Image
                    src={feature.image}
                    alt={feature.title}
                    fill
                    className="object-cover transition-transform group-hover:scale-105"
                  />
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-white mb-2">{feature.title}</h3>
                  <p className="text-gray-400">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="border-y border-violet-500/20 bg-violet-950/20">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
            <div className="flex flex-col items-center justify-center gap-3 text-center">
              <div className="h-14 w-14 rounded-full bg-yellow-400/10 flex items-center justify-center">
                <span className="text-2xl">🎁</span>
              </div>
              <div>
                <p className="font-semibold text-white">100% Gratuito</p>
                <p className="text-sm text-gray-400">Sin costos ocultos</p>
              </div>
            </div>
            <div className="flex flex-col items-center justify-center gap-3 text-center">
              <div className="h-14 w-14 rounded-full bg-violet-500/10 flex items-center justify-center">
                <span className="text-2xl">👥</span>
              </div>
              <div>
                <p className="font-semibold text-white">Comunidad Activa</p>
                <p className="text-sm text-gray-400">Miles de miembros</p>
              </div>
            </div>
            <div className="flex flex-col items-center justify-center gap-3 text-center">
              <div className="h-14 w-14 rounded-full bg-yellow-400/10 flex items-center justify-center">
                <span className="text-2xl">📈</span>
              </div>
              <div>
                <p className="font-semibold text-white">Resultados Reales</p>
                <p className="text-sm text-gray-400">Metodo comprobado</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="relative py-16 lg:py-24">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/2 left-0 h-[400px] w-[400px] -translate-y-1/2 rounded-full bg-violet-600/10 blur-[100px]" />
          <div className="absolute top-1/2 right-0 h-[400px] w-[400px] -translate-y-1/2 rounded-full bg-yellow-500/5 blur-[100px]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white sm:text-4xl">
              Lo que dicen nuestros <span className="text-yellow-400">estudiantes</span>
            </h2>
            <p className="mt-4 text-gray-400">
              Miles de personas ya estan transformando su relacion con el dinero
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((testimonial, index) => (
              <div
                key={index}
                className="rounded-xl border border-violet-500/20 bg-gradient-to-b from-violet-950/30 to-black/30 p-6"
              >
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: testimonial.rating }).map((_, i) => (
                    <Star key={i} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-300 mb-4">{`"${testimonial.content}"`}</p>
                <div>
                  <p className="font-semibold text-white">{testimonial.name}</p>
                  <p className="text-sm text-gray-400">{testimonial.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="relative py-16 lg:py-24">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 h-[500px] w-[500px] rounded-full bg-violet-600/20 blur-[120px]" />
          <div className="absolute bottom-0 left-1/3 h-[300px] w-[300px] rounded-full bg-yellow-500/10 blur-[80px]" />
        </div>
        
        <div className="relative mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white sm:text-4xl mb-6">
            Tu futuro financiero <span className="text-yellow-400">comienza hoy</span>
          </h2>
          <p className="text-lg text-gray-300 mb-8">
            No esperes mas. Da el primer paso hacia la libertad financiera 
            con recursos gratuitos disenados para ti.
          </p>
          <ScrollToTopButton />
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-violet-500/20 py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center gap-4">
            <Image
              src="/images/bber-logo.jpeg"
              alt="BBER Logo"
              width={100}
              height={36}
              className="h-8 w-auto"
            />
            <p className="text-center text-sm text-gray-500">
              © {new Date().getFullYear()} BBER. Todos los derechos reservados.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}

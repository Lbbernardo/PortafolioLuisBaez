import { CheckCircle2, BookOpen, Video, ArrowRight, Mail } from "lucide-react"
import Link from "next/link"

interface ThankYouPageProps {
  searchParams: Promise<{ offer?: string }>
}

export default async function ThankYouPage({ searchParams }: ThankYouPageProps) {
  const params = await searchParams
  const offer = params.offer || "guia"
  const isGuide = offer === "guia"

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white flex items-center justify-center px-4">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -right-40 h-80 w-80 rounded-full bg-amber-500/10 blur-3xl" />
        <div className="absolute bottom-1/4 -left-40 h-80 w-80 rounded-full bg-amber-500/5 blur-3xl" />
      </div>

      <div className="relative max-w-2xl w-full text-center py-16">
        {/* Success Icon */}
        <div className="mb-8 inline-flex items-center justify-center">
          <div className="relative">
            <div className="absolute inset-0 rounded-full bg-green-500/20 blur-xl" />
            <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-green-400 to-green-600">
              <CheckCircle2 className="h-12 w-12 text-white" />
            </div>
          </div>
        </div>

        {/* Main Content */}
        <h1 className="text-4xl font-bold font-serif mb-4 sm:text-5xl">
          {isGuide ? "Tu guia esta en camino" : "Estas registrado"}
        </h1>
        
        <p className="text-xl text-slate-300 mb-8 max-w-md mx-auto">
          {isGuide 
            ? "Revisa tu bandeja de entrada en los proximos minutos."
            : "Te enviaremos los detalles de la clase en vivo muy pronto."
          }
        </p>

        {/* What's Next Card */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-8 mb-8 text-left backdrop-blur-sm">
          <div className="flex items-center gap-4 mb-6">
            {isGuide ? (
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/20">
                <BookOpen className="h-6 w-6 text-amber-400" />
              </div>
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/20">
                <Video className="h-6 w-6 text-amber-400" />
              </div>
            )}
            <div>
              <h2 className="text-lg font-semibold text-white">
                {isGuide ? "Guia: 7 Pasos para Dominar tus Finanzas" : "Masterclass de Inversion en Vivo"}
              </h2>
              <p className="text-slate-400">
                {isGuide ? "PDF - Descarga inmediata" : "Clase interactiva - Registro confirmado"}
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-semibold text-white flex items-center gap-2">
              <Mail className="h-4 w-4 text-amber-400" />
              Mientras esperas, revisa estos pasos:
            </h3>
            <ol className="space-y-3 text-slate-300">
              <li className="flex gap-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500/20 text-amber-400 text-sm font-semibold flex-shrink-0">
                  1
                </span>
                <span>Revisa tu carpeta de spam o promociones si no ves el email</span>
              </li>
              <li className="flex gap-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500/20 text-amber-400 text-sm font-semibold flex-shrink-0">
                  2
                </span>
                <span>Agrega nuestro email a tus contactos para no perderte nada</span>
              </li>
              <li className="flex gap-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500/20 text-amber-400 text-sm font-semibold flex-shrink-0">
                  3
                </span>
                <span>
                  {isGuide 
                    ? "Descarga la guia y comienza a aplicar los pasos hoy mismo"
                    : "Agenda la fecha en tu calendario para no olvidarlo"
                  }
                </span>
              </li>
            </ol>
          </div>
        </div>

        {/* Social Proof */}
        <div className="mb-8 p-6 rounded-xl border border-slate-800 bg-slate-900/50">
          <p className="text-slate-300 italic mb-4">
            {`"Este material cambio mi forma de ver el dinero. Ahora tengo un plan claro y estoy construyendo mi futuro."`}
          </p>
          <p className="text-amber-400 font-semibold">- Roberto M., Estudiante de BBER</p>
        </div>

        {/* Back Link */}
        <Link
          href="/bber"
          className="inline-flex items-center gap-2 text-slate-400 hover:text-amber-400 transition-colors"
        >
          <ArrowRight className="h-4 w-4 rotate-180" />
          Volver a la pagina principal
        </Link>
      </div>
    </div>
  )
}

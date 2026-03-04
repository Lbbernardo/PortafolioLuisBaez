import type React from "react"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "BBER - Domina tus Finanzas Personales",
  description: "Aprende a construir riqueza real con educacion financiera practica. Guia gratuita y clase en vivo disponibles.",
}

export default function BBERLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}

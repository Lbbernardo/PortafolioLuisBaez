"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { useToast } from "@/hooks/use-toast"
import { Loader2, BookOpen, Video } from "lucide-react"

export function LeadForm() {
  const [isLoading, setIsLoading] = useState(false)
  const [selectedOffer, setSelectedOffer] = useState<"guia" | "clase">("guia")
  const router = useRouter()
  const { toast } = useToast()

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setIsLoading(true)

    const formData = new FormData(e.currentTarget)
    const data = {
      full_name: formData.get("full_name") as string,
      email: formData.get("email") as string,
      phone: formData.get("phone") as string,
      selected_offer: selectedOffer,
    }

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        throw new Error("Error al enviar el formulario")
      }

      router.push(`/bber/gracias?offer=${selectedOffer}`)
    } catch (error) {
      toast({
        title: "Error",
        description: "Hubo un problema al enviar tu informacion. Intenta de nuevo.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="full_name" className="text-foreground/90">
            Nombre completo
          </Label>
          <Input
            id="full_name"
            name="full_name"
            placeholder="Tu nombre"
            required
            className="h-12 bg-black/50 border-violet-500/30 text-white placeholder:text-gray-500 focus:border-yellow-400 focus:ring-yellow-400/20"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="email" className="text-foreground/90">
            Correo electronico
          </Label>
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="tu@email.com"
            required
            className="h-12 bg-black/50 border-violet-500/30 text-white placeholder:text-gray-500 focus:border-yellow-400 focus:ring-yellow-400/20"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone" className="text-foreground/90">
            Telefono / WhatsApp
          </Label>
          <Input
            id="phone"
            name="phone"
            type="tel"
            placeholder="+52 55 1234 5678"
            required
            className="h-12 bg-black/50 border-violet-500/30 text-white placeholder:text-gray-500 focus:border-yellow-400 focus:ring-yellow-400/20"
          />
        </div>
      </div>

      <div className="space-y-3">
        <Label className="text-foreground/90">Quiero recibir:</Label>
        <RadioGroup
          value={selectedOffer}
          onValueChange={(value) => setSelectedOffer(value as "guia" | "clase")}
          className="grid grid-cols-1 gap-3"
        >
          <Label
            htmlFor="guia"
            className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${
              selectedOffer === "guia"
                ? "border-amber-500 bg-amber-500/10"
                : "border-border/50 hover:border-amber-500/50"
            }`}
          >
            <RadioGroupItem value="guia" id="guia" className="border-amber-500 text-amber-500" />
            <BookOpen className="h-5 w-5 text-amber-500" />
            <div className="flex-1">
              <p className="font-medium">Guia Gratuita en PDF</p>
              <p className="text-sm text-muted-foreground">7 pasos para dominar tus finanzas</p>
            </div>
          </Label>

          <Label
            htmlFor="clase"
            className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${
              selectedOffer === "clase"
                ? "border-amber-500 bg-amber-500/10"
                : "border-border/50 hover:border-amber-500/50"
            }`}
          >
            <RadioGroupItem value="clase" id="clase" className="border-amber-500 text-amber-500" />
            <Video className="h-5 w-5 text-amber-500" />
            <div className="flex-1">
              <p className="font-medium">Clase en Vivo Gratis</p>
              <p className="text-sm text-muted-foreground">Masterclass de inversion para principiantes</p>
            </div>
          </Label>
        </RadioGroup>
      </div>

      <Button
        type="submit"
        disabled={isLoading}
        className="w-full h-14 text-lg font-semibold bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-black shadow-lg shadow-amber-500/25 transition-all hover:shadow-amber-500/40"
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Enviando...
          </>
        ) : (
          "Quiero mi regalo gratis"
        )}
      </Button>

      <p className="text-xs text-center text-muted-foreground">
        Al registrarte, aceptas recibir comunicaciones de BBER. 
        Puedes darte de baja en cualquier momento.
      </p>
    </form>
  )
}

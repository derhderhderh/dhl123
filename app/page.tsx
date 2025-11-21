"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Package, Plane, Trophy, LogIn } from "lucide-react"

const DISCORD_CLIENT_ID = process.env.NEXT_PUBLIC_DISCORD_CLIENT_ID || ""
const FRONTEND_URL = process.env.NEXT_PUBLIC_FRONTEND_URL || "https://yourdomain.com"

export default function HomePage() {
  const handleLogin = () => {
    const redirectUri = `${FRONTEND_URL}/callback`
    const discordAuthUrl = `https://discord.com/api/oauth2/authorize?client_id=${DISCORD_CLIENT_ID}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=identify%20guilds.members.read`
    window.location.href = discordAuthUrl
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-dhl-navy via-dhl-navy-dark to-black">
      <header className="border-b border-white/10">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 items-center gap-1">
              <div className="h-10 w-10 bg-dhl-red"></div>
              <div className="h-10 w-10 bg-dhl-yellow"></div>
            </div>
            <span className="text-xl font-bold text-white">DHL Flight Operations</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-20">
        <div className="flex flex-col items-center text-center">
          <div className="mb-8 flex gap-1">
            <div className="h-20 w-20 bg-dhl-red"></div>
            <div className="h-20 w-20 bg-dhl-yellow"></div>
          </div>

          <h1 className="mb-4 text-balance text-5xl font-bold tracking-tight text-white lg:text-6xl">
            DHL Flight Operations Training
          </h1>

          <p className="mb-8 max-w-2xl text-balance text-lg leading-relaxed text-white/80">
            Master the logistics of global package delivery through immersive flight simulations. Submit packages,
            manage flights, earn loyalty points, and climb the ranks in DHL operations.
          </p>

          <Button onClick={handleLogin} size="lg" className="gap-2 bg-dhl-red text-white hover:bg-dhl-red/90">
            <LogIn className="h-5 w-5" />
            Sign In with Discord
          </Button>

          <div className="mt-20 grid gap-6 md:grid-cols-3">
            <Card className="border-dhl-yellow/20 bg-white/5 p-6 backdrop-blur">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-dhl-yellow/10">
                <Package className="h-6 w-6 text-dhl-yellow" />
              </div>
              <h3 className="mb-2 text-lg font-semibold text-white">Package Management</h3>
              <p className="text-sm leading-relaxed text-white/60">
                Submit and track packages through the DHL mailbox system across multiple destinations
              </p>
            </Card>

            <Card className="border-dhl-yellow/20 bg-white/5 p-6 backdrop-blur">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-dhl-red/10">
                <Plane className="h-6 w-6 text-dhl-red" />
              </div>
              <h3 className="mb-2 text-lg font-semibold text-white">Flight Operations</h3>
              <p className="text-sm leading-relaxed text-white/60">
                Assign packages to flights, monitor status, and complete delivery missions
              </p>
            </Card>

            <Card className="border-dhl-yellow/20 bg-white/5 p-6 backdrop-blur">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-dhl-yellow/10">
                <Trophy className="h-6 w-6 text-dhl-yellow" />
              </div>
              <h3 className="mb-2 text-lg font-semibold text-white">Loyalty Rewards</h3>
              <p className="text-sm leading-relaxed text-white/60">
                Earn points for successful deliveries and unlock exclusive operator benefits
              </p>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}

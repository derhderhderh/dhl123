"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Package, Plane, Trophy, User, LogOut, Clock, MapPin } from "lucide-react"
import { useRouter } from "next/navigation"

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000"

interface UserData {
  discordId: string
  username: string
  loyaltyPoints: number
  packagesSubmitted: number
  packagesDelivered: number
}

interface PackageData {
  id: string
  destination: string
  status: "pending" | "in-transit" | "delivered"
  flightNumber?: string
  submittedAt: string
}

export default function DashboardPage() {
  const [userData, setUserData] = useState<UserData | null>(null)
  const [packages, setPackages] = useState<PackageData[]>([])
  const router = useRouter()

  useEffect(() => {
    const fetchData = async () => {
      const session = localStorage.getItem("session")
      const isAdmin = localStorage.getItem("isAdmin") === "true"

      if (!session) {
        router.push("/")
        return
      }

      if (isAdmin) {
        router.push("/admin")
        return
      }

      try {
        const response = await fetch(`${BACKEND_URL}/api/user`, {
          headers: {
            Authorization: `Bearer ${session}`,
          },
        })

        if (response.ok) {
          const data = await response.json()
          setUserData(data.user)
          setPackages(data.packages)
        } else {
          localStorage.removeItem("session")
          localStorage.removeItem("isAdmin")
          router.push("/")
        }
      } catch (error) {
        console.error("Error fetching data:", error)
        router.push("/")
      }
    }
    fetchData()
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem("session")
    localStorage.removeItem("isAdmin")
    router.push("/")
  }

  if (!userData) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-dhl-navy via-dhl-navy-dark to-black">
        <div className="text-white">Loading...</div>
      </div>
    )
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

          <Button onClick={handleLogout} variant="ghost" className="gap-2 text-white hover:bg-white/10">
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-8 flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-dhl-yellow/10">
            <User className="h-8 w-8 text-dhl-yellow" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">{userData.username}</h1>
            <p className="text-sm text-white/60">DHL Operator</p>
          </div>
        </div>

        <div className="mb-8 grid gap-6 md:grid-cols-3">
          <Card className="border-dhl-yellow/20 bg-white/5 p-6 backdrop-blur">
            <div className="mb-2 flex items-center justify-between">
              <Trophy className="h-8 w-8 text-dhl-yellow" />
              <Badge className="bg-dhl-yellow/10 text-dhl-yellow">Active</Badge>
            </div>
            <div className="text-3xl font-bold text-white">{userData.loyaltyPoints}</div>
            <div className="text-sm text-white/60">Loyalty Points</div>
          </Card>

          <Card className="border-dhl-yellow/20 bg-white/5 p-6 backdrop-blur">
            <div className="mb-2">
              <Package className="h-8 w-8 text-dhl-red" />
            </div>
            <div className="text-3xl font-bold text-white">{userData.packagesSubmitted}</div>
            <div className="text-sm text-white/60">Packages Submitted</div>
          </Card>

          <Card className="border-dhl-yellow/20 bg-white/5 p-6 backdrop-blur">
            <div className="mb-2">
              <Plane className="h-8 w-8 text-dhl-yellow" />
            </div>
            <div className="text-3xl font-bold text-white">{userData.packagesDelivered}</div>
            <div className="text-sm text-white/60">Packages Delivered</div>
          </Card>
        </div>

        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-white">Your Packages</h2>
        </div>

        <div className="grid gap-4">
          {packages.map((pkg) => (
            <Card key={pkg.id} className="border-dhl-yellow/20 bg-white/5 p-6 backdrop-blur">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="mb-2 flex items-center gap-2">
                    <Badge
                      className={
                        pkg.status === "delivered"
                          ? "bg-green-500/10 text-green-400"
                          : pkg.status === "in-transit"
                            ? "bg-dhl-yellow/10 text-dhl-yellow"
                            : "bg-white/10 text-white/60"
                      }
                    >
                      {pkg.status}
                    </Badge>
                    {pkg.flightNumber && (
                      <Badge className="bg-dhl-red/10 text-dhl-red">Flight {pkg.flightNumber}</Badge>
                    )}
                  </div>
                  <div className="mb-2 flex items-center gap-2 text-white">
                    <MapPin className="h-4 w-4" />
                    <span className="font-semibold">{pkg.destination}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-white/60">
                    <Clock className="h-4 w-4" />
                    <span>Submitted {new Date(pkg.submittedAt).toLocaleDateString()}</span>
                  </div>
                </div>
                <Package className="h-10 w-10 text-white/20" />
              </div>
            </Card>
          ))}

          {packages.length === 0 && (
            <Card className="border-dhl-yellow/20 bg-white/5 p-12 text-center backdrop-blur">
              <Package className="mx-auto mb-4 h-12 w-12 text-white/20" />
              <p className="text-white/60">No packages yet. Use Discord to submit your first package.</p>
            </Card>
          )}
        </div>
      </main>
    </div>
  )
}

"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Package, Plane, CheckCircle, LogOut } from "lucide-react"
import { useRouter } from "next/navigation"

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000"

interface Flight {
  id: string
  flightNumber: string
  destination: string
  status: "scheduled" | "in-flight" | "completed"
  packagesAssigned: number
  departureTime: string
}

export default function AdminPage() {
  const [flights, setFlights] = useState<Flight[]>([])
  const router = useRouter()

  useEffect(() => {
    const fetchFlights = async () => {
      const session = localStorage.getItem("session")
      const isAdmin = localStorage.getItem("isAdmin") === "true"

      if (!session || !isAdmin) {
        router.push("/")
        return
      }

      try {
        const response = await fetch(`${BACKEND_URL}/api/admin/flights`, {
          headers: {
            Authorization: `Bearer ${session}`,
          },
        })

        if (response.ok) {
          const data = await response.json()
          setFlights(data.flights)
        } else {
          localStorage.removeItem("session")
          localStorage.removeItem("isAdmin")
          router.push("/")
        }
      } catch (error) {
        console.error("Error fetching flights:", error)
        router.push("/")
      }
    }
    fetchFlights()
  }, [router])

  const handleCompleteFlight = async (flightId: string) => {
    const session = localStorage.getItem("session")

    try {
      await fetch(`${BACKEND_URL}/api/admin/flights/${flightId}/complete`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session}`,
        },
      })
      window.location.reload()
    } catch (error) {
      console.error("Error completing flight:", error)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem("session")
    localStorage.removeItem("isAdmin")
    router.push("/")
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
            <span className="text-xl font-bold text-white">DHL Admin Dashboard</span>
          </div>

          <Button onClick={handleLogout} variant="ghost" className="gap-2 text-white hover:bg-white/10">
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-8">
          <h1 className="mb-2 text-3xl font-bold text-white">Flight Management</h1>
          <p className="text-white/60">Monitor and control DHL flight operations</p>
        </div>

        <div className="mb-8 grid gap-6 md:grid-cols-3">
          <Card className="border-dhl-yellow/20 bg-white/5 p-6 backdrop-blur">
            <div className="mb-2">
              <Plane className="h-8 w-8 text-dhl-yellow" />
            </div>
            <div className="text-3xl font-bold text-white">
              {flights.filter((f) => f.status === "in-flight").length}
            </div>
            <div className="text-sm text-white/60">Active Flights</div>
          </Card>

          <Card className="border-dhl-yellow/20 bg-white/5 p-6 backdrop-blur">
            <div className="mb-2">
              <Package className="h-8 w-8 text-dhl-red" />
            </div>
            <div className="text-3xl font-bold text-white">
              {flights.reduce((acc, f) => acc + f.packagesAssigned, 0)}
            </div>
            <div className="text-sm text-white/60">Packages in Transit</div>
          </Card>

          <Card className="border-dhl-yellow/20 bg-white/5 p-6 backdrop-blur">
            <div className="mb-2">
              <CheckCircle className="h-8 w-8 text-green-400" />
            </div>
            <div className="text-3xl font-bold text-white">
              {flights.filter((f) => f.status === "completed").length}
            </div>
            <div className="text-sm text-white/60">Completed Today</div>
          </Card>
        </div>

        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-white">All Flights</h2>
        </div>

        <div className="grid gap-4">
          {flights.map((flight) => (
            <Card key={flight.id} className="border-dhl-yellow/20 bg-white/5 p-6 backdrop-blur">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="mb-2 flex items-center gap-2">
                    <Badge className="bg-dhl-red/10 text-dhl-red">{flight.flightNumber}</Badge>
                    <Badge
                      className={
                        flight.status === "completed"
                          ? "bg-green-500/10 text-green-400"
                          : flight.status === "in-flight"
                            ? "bg-dhl-yellow/10 text-dhl-yellow"
                            : "bg-white/10 text-white/60"
                      }
                    >
                      {flight.status}
                    </Badge>
                  </div>
                  <div className="mb-1 text-lg font-semibold text-white">{flight.destination}</div>
                  <div className="flex items-center gap-4 text-sm text-white/60">
                    <span>{flight.packagesAssigned} packages</span>
                    <span>Departs {new Date(flight.departureTime).toLocaleString()}</span>
                  </div>
                </div>

                {flight.status === "in-flight" && (
                  <Button
                    onClick={() => handleCompleteFlight(flight.id)}
                    className="gap-2 bg-green-500/10 text-green-400 hover:bg-green-500/20"
                  >
                    <CheckCircle className="h-4 w-4" />
                    Complete Flight
                  </Button>
                )}

                {flight.status === "completed" && <CheckCircle className="h-8 w-8 text-green-400" />}
              </div>
            </Card>
          ))}
        </div>
      </main>
    </div>
  )
}

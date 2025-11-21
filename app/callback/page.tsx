"use client"

import { useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000"

export default function CallbackPage() {
  const router = useRouter()
  const searchParams = useSearchParams()

  useEffect(() => {
    const code = searchParams.get("code")

    if (!code) {
      router.push("/")
      return
    }

    const authenticate = async () => {
      try {
        const response = await fetch(`${BACKEND_URL}/api/auth/callback?code=${code}`, {
          method: "GET",
          credentials: "include",
        })

        if (response.ok) {
          const data = await response.json()
          localStorage.setItem("session", data.sessionToken)
          localStorage.setItem("isAdmin", data.isAdmin)

          if (data.isAdmin) {
            router.push("/admin")
          } else {
            router.push("/dashboard")
          }
        } else {
          router.push("/")
        }
      } catch (error) {
        console.error("Auth error:", error)
        router.push("/")
      }
    }

    authenticate()
  }, [searchParams, router])

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-dhl-navy via-dhl-navy-dark to-black">
      <div className="text-center">
        <div className="mb-4 flex justify-center gap-1">
          <div className="h-16 w-16 animate-pulse bg-dhl-red"></div>
          <div className="h-16 w-16 animate-pulse bg-dhl-yellow"></div>
        </div>
        <p className="text-white">Authenticating with Discord...</p>
      </div>
    </div>
  )
}

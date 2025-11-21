import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const discordAuthUrl = `https://discord.com/api/oauth2/authorize?client_id=${process.env.DISCORD_CLIENT_ID}&redirect_uri=${encodeURIComponent(process.env.OAUTH_REDIRECT_URI || "")}&response_type=code&scope=identify%20guilds.members.read`

  return NextResponse.redirect(discordAuthUrl)
}

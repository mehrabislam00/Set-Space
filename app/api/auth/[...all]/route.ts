import { auth, connectMongo } from "@/lib/auth"
import { toNextJsHandler } from "better-auth/next-js"

export const runtime = "nodejs"

const handlers = toNextJsHandler(auth)

async function handleAuthRequest(request: Request) {
  await connectMongo()
  return handlers.GET(request)
}

export const GET = handleAuthRequest
export const POST = handleAuthRequest
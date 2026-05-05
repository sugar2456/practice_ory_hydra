import NextAuth from "next-auth"
import { env } from "@/env"

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    {
      id: "hydra",
      name: "Ory Hydra",
      type: "oauth",
      issuer: "http://localhost:4444",
      authorization: {
        url: "http://localhost:4444/oauth2/auth",
        params: { scope: "openid offline" },
      },
      token: {
        url: `${env.HYDRA_INTERNAL_URL}/oauth2/token`,
        // id_token を除去してNextAuthのissuer検証をスキップ。
        // 代わりにuserinfoエンドポイントでユーザー情報を取得する。
        conform: async (response: Response) => {
          const tokens = await response.json()
          delete tokens.id_token
          return Response.json(tokens, { status: response.status })
        },
      },
      userinfo: `${env.HYDRA_INTERNAL_URL}/userinfo`,
      clientId: env.HYDRA_CLIENT_ID,
      clientSecret: env.HYDRA_CLIENT_SECRET,
      checks: ["pkce", "state"],
      profile(profile) {
        return { id: profile.sub, name: profile.sub }
      },
    },
  ],
  secret: env.AUTH_SECRET,
})

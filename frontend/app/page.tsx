import { auth } from "@/auth"
import { SignInButton } from "./SignInButton"

export default async function Home() {
  const session = await auth()
  return (
    <main>
      <h1>Frontend</h1>
      {session ? (
        <p>ログイン中: {session.user?.name}</p>
      ) : (
        <SignInButton />
      )}
    </main>
  )
}

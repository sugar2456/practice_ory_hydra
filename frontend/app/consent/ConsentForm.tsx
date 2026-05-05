"use client"
import { useSearchParams } from "next/navigation"

export function ConsentForm() {
  const challenge = useSearchParams().get("consent_challenge") ?? ""

  async function handleAccept() {
    const res = await fetch("/api/consent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ challenge, scopes: ["openid", "offline"] }),
    })
    if (!res.ok) return
    const data = await res.json()
    window.location.href = data.redirect_to
  }

  return (
    <div>
      <h1>アクセス許可</h1>
      <p>このアプリケーションへのアクセスを許可しますか？</p>
      <button onClick={handleAccept}>許可する</button>
    </div>
  )
}

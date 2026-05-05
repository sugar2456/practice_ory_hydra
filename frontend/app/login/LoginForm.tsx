"use client"
import { useState } from "react"
import { useSearchParams } from "next/navigation"

export function LoginForm() {
  const challenge = useSearchParams().get("login_challenge") ?? ""
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ challenge, username, password }),
    })
    if (!res.ok) {
      setError("ログインに失敗しました")
      return
    }
    const data = await res.json()
    window.location.href = data.redirect_to
  }

  return (
    <form onSubmit={handleSubmit}>
      <h1>ログイン</h1>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <div>
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="ユーザー名"
        />
      </div>
      <div>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="パスワード"
        />
      </div>
      <button type="submit">ログイン</button>
    </form>
  )
}

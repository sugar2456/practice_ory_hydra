import { Suspense } from "react"
import { ConsentForm } from "./ConsentForm"

export default function ConsentPage() {
  return (
    <Suspense>
      <ConsentForm />
    </Suspense>
  )
}

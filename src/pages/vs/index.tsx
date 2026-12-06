import { useState } from 'react'
import { useRouter } from 'next/router'
import Layout from '@/components/Layout'
import { cleanLogin, isValidLogin } from '@/lib/site'

export default function VsLanding() {
  const router = useRouter()
  const [a, setA] = useState('')
  const [b, setB] = useState('')
  const [err, setErr] = useState('')

  const go = (e: React.FormEvent) => {
    e.preventDefault()
    const x = cleanLogin(a)
    const y = cleanLogin(b)
    if (!isValidLogin(x) || !isValidLogin(y)) return setErr('Enter two valid GitHub usernames.')
    router.push(`/vs/${x}/${y}`)
  }

  return (
    <Layout title="Head to head" description="Pit any two GitHub developers against each other, stat by stat.">
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <p className="eyebrow">Head to head</p>
        <h1 className="display mt-2 text-5xl sm:text-6xl">Settle it <span className="text-f1-red">on track</span></h1>
        <form onSubmit={go} className="mt-8 space-y-3 text-left" noValidate>
          <input className="input" placeholder="Driver one" value={a} onChange={(e) => setA(e.target.value)} aria-label="First username" autoCapitalize="none" spellCheck={false} />
          <input className="input" placeholder="Driver two" value={b} onChange={(e) => setB(e.target.value)} aria-label="Second username" autoCapitalize="none" spellCheck={false} />
          {err && <p className="text-sm text-red-400" role="alert">{err}</p>}
          <button className="btn-primary w-full sm:w-auto" type="submit">Lights out</button>
        </form>
      </div>
    </Layout>
  )
}

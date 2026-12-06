import { useRouter } from 'next/router'
import { useEffect, useRef, useState } from 'react'
import { cleanLogin, isValidLogin } from '@/lib/site'

interface Props {
  /** Where to go with the typed username. */
  target: (login: string) => string
  placeholder?: string
  cta: string
  autoFocus?: boolean
  size?: 'lg' | 'md'
}

export default function UsernameForm({ target, placeholder = 'GitHub username', cta, autoFocus, size = 'md' }: Props) {
  const router = useRouter()
  const [value, setValue] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const field = useRef<HTMLInputElement>(null)

  // Only grab focus where there's a physical keyboard: on phones it would pop the keyboard over the page.
  useEffect(() => {
    if (autoFocus && window.matchMedia('(pointer: fine)').matches) field.current?.focus()
  }, [autoFocus])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const login = cleanLogin(value)
    if (!isValidLogin(login)) {
      setError('Enter a GitHub username like “octocat” or paste a profile link.')
      return
    }
    setError('')
    setBusy(true)
    router.push(target(login)).finally(() => setBusy(false))
  }

  return (
    <form onSubmit={submit} className="w-full" noValidate>
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">GitHub username</span>
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-display text-lg font-bold text-white/40">@</span>
          <input
            className={`input pl-9 ${size === 'lg' ? 'py-4 text-lg' : ''}`}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={placeholder}
            ref={field}
            autoCapitalize="none"
            autoCorrect="off"
            inputMode="text"
            enterKeyHint="go"
            spellCheck={false}
            aria-invalid={!!error}
          />
        </label>
        <button type="submit" disabled={busy} className={`btn-primary ${size === 'lg' ? 'text-lg' : ''} disabled:opacity-60`}>
          {busy ? 'Loading…' : cta}
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-400">
          {error}
        </p>
      )}
    </form>
  )
}

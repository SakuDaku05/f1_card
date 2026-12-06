import { useState } from 'react'
import { embedMarkdown } from '@/lib/site'

/** Copy-to-clipboard button with brief confirmation. */
export function CopyButton({ text, label, className = 'btn-ghost' }: { text: string; label: string; className?: string }) {
  const [done, setDone] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      // Fallback for insecure contexts
      const ta = document.createElement('textarea')
      ta.value = text
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      ta.remove()
    }
    setDone(true)
    setTimeout(() => setDone(false), 1800)
  }
  return (
    <button type="button" onClick={copy} className={className}>
      {done ? '✓ Copied' : label}
    </button>
  )
}

export function xShareUrl(text: string, url: string): string {
  return `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`
}

/** Snippets for dropping the banner into a GitHub profile README. */
export function EmbedSnippet({ origin, login }: { origin: string; login: string }) {
  const md = embedMarkdown(origin, login)
  return (
    <div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/api/banner/${login}.png`}
        alt={`${login}'s card banner`}
        width={1200}
        height={630}
        loading="lazy"
        className="w-full rounded-xl border border-white/10"
      />
      <div className="mt-3 flex items-stretch gap-2">
        <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap rounded-lg border border-white/10 bg-black/50 px-3 py-2.5 text-xs text-white/70">{md}</code>
        <CopyButton text={md} label="Copy" className="btn-ghost shrink-0 !px-4 !py-2" />
      </div>
      <p className="mt-2 text-xs text-white/45">
        Paste into your profile README (<code className="text-white/60">{login}/{login}</code>). The image refreshes itself every hour.
      </p>
    </div>
  )
}

import Link from 'next/link'

export default function Custom404() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 to-slate-900 text-white flex items-center justify-center p-4">
      <div className="text-center">
        <h1 className="text-6xl font-bold mb-4">🏁 404</h1>
        <h2 className="text-3xl font-bold mb-6">Pit Lane Issue</h2>
        <p className="text-xl text-gray-400 mb-8">
          Looks like you took a wrong turn! This page doesn't exist.
        </p>
        <Link
          href="/"
          className="inline-block px-8 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold transition-colors"
        >
          Return to Paddock
        </Link>
      </div>
    </div>
  )
}

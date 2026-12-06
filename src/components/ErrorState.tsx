import Flag from './f1/Flag'
import UsernameForm from './UsernameForm'

export default function ErrorState({ status, message }: { status: number; message: string }) {
  const title = status === 404 || status === 400 ? 'Driver not on the grid' : status === 429 ? 'Red flag: rate limited' : status === 501 ? 'Feature not enabled' : 'Red flag'
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <div className="mb-3 flex justify-center"><Flag kind={status === 429 ? 'yellow' : 'red'} size={56} /></div>
      <p className="eyebrow">{status}</p>
      <h1 className="display mt-2 text-5xl">{title}</h1>
      <p className="mt-4 text-white/65">{message}</p>
      <div className="mx-auto mt-8 max-w-md">
        <UsernameForm target={(l) => `/driver/${l}`} cta="Try another" autoFocus />
      </div>
    </div>
  )
}

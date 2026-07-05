export default function LoadingSkeleton() {
  return (
    <div className="bg-slate-800 rounded-lg p-8 shadow-xl animate-pulse">
      <div className="flex flex-col items-center">
        {/* Number placeholder */}
        <div className="w-32 h-32 bg-slate-700 rounded-lg mb-4"></div>

        {/* Name placeholder */}
        <div className="w-64 h-12 bg-slate-700 rounded mb-4"></div>

        {/* Username placeholder */}
        <div className="w-48 h-6 bg-slate-700 rounded mb-8"></div>

        {/* Team placeholder */}
        <div className="w-40 h-8 bg-slate-700 rounded mb-8"></div>

        {/* Stats placeholders */}
        <div className="w-full space-y-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="space-y-2">
              <div className="flex justify-between mb-2">
                <div className="w-20 h-4 bg-slate-700 rounded"></div>
                <div className="w-8 h-4 bg-slate-700 rounded"></div>
              </div>
              <div className="w-full h-5 bg-slate-700 rounded"></div>
            </div>
          ))}
        </div>

        {/* Footer placeholder */}
        <div className="w-48 h-4 bg-slate-700 rounded mt-8"></div>
      </div>
    </div>
  )
}

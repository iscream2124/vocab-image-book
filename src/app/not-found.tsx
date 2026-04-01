export const dynamic = 'force-dynamic'

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4">
      <div className="text-6xl">🔍</div>
      <h1 className="text-2xl font-bold text-gray-800">Page not found</h1>
      <a href="/" className="text-indigo-600 hover:underline">Go home</a>
    </div>
  )
}

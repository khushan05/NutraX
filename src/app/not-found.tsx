import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#F8F7FF] flex flex-col items-center justify-center p-5 text-center font-sans">
      <h2 className="text-3xl font-bold text-[#0F1117] mb-2">404</h2>
      <p className="text-[#6B7280] mb-8">Oops! The page you&apos;re looking for doesn&apos;t exist.</p>
      <Link 
        href="/home"
        className="px-8 py-3 bg-[#7B61FF] text-white rounded-2xl font-bold shadow-lg shadow-purple-200"
      >
        Go Home
      </Link>
    </div>
  )
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">Clarone</h1>
          <p className="text-sm text-gray-500 mt-1">Tenant verification you can trust</p>
        </div>
        {children}
      </div>
    </main>
  )
}

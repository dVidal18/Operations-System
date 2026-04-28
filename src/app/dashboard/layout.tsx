export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&display=swap');
        body { background: #f8fafc; margin: 0; }
        * { font-family: 'Geist', system-ui, -apple-system, sans-serif; }
      `}</style>
      <main style={{ width: '100%' }}>
        {children}
      </main>
    </div>
  )
}

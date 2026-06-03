export default function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer className="bg-white border-t border-slate-200 py-4 px-6">
      <p className="text-sm text-slate-400 text-center">&copy; {year} StockHub. All rights reserved.</p>
    </footer>
  )
}

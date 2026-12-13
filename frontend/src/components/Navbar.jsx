import { useEffect, useState } from 'react'
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  ShieldCheck,
  BarChart3,
  Database,
  History,
  Info,
  Sun,
  Moon,
  Menu,
  X,
} from 'lucide-react'

const links = [
  { to: '/', label: 'Overview', icon: LayoutDashboard },
  { to: '/predict', label: 'Check Loan', icon: ShieldCheck },
  { to: '/compare', label: 'Compare Models', icon: BarChart3 },
  { to: '/statistics', label: 'Dataset', icon: Database },
  { to: '/history', label: 'History', icon: History },
  { to: '/about', label: 'About', icon: Info },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [dark, setDark] = useState(() => {
    if (typeof window === 'undefined') return false
    const saved = localStorage.getItem('loanguard-theme')
    if (saved) return saved === 'dark'
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  })

  useEffect(() => {
    const root = document.documentElement
    if (dark) {
      root.classList.add('dark')
      localStorage.setItem('loanguard-theme', 'dark')
    } else {
      root.classList.remove('dark')
      localStorage.setItem('loanguard-theme', 'light')
    }
  }, [dark])

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-surface/90 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Brand wordmark */}
          <NavLink
            to="/"
            className="flex items-center gap-2.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-lg px-1 py-0.5"
          >
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-accent text-white dark:text-[#081512]">
              <ShieldCheck size={18} strokeWidth={2.2} />
            </span>
            <span className="font-display text-xl font-semibold tracking-tight text-ink">
              LoanGuard
            </span>
          </NavLink>

          {/* Desktop single-line navigation */}
          <nav aria-label="Primary" className="hidden md:flex items-center gap-1">
            {links.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ` +
                  (isActive
                    ? 'bg-accent-soft text-accent-ink font-semibold'
                    : 'text-ink-muted hover:text-ink hover:bg-subtle')
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          {/* Right actions: theme toggle + mobile menu button */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={dark ? 'Light mode' : 'Dark mode'}
              className="p-2 rounded-lg border border-line bg-surface text-ink-muted hover:text-ink hover:bg-subtle transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {dark ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            <button
              type="button"
              className="md:hidden p-2 rounded-lg border border-line bg-surface text-ink-muted hover:text-ink hover:bg-subtle transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={open}
            >
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile drawer */}
      {open && (
        <nav
          aria-label="Mobile"
          className="md:hidden border-t border-line bg-surface px-4 py-3 space-y-1"
        >
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors duration-150 ` +
                (isActive
                  ? 'bg-accent-soft text-accent-ink font-semibold'
                  : 'text-ink-muted hover:text-ink hover:bg-subtle')
              }
            >
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  )
}

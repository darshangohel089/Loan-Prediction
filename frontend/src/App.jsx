import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Navbar from './components/Navbar'
import Dashboard from './pages/Dashboard'
import Predict from './pages/Predict'
import ModelComparison from './pages/ModelComparison'
import Statistics from './pages/Statistics'
import History from './pages/History'
import About from './pages/About'

export default function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        containerStyle={{ top: 72 }}
        toastOptions={{
          duration: 4000,
          className: '!bg-surface !text-ink !border !border-line !shadow-md !rounded-xl !text-sm',
        }}
      />
      <div className="min-h-screen flex flex-col bg-canvas text-ink overflow-x-hidden">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/predict" element={<Predict />} />
            <Route path="/compare" element={<ModelComparison />} />
            <Route path="/statistics" element={<Statistics />} />
            <Route path="/history" element={<History />} />
            <Route path="/about" element={<About />} />
          </Routes>
        </main>
        <footer className="border-t border-line bg-surface/60 text-ink-muted text-sm py-5">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
            <p>LoanGuard · Loan Default Risk Assessment</p>
            <p className="text-[13px]">
              Estimates are for informational guidance only and are not a final lending decision.
            </p>
          </div>
        </footer>
      </div>
    </BrowserRouter>
  )
}

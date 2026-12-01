import { Outlet, useLocation } from 'react-router-dom'
import { cn } from '../../lib/utils'
import { Header } from './Header'
import { Footer } from './Footer'
import { ScrollToTop } from './ScrollToTop'

export function Layout() {
  const { pathname } = useLocation()
  const immersive = pathname === '/studio' || pathname === '/character-lab'

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <ScrollToTop />
      <Header />
      <main id="main-content" className={cn('flex-1', immersive && 'flex flex-col')}>
        <Outlet />
      </main>
      {immersive ? null : <Footer />}
    </div>
  )
}

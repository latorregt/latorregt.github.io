'use client'
import { useState, useCallback, useRef } from 'react'
import { tiposByCategoria } from '@/data/filters'
import { submenu, type FilterState } from '@/lib/boutique/catalog'
import { Logo } from './logo'
import { SearchOverlay } from './search-overlay'
import { MobileMenu } from './mobile-menu'
import { useCart } from '@/store/cart'
import { track } from '@/lib/boutique/analytics'
import { Search, ShoppingBag, User, Menu, ChevronDown, ChevronRight } from 'lucide-react'

interface HeaderProps { onNavigate: (filter: Record<string, string[]>) => void; onSearch: (q: string) => void; onOpenCart: () => void; onHome: () => void }

export function Header({ onNavigate, onSearch, onOpenCart, onHome }: HeaderProps) {
  const [hovered, setHovered] = useState<string | null>(null)
  const [hoveredTipo, setHoveredTipo] = useState<string | null>(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const cartCount = useCart(s => s.count())
  const closeSearch = useCallback(() => setSearchOpen(false), [])
  const closeMobile = useCallback(() => setMobileOpen(false), [])
  // Retardo al cerrar: el menú no desaparece si el cursor sale un momento al moverse despacio o en diagonal
  const navTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const tipoTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const enterItem = (label: string) => { if (navTimer.current) clearTimeout(navTimer.current); if (hovered !== label) { setHovered(label); setHoveredTipo(null) } }
  const leaveNav = () => { if (navTimer.current) clearTimeout(navTimer.current); navTimer.current = setTimeout(() => { setHovered(null); setHoveredTipo(null) }, 350) }
  const enterTipo = (key: string) => { if (tipoTimer.current) clearTimeout(tipoTimer.current); tipoTimer.current = setTimeout(() => setHoveredTipo(key), hoveredTipo ? 120 : 0) }
  const leaveTipo = () => { if (tipoTimer.current) clearTimeout(tipoTimer.current); tipoTimer.current = setTimeout(() => setHoveredTipo(null), 350) }
  const keepTipo = () => { if (tipoTimer.current) clearTimeout(tipoTimer.current) }

  const navItems = [
    { label: 'HOMBRE', cat: 'Hombre', nav: false },
    { label: 'MUJER', cat: 'Mujer', nav: false },
    { label: 'NIÑOS', cat: null, nav: false, children: [{ label: 'JUVENIL (10-18 años)', cat: 'Juvenil' }, { label: 'INFANTIL (2-8 años)', cat: 'Infantil' }] },
    { label: 'SALE', cat: '__SALE__', nav: true },
  ]
  const handleNavClick = (cat: string | null, tipo?: string, subtipos?: string[]) => {
    if (cat === '__SALE__') { onNavigate({ sale: ['true'] as unknown as string[] }); track('nav_sale_click') }
    else if (cat) { const f: Record<string, string[]> = { categorias: [cat] }; if (tipo) f.tipos = [tipo]; if (subtipos) f.subtipos = subtipos; onNavigate(f); track('nav_category_click', { cat, tipo, subtipo: subtipos?.join(',') }) }
    if (navTimer.current) clearTimeout(navTimer.current); if (tipoTimer.current) clearTimeout(tipoTimer.current); setHovered(null); setHoveredTipo(null); setMobileOpen(false)
  }
  const renderTipo = (cat: string, tipo: string, compact?: boolean) => {
    const subs = submenu(cat, tipo)
    const key = `${cat}:${tipo}`
    return (
      <div key={key} className="relative" onMouseEnter={() => (subs.length ? enterTipo(key) : enterTipo(''))} onMouseLeave={leaveTipo}>
        <button onClick={() => handleNavClick(cat, tipo)} className={`flex w-full items-center justify-between text-sm text-midnight hover:bg-cream-deep hover:text-gold transition-colors whitespace-nowrap ${compact ? 'px-2 py-1.5' : 'px-4 py-2'} ${hoveredTipo === key ? 'bg-cream-deep text-gold' : ''}`}>
          {tipo}{subs.length > 0 && <ChevronRight className="w-3 h-3 ml-2" />}
        </button>
        {subs.length > 0 && hoveredTipo === key && (
          <div className="absolute top-0 left-full pl-2 -mt-2 z-50" onMouseEnter={keepTipo}>
            <div className="dropdown-animate bg-white shadow-xl border border-midnight/10 rounded-lg py-2 min-w-[180px]">
              {subs.map(sub => (<button key={sub.label} onClick={() => handleNavClick(cat, tipo, sub.subtipos)} className="block w-full text-left px-4 py-1.5 text-sm text-midnight hover:bg-cream-deep hover:text-gold transition-colors whitespace-nowrap">{sub.label}</button>))}
            </div>
          </div>
        )}
      </div>
    )
  }
  const openSearch = () => { setSearchOpen(true); setMobileOpen(false); setHovered(null); track('search_open') }

  return (
    <header className="sticky top-0 z-40 bg-cream/95 backdrop-blur-sm border-b border-midnight/10">
      <div className="max-w-[1600px] mx-auto px-4 md:px-6">
        <div className="flex items-center justify-between h-16 md:h-20">
          <Logo onClick={onHome} />
          <nav className="hidden md:flex items-center gap-1" aria-label="Categorias" onMouseLeave={leaveNav}>
            {navItems.map(item => (
              <div key={item.label} className="relative" onMouseEnter={() => enterItem(item.label)}>
                <button className="nav-link px-4 py-2 text-xs tracking-[0.18em] uppercase font-medium text-midnight flex items-center gap-1" onClick={() => { if (item.nav && item.cat) handleNavClick(item.cat) }}>
                  {item.label}{(item.children || (item.cat && tiposByCategoria[item.cat])) && <ChevronDown className="w-3 h-3" />}
                </button>
                {hovered === item.label && (
                  <div className="absolute top-full left-1/2 -translate-x-1/2 pt-2 z-50">
                    <div className={`dropdown-animate bg-white shadow-xl border border-midnight/10 rounded-lg py-2 ${item.label === 'NIÑOS' ? 'min-w-[400px]' : 'min-w-[220px]'}`}>
                      {item.children ? (
                        <div className="flex gap-4 px-2">
                          {item.children.map(child => (
                            <div key={child.cat} className="flex-1">
                              <p className="px-2 py-1 text-[10px] uppercase tracking-wider text-gold font-medium border-b border-midnight/5 mb-1 whitespace-nowrap">{child.label}</p>
                              {(tiposByCategoria[child.cat] || []).map(tipo => renderTipo(child.cat, tipo, true))}
                            </div>
                          ))}
                        </div>
                      ) : item.cat === '__SALE__' ? (
                        <button onClick={() => handleNavClick('__SALE__')} className="block w-full text-left px-4 py-2 text-sm text-midnight hover:bg-cream-deep hover:text-gold transition-colors">SALE</button>
                      ) : item.cat ? (
                        (tiposByCategoria[item.cat] || []).map(tipo => renderTipo(item.cat!, tipo))
                      ) : null}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </nav>
          <div className="flex items-center gap-2 md:gap-4">
            <button className="text-midnight p-2 hover:text-gold transition-colors" aria-label="Cuenta" tabIndex={-1}><User className="w-5 h-5" /></button>
            <button onClick={openSearch} className="text-midnight p-2 hover:text-gold transition-colors" aria-label="Buscar" aria-expanded={searchOpen}><Search className="w-5 h-5" /></button>
            <button onClick={() => { track('cart_open'); onOpenCart() }} className="text-midnight p-2 hover:text-gold transition-colors relative" aria-label={`Carrito (${cartCount} productos)`}>
              <ShoppingBag className="w-5 h-5" />{cartCount > 0 && <span className="absolute -top-0.5 -right-0.5 bg-gold text-midnight text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">{cartCount}</span>}
            </button>
            <button onClick={() => setMobileOpen(true)} className="md:hidden text-midnight p-2" aria-label="Menu" aria-expanded={mobileOpen}><Menu className="w-5 h-5" /></button>
          </div>
        </div>
      </div>
      <MobileMenu open={mobileOpen} onClose={closeMobile} onPick={(cat, tipo, subtipos) => handleNavClick(cat, tipo, subtipos)} onSale={() => handleNavClick('__SALE__')} onSearch={openSearch} onHome={onHome} />
      <SearchOverlay open={searchOpen} onClose={closeSearch} onSearch={onSearch} onNavigate={(f: Partial<FilterState>) => onNavigate(f as Record<string, string[]>)} />
    </header>
  )
}

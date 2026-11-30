'use client'

import { useState } from 'react'
import Link from 'next/link'

export default function Header() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <header className="py-5 border-b border-gray-800 sticky top-0 bg-brand-dark/95 backdrop-blur z-40 transition-shadow duration-300 hover:shadow-lg">
      <div className="container mx-auto px-4 flex justify-between items-center">
        <Link href="/" className="text-xl font-bold text-white tracking-wide relative group">
          ЭЛЕКТРО<span className="text-brand-accent">МОНТАЖ</span>
          <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-brand-accent transition-all duration-300 group-hover:w-full"></span>
        </Link>
        
        {/* Десктопное меню */}
        <nav className="hidden md:flex items-center space-x-6 text-sm font-medium">
          <Link href="/#services" className="hover:text-white transition-colors">Услуги</Link>
          <Link href="/portfolio" className="hover:text-white transition-colors">Портфолио</Link>
          <Link href="/o-mne" className="hover:text-white transition-colors">Обо мне</Link>
          <Link href="/kontakty" className="hover:text-white transition-colors">Контакты</Link>
        </nav>

        <div className="flex items-center space-x-4">
          <a href="tel:+79141234567" className="hidden md:block text-white font-semibold hover:text-brand-accent transition-colors">
            +7 (914) 123-45-67
          </a>
          <Link href="/#lead-form" className="bg-brand-accent text-white px-4 py-2 rounded text-sm font-bold hover:bg-brand-accent-hover hover:-translate-y-0.5 active:translate-y-0 transition-all shadow-lg shadow-brand-accent/30 hidden sm:block">
            Заказать звонок
          </Link>
          
          {/* Кнопка бургера */}
          <button onClick={() => setIsOpen(!isOpen)} className="md:hidden text-gray-300 hover:text-white focus:outline-none">
            {isOpen ? (
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
            ) : (
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>
            )}
          </button>
        </div>
      </div>

      {/* Мобильное меню */}
      <div className={`md:hidden absolute w-full left-0 top-full bg-brand-card border-b border-gray-800 shadow-2xl transition-all duration-300 overflow-hidden ${isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
        <div className="px-4 py-6 space-y-4 text-base font-medium">
          <Link href="/#services" onClick={() => setIsOpen(false)} className="block text-white hover:text-brand-accent">Услуги</Link>
          <Link href="/portfolio" onClick={() => setIsOpen(false)} className="block text-white hover:text-brand-accent">Портфолио</Link>
          <Link href="/o-mne" onClick={() => setIsOpen(false)} className="block text-white hover:text-brand-accent">Обо мне</Link>
          <Link href="/kontakty" onClick={() => setIsOpen(false)} className="block text-white hover:text-brand-accent">Контакты</Link>
          <a href="tel:+79141234567" className="block text-brand-accent font-bold pt-4 border-t border-gray-800">+7 (914) 123-45-67</a>
        </div>
      </div>
    </header>
  )
}
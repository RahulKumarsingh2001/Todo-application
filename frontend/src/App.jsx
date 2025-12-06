import React, { useEffect, useState } from 'react'
import TodoApp from './components/TodoApp'

export default function App(){
  const [theme, setTheme] = useState('light')

  useEffect(()=>{
    // load saved preference or system preference
    const saved = localStorage.getItem('theme')
    if (saved === 'dark' || saved === 'light') {
      setTheme(saved)
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setTheme('dark')
    }
  }, [])

  useEffect(()=>{
    if (theme === 'dark') document.documentElement.classList.add('dark')
    else document.documentElement.classList.remove('dark')
    localStorage.setItem('theme', theme)
  }, [theme])

  const toggle = () => setTheme(t => t === 'dark' ? 'light' : 'dark')

  return (
    <div className={`min-h-screen relative flex items-center justify-center p-6 transition-colors duration-150 ${theme === 'dark' ? 'bg-gradient-to-b from-slate-900 to-slate-800' : 'bg-gradient-to-b from-slate-100 to-white'}`}>
      <div className="absolute top-10 right-10 md:top-6 md:right-6 z-20">
        <span className="theme-toggle">
          <button onClick={toggle} aria-label="Toggle theme" className="theme-toggle-inner px-3 py-2 rounded-md border bg-white dark:bg-slate-700 border-slate-200 dark:border-slate-600 shadow-sm hover:scale-95 transition">
            <span className="text-sm">{theme === 'dark' ? '🌙 Dark' : '☀️ Light'}</span>
          </button>
        </span>
      </div>

      <TodoApp />
    </div>
  )
}

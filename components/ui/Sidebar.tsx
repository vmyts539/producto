'use client'

import React, { useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  Clock, 
  Calendar, 
  BookOpen, 
  Settings, 
  BarChart3,
  Home,
  Menu,
  X,
  Target,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'
import styles from './Sidebar.module.css'

export function Sidebar() {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = React.useState(false)
  const [isCollapsed, setIsCollapsed] = React.useState(false)

  // Load collapsed state from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('sidebarCollapsed')
    if (saved) {
      setIsCollapsed(JSON.parse(saved))
    }
  }, [])

  // Save collapsed state to localStorage
  const handleToggleCollapse = () => {
    const newState = !isCollapsed
    setIsCollapsed(newState)
    localStorage.setItem('sidebarCollapsed', JSON.stringify(newState))
  }

  const navItems = [
    { href: '/', label: 'Dashboard', icon: Home },
    { href: '/timer', label: 'Timer', icon: Clock },
    { href: '/calendar', label: 'Calendar', icon: Calendar },
    { href: '/journal', label: 'Journal', icon: BookOpen },
    { href: '/statistics', label: 'Statistics', icon: BarChart3 },
    { href: '/settings', label: 'Settings', icon: Settings },
  ]

  return (
    <>
      <button 
        className={styles.mobileMenuToggle}
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      <aside className={`${styles.sidebar} ${isOpen ? styles.sidebarOpen : ''} ${isCollapsed ? styles.sidebarCollapsed : ''}`}>
        <div className={styles.sidebarHeader}>
          <div className={styles.logo}>
            <span className={styles.logoIcon}>
              <Target size={32} />
            </span>
            {!isCollapsed && <span className={styles.logoText}>Productor</span>}
          </div>
          <button 
            className={styles.collapseToggle}
            onClick={handleToggleCollapse}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
          </button>
        </div>

        <nav className={styles.nav}>
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href
            
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`${styles.navItem} ${isActive ? styles.navItemActive : ''}`}
                onClick={() => setIsOpen(false)}
                title={isCollapsed ? item.label : ''}
              >
                <Icon size={20} className={styles.navIcon} />
                {!isCollapsed && <span className={styles.navLabel}>{item.label}</span>}
              </Link>
            )
          })}
        </nav>

        <div className={styles.sidebarFooter}>
          <div className={styles.userInfo}>
            <div className={styles.userAvatar}>U</div>
            {!isCollapsed && (
              <div className={styles.userDetails}>
                <span className={styles.userName}>User</span>
                <span className={styles.userStatus}>Ready to focus</span>
              </div>
            )}
          </div>
        </div>
      </aside>

      {isOpen && (
        <div 
          className={styles.overlay}
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  )
}
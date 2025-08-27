'use client'

import React from 'react'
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
  Target
} from 'lucide-react'
import styles from './Sidebar.module.css'

export function Sidebar() {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = React.useState(false)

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

      <aside className={`${styles.sidebar} ${isOpen ? styles.sidebarOpen : ''}`}>
        <div className={styles.sidebarHeader}>
          <div className={styles.logo}>
            <span className={styles.logoIcon}>
              <Target size={32} />
            </span>
            <span className={styles.logoText}>Productor</span>
          </div>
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
              >
                <Icon size={20} className={styles.navIcon} />
                <span className={styles.navLabel}>{item.label}</span>
              </Link>
            )
          })}
        </nav>

        <div className={styles.sidebarFooter}>
          <div className={styles.userInfo}>
            <div className={styles.userAvatar}>U</div>
            <div className={styles.userDetails}>
              <span className={styles.userName}>User</span>
              <span className={styles.userStatus}>Ready to focus</span>
            </div>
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
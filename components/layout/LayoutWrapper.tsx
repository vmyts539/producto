'use client'

import React, { useState, useEffect } from 'react'
import { Sidebar } from '@/components/ui/Sidebar'
import styles from './LayoutWrapper.module.css'

export function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [mounted, setMounted] = useState(false)

  // Load collapsed state from localStorage and listen for changes
  useEffect(() => {
    setMounted(true)
    
    const checkSidebarState = () => {
      const saved = localStorage.getItem('sidebarCollapsed')
      if (saved) {
        setIsSidebarCollapsed(JSON.parse(saved))
      }
    }

    // Initial check
    checkSidebarState()

    // Listen for storage changes (when sidebar updates its state)
    const handleStorageChange = () => {
      checkSidebarState()
    }

    // Poll for changes since storage event doesn't fire in same tab
    const interval = setInterval(checkSidebarState, 100)

    window.addEventListener('storage', handleStorageChange)
    
    return () => {
      window.removeEventListener('storage', handleStorageChange)
      clearInterval(interval)
    }
  }, [])

  // Don't render with dynamic classes until mounted to avoid hydration mismatch
  if (!mounted) {
    return (
      <div className={styles.layoutContainer}>
        <Sidebar />
        <main className={styles.mainContent}>
          {children}
        </main>
      </div>
    )
  }

  return (
    <div className={styles.layoutContainer}>
      <Sidebar />
      <main className={`${styles.mainContent} ${isSidebarCollapsed ? styles.mainContentCollapsed : ''}`}>
        {children}
      </main>
    </div>
  )
}
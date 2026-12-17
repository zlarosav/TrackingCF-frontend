'use client'

import { useCallback } from 'react'
import { useSearchParams, useRouter, usePathname } from 'next/navigation'
import { useAuth } from '@/lib/auth'
import ProfileGeneralTab from './tabs/ProfileGeneralTab'
import GeneralTab from './tabs/GeneralTab'
import SubmissionsTable from './tabs/SubmissionsTable'
import MetricsTab from './tabs/MetricsTab'
import ChatTab from './tabs/ChatTab'
import ContestsTab from './tabs/ContestsTab'
import { motion, AnimatePresence } from 'framer-motion'
import { User, Activity, List, BarChart2, MessageSquare, Trophy } from 'lucide-react'

export default function UserTabs({
  user,
  accountProfile = null,
  submissions = [],
  stats = null,
  handle = null,
  hasTracking = true,
  defaultTab = 'general',
}) {
  const { account } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const activeTab = params.get('tab') || defaultTab
  const ownAccount = Boolean(account?.username && account.username.toLowerCase() === accountProfile?.username?.toLowerCase())
  const generalChat = ownAccount && (!account.tracked_handle || account.tracking_status === 'pending_approval')
  const canChat = hasTracking || ownAccount
  const chatHandle = generalChat ? '' : (handle || (ownAccount ? account.tracked_handle : ''))
  const setActiveTab = id => {
    const next = new URLSearchParams(params)
    if (id === defaultTab) next.delete('tab')
    else next.set('tab', id)
    router.push(next.size ? `${pathname}?${next}` : pathname, { scroll: false })
  }

  const tabs = [
    { id: 'general', label: 'General', icon: User },
    ...(hasTracking
      ? [
          { id: 'activity', label: 'Actividad', icon: Activity },
          { id: 'submissions', label: 'Envíos', icon: List },
          { id: 'metrics', label: 'Métricas', icon: BarChart2 },
          { id: 'contests', label: 'Contests', icon: Trophy },
        ]
      : []),
    ...(canChat ? [{ id: 'chat', label: 'Chat IA', icon: MessageSquare }] : []),
  ]

  const currentTab = tabs.some((t) => t.id === activeTab) ? activeTab : 'general'
  // AnimatePresence can mount the chat after the outgoing tab finishes its exit.
  const chatRef = useCallback(node => {
    node?.scrollIntoView({ block: 'start' })
  }, [])

  return (
    <div className="w-full space-y-5">
      <div className="flex rounded-xl bg-surface-card border border-hairline/60 p-0.5 overflow-x-auto">
        {tabs.map(({ id, label, icon: Icon }) => {
          const active = currentTab === id
          return (
            <button
              key={id}
              aria-label={label}
              aria-pressed={active}
              onClick={() => setActiveTab(id)}
              className={`relative flex items-center gap-1.5 px-4 py-2 text-body-md font-medium rounded-lg transition-all whitespace-nowrap ${
                active ? 'text-on-primary' : 'text-muted hover:text-on-surface'
              }`}
            >
              {active && (
                <motion.div
                  layoutId="activeTabProfile"
                  className="absolute inset-0 bg-primary rounded-lg"
                  transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
                />
              )}
              <span className="relative z-10 flex items-center gap-1.5">
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{label}</span>
              </span>
            </button>
          )
        })}
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={currentTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          {currentTab === 'general' && (
            <ProfileGeneralTab accountProfile={accountProfile} user={user} />
          )}
          {currentTab === 'activity' && hasTracking && (
            <GeneralTab user={user} stats={stats} submissions={submissions} handle={handle} />
          )}
          {currentTab === 'submissions' && hasTracking && (
            <SubmissionsTable submissions={submissions} />
          )}
          {currentTab === 'metrics' && hasTracking && (
            <MetricsTab stats={stats} handle={handle} />
          )}
          {currentTab === 'contests' && hasTracking && (
            <ContestsTab handle={handle} />
          )}
          {currentTab === 'chat' && canChat && (
            <div id="profile-chat" ref={chatRef} className="scroll-mt-16">
              <ChatTab key={JSON.stringify([account?.id,chatHandle])} handle={chatHandle} />
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

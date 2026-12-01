import { NavLink, useNavigate } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/store/useAuthStore'
import { ModelSwitch } from '@/components/ModelSwitch'
import {
  LayoutDashboard, FolderOpen, Upload, MessageSquare,
  BookOpen, Lightbulb, FileText, Settings,
  Brain, LogOut
} from 'lucide-react'

const NAV = [
  { to: '/',           label: 'Dashboard',         Icon: LayoutDashboard },
  { to: '/projects',   label: 'My Projects',       Icon: FolderOpen },
  { to: '/upload',     label: 'Upload Papers',     Icon: Upload },
  { to: '/chat',       label: 'Research Chat',     Icon: MessageSquare },
  { to: '/literature', label: 'Literature Review', Icon: BookOpen },
  { to: '/gaps',       label: 'Research Gaps',     Icon: Lightbulb },
  { to: '/reports',    label: 'Reports',           Icon: FileText },
]

export function Sidebar() {
  const user   = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)

  const displayName = user?.name || 'Guest'
  const initials = displayName.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()

  return (
    <aside className="w-[230px] shrink-0 bg-white border-r border-gray-200 flex flex-col h-screen sticky top-0">

      {/* Logo */}
      <div className="px-4 py-4 border-b border-gray-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-gradient-to-br from-slate-700 to-slate-900 rounded-lg flex items-center justify-center shadow-sm">
            <Brain size={16} className="text-white" />
          </div>
          <div className="leading-tight">
            <p className="text-[14px] font-bold text-gray-900 tracking-tight">K-Era</p>
            <p className="text-[14px] font-bold text-gray-900 tracking-tight -mt-1">ResearchPilot</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2.5 py-4 flex flex-col gap-1">
        {NAV.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              cn(
                'group flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13.5px] transition-all duration-100',
                isActive
                  ? 'bg-slate-100 text-slate-900 font-semibold'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 font-medium',
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={17} className={cn('shrink-0', isActive ? 'text-slate-600' : 'text-gray-400 group-hover:text-gray-600')} />
                {label}
              </>
            )}
          </NavLink>
        ))}

        <div className="my-2 border-t border-gray-100" />

        <NavLink
          to="/settings"
          className={({ isActive }) =>
            cn('group flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13.5px] transition-all duration-100',
              isActive ? 'bg-slate-100 text-slate-900 font-semibold' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 font-medium')
          }
        >
          {({ isActive }) => (
            <>
              <Settings size={17} className={cn('shrink-0', isActive ? 'text-slate-600' : 'text-gray-400 group-hover:text-gray-600')} />
              Settings
            </>
          )}
        </NavLink>
      </nav>

      {/* AI model switch */}
      <div className="border-t border-gray-100 pt-3">
        <ModelSwitch />
      </div>

      {/* User profile */}
      <div className="border-t border-gray-100 p-3">
        <div className="w-full flex items-center gap-2.5 px-2 py-2 rounded-lg">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-600 to-slate-800 flex items-center justify-center text-white text-[12px] font-bold shrink-0">
            {initials}
          </div>
          <div className="flex-1 text-left leading-tight min-w-0">
            <p className="text-[13px] font-semibold text-gray-800 truncate">{displayName}</p>
            <p className="text-[11px] text-gray-400 capitalize">{user?.role || 'Student'}</p>
          </div>
          <button
            onClick={logout}
            title="Log out"
            className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors shrink-0"
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>

    </aside>
  )
}

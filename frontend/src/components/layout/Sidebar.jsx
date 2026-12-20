import { NavLink } from 'react-router-dom'
import {
  Activity,
  LayoutDashboard,
  Server,
  ChartNoAxesCombined,
  Settings,
  Zap,
} from 'lucide-react'

const navigation = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Endpoints', path: '/endpoints', icon: Server },
  { name: 'Monitoring', path: '/monitoring', icon: ChartNoAxesCombined },
  { name: 'Settings', path: '/settings', icon: Settings },
]

function Sidebar() {
  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-slate-800 bg-slate-950 text-white">
      <div className="flex h-20 items-center gap-3 border-b border-slate-800 px-6">
        <div className="rounded-xl bg-blue-600 p-2">
          <Activity size={24} />
        </div>
        <span className="text-xl font-bold tracking-wide">DevPulse</span>
      </div>

      <div className="px-4 py-6">
        <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Workspace
        </p>

        <nav className="space-y-2">
          {navigation.map(({ name, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <Icon size={19} />
              {name}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="mt-auto border-t border-slate-800 p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-full bg-slate-700 p-2">
            <Zap size={18} className="text-blue-400" />
          </div>
          <div>
            <p className="text-sm font-medium">DevPulse</p>
            <p className="text-xs text-slate-500">Monitoring platform</p>
          </div>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { 
  LayoutDashboard, 
  Users, 
  UserPlus, 
  Stethoscope, 
  Pill, 
  DollarSign, 
  Receipt,
  History,
  LogOut,
  ChevronLeft,
  Menu,
  X
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  roles: string[];
}

const navItems: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, roles: ['doctor', 'receptionist'] },
  { label: "Today's Patients", href: '/patients', icon: Users, roles: ['receptionist'] },
  { label: 'All Patients', href: '/patients/all', icon: Users, roles: ['receptionist'] },
  { label: 'Waiting Patients', href: '/doctor/patients', icon: Stethoscope, roles: ['doctor'] },
  { label: 'Add Patient', href: '/patients/new', icon: UserPlus, roles: ['receptionist'] },
  { label: 'Medicines', href: '/medicines', icon: Pill, roles: ['doctor', 'receptionist'] },
  { label: 'Billing', href: '/billing', icon: Receipt, roles: ['receptionist'] },
  { label: 'Bills History', href: '/billing/history', icon: History, roles: ['receptionist'] },
  { label: 'Earnings', href: '/earnings', icon: DollarSign, roles: ['doctor', 'receptionist'] },
];

export function Sidebar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileOpen(false);
  }, [location.pathname]);

  // Close mobile menu on resize to desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsMobileOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const filteredNavItems = navItems.filter(item => 
    user && item.roles.includes(user.role)
  );

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'doctor': return 'Doctor';
      case 'receptionist': return 'Receptionist';
      default: return role;
    }
  };

  return (
    <>
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 h-14 bg-sidebar flex items-center justify-between px-4 no-print"
        style={{ background: 'var(--gradient-sidebar)' }}
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center overflow-hidden">
            <img src="/images/logo.png" alt="Logo" className="w-6 h-6 object-contain" />
          </div>
          <span className="font-bold text-sm text-white">Meera Mohideen</span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          className="text-white hover:bg-white/10"
        >
          {isMobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </Button>
      </div>

      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={cn(
          "fixed left-0 top-0 z-40 h-screen transition-all duration-300 no-print",
          "bg-sidebar text-sidebar-foreground",
          // Mobile: slide in/out
          "lg:translate-x-0",
          isMobileOpen ? "translate-x-0" : "-translate-x-full",
          // Desktop: collapsible
          isCollapsed ? "lg:w-20" : "lg:w-64",
          "w-64"
        )}
        style={{ background: 'var(--gradient-sidebar)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between h-16 px-4 border-b border-sidebar-border">
          {!isCollapsed && (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center overflow-hidden">
                <img src="/images/logo.png" alt="Logo" className="w-8 h-8 object-contain" />
              </div>
              <div>
                <h1 className="font-bold text-sm text-sidebar-foreground">Meera Mohideen</h1>
                <p className="text-xs text-sidebar-foreground/60">Siddha Farm</p>
              </div>
            </div>
          )}
          {/* Desktop collapse button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden lg:flex text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent"
          >
            {isCollapsed ? <Menu className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          </Button>
          {/* Mobile close button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsMobileOpen(false)}
            className="lg:hidden text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* User Info */}
        <div className={cn(
          "px-4 py-4 border-b border-sidebar-border",
          isCollapsed && "lg:px-2"
        )}>
          <div className={cn(
            "flex items-center gap-3",
            isCollapsed && "lg:justify-center"
          )}>
            <div className="w-10 h-10 rounded-full bg-sidebar-primary/20 flex items-center justify-center text-sidebar-primary font-semibold">
              {user?.name.charAt(0)}
            </div>
            <div className={cn("flex-1 min-w-0", isCollapsed && "lg:hidden")}>
              <p className="font-medium text-sm truncate text-sidebar-foreground">{user?.name}</p>
              <p className="text-xs text-sidebar-foreground/60">{user && getRoleLabel(user.role)}</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {filteredNavItems.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.href}
                to={item.href}
                className={cn(
                  "sidebar-link",
                  isActive && "active",
                  isCollapsed && "lg:justify-center lg:px-3"
                )}
                title={isCollapsed ? item.label : undefined}
              >
                <item.icon className="w-5 h-5 flex-shrink-0" />
                <span className={cn(isCollapsed && "lg:hidden")}>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="p-3 border-t border-sidebar-border">
          <button
            onClick={logout}
            className={cn(
              "sidebar-link w-full text-destructive/80 hover:text-destructive hover:bg-destructive/10",
              isCollapsed && "lg:justify-center lg:px-3"
            )}
            title={isCollapsed ? "Logout" : undefined}
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            <span className={cn(isCollapsed && "lg:hidden")}>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}

'use client';

import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '@/lib/store/authStore';
import { useTranslation } from 'react-i18next';
import {
  LayoutDashboard,
  Users,
  FileText,
  Brain,
  Settings,
  LogOut,
  Home,
  BookOpen,
  BarChart3,
  UserCircle,
  Menu,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

interface SidebarProps {
  role: 'parent' | 'teacher';
}

export function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const { t } = useTranslation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  const parentMenuItems = [
    { href: '/parent/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/parent/dashboard#children', label: 'Children', icon: Users },
    { href: '/parent/dashboard#exams', label: 'Exams', icon: FileText },
    { href: '/parent/dashboard#insights', label: 'AI Insights', icon: Brain },
  ];

  const teacherMenuItems = [
    { href: '/teacher/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/teacher/dashboard#students', label: 'Students', icon: Users },
    { href: '/teacher/dashboard#classes', label: 'Classes', icon: BookOpen },
    { href: '/teacher/dashboard#exams', label: 'Exams', icon: FileText },
    { href: '/teacher/dashboard#analytics', label: 'Analytics', icon: BarChart3 },
  ];

  const menuItems = role === 'parent' ? parentMenuItems : teacherMenuItems;

  const sidebarContent = (
    <>
      <div className="p-4 space-y-2">
        <div className="mb-6 p-4 bg-gradient-to-r from-red-50 to-red-100 dark:from-gray-800 dark:to-gray-700 rounded-lg">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center text-white font-bold">
              {user?.firstName?.[0] || 'U'}
            </div>
            <div>
              <p className="font-semibold text-sm">{user?.firstName} {user?.lastName}</p>
              <p className="text-xs text-gray-600 dark:text-gray-400 capitalize">{user?.role}</p>
            </div>
          </div>
        </div>

        <nav className="space-y-1">
          {menuItems.map((item, index) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || pathname.startsWith(item.href);
            return (
              <motion.div
                key={item.href}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Link href={item.href} onClick={() => setMobileOpen(false)}>
                  <motion.div
                    whileHover={{ x: 5 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Button
                      variant={isActive ? 'default' : 'ghost'}
                      className={`w-full justify-start gap-3 h-12 text-base ${
                        isActive
                          ? 'bg-gradient-to-r from-red-600 to-red-500 text-white'
                          : 'hover:bg-gray-100 dark:hover:bg-gray-800'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      {item.label}
                    </Button>
                  </motion.div>
                </Link>
              </motion.div>
            );
          })}
        </nav>

        <div className="pt-4 border-t border-gray-200 dark:border-gray-800 space-y-1">
          <Link href="/" onClick={() => setMobileOpen(false)}>
            <Button variant="ghost" className="w-full justify-start gap-3 h-12 text-base">
              <Home className="w-5 h-5" />
              Home
            </Button>
          </Link>
          <Button
            variant="ghost"
            className="w-full justify-start gap-3 h-12 text-base"
          >
            <Settings className="w-5 h-5" />
            Settings
          </Button>
          <Button
            variant="ghost"
            onClick={handleLogout}
            className="w-full justify-start gap-3 h-12 text-base text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
          >
            <LogOut className="w-5 h-5" />
            {t('common.logout')}
          </Button>
        </div>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile Menu Button */}
      <Button
        variant="ghost"
        className="md:hidden fixed top-20 left-4 z-50"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        {mobileOpen ? <X /> : <Menu />}
      </Button>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/50 z-40 md:hidden"
            />
            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              className="fixed left-0 top-16 h-[calc(100vh-4rem)] w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 z-40 overflow-y-auto md:hidden"
            >
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar */}
      <motion.aside
        initial={{ x: -300 }}
        animate={{ x: 0 }}
        className="hidden md:block fixed left-0 top-16 h-[calc(100vh-4rem)] w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 z-40 overflow-y-auto"
      >
        {sidebarContent}
      </motion.aside>
    </>
  );
}


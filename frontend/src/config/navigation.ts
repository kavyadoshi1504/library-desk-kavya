import { BookOpen, ClipboardList, Settings, UserCog, Users, ScrollText, LayoutDashboard, type LucideIcon } from 'lucide-react';
export const navigation: { href: string; label: string; icon: LucideIcon; permission?: string }[] = [
  { href: '/books', label: 'nav.books', icon: BookOpen },
  { href: '/loans', label: 'nav.loans', icon: ClipboardList },
  { href: '/members', label: 'nav.members', icon: Users, permission: 'loans.manage' },
  { href: '/settings', label: 'nav.settings', icon: Settings, permission: 'settings.edit' },
  { href: '/staff', label: 'nav.staff', icon: UserCog, permission: 'users.manage' },
  { href: '/audit', label: 'nav.audit', icon: ScrollText, permission: 'audit.view' },
  { href: '/dashboard', label: 'nav.dashboard', icon: LayoutDashboard, permission: 'dashboard.view' },  
];

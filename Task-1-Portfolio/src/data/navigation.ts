export interface NavItem {
  id: string;
  label: string;
  href: string;
  index: string;
}

export const navigation: NavItem[] = [
  { id: 'home', label: 'HOME', href: '#home', index: '01' },
  { id: 'about', label: 'ABOUT', href: '#about', index: '02' },
  { id: 'projects', label: 'PROJECTS', href: '#projects', index: '03' },
  { id: 'arsenal', label: 'SKILLS', href: '#arsenal', index: '04' },
  { id: 'journey', label: 'JOURNEY', href: '#journey', index: '05' },
  { id: 'resume', label: 'RESUME', href: '#resume', index: '06' },
  { id: 'contact', label: 'CONTACT', href: '#contact', index: '07' },
];

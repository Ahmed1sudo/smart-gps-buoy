export interface NavItem {
  to: string
  label: string
}

export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Home' },
  { to: '/explore', label: 'Explore the Buoy' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/map', label: 'GPS Map' },
  { to: '/about', label: 'About Us' },
]

export const SITE_NAME = 'Smart GPS Buoy'
export const INSTITUTION = 'University of Technology and Applied Sciences – Muscat, Oman'

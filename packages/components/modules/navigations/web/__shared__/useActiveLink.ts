import { usePathname } from 'next/navigation'

export function useActiveLink(path?: string, deep = true) {
  const pathname = usePathname() || ''

  if (!path) {
    return false
  }

  // the page itself or a page under it; the home item ('/') only matches the home page
  const normalActive = pathname === path || pathname.startsWith(`${path}/`)
  const deepActive = pathname.includes(path)

  return deep ? deepActive : normalActive
}

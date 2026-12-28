import { useMemo } from 'react'
import { UsersThree } from '@phosphor-icons/react'
import { cupSVG } from '../lib/beanArt'

// The three drawings of the profile bar.
export function FriendsArt() {
  return <UsersThree size={38} weight="duotone" color="#fdf1dc" aria-hidden="true" />
}

export function FavoriteCupArt() {
  const cup = useMemo(() => ({ __html: cupSVG() }), [])
  return (
    <span className="relative block w-11 h-11" aria-hidden="true">
      <span className="block w-full h-full [&_svg]:w-full [&_svg]:h-full [&_svg]:overflow-visible" dangerouslySetInnerHTML={cup} />
      <svg viewBox="0 0 24 22" className="absolute -top-1 -right-2 w-[18px] h-4">
        <path d="M12 21S1 14.4 1 7.2C1 3.6 3.6 1 6.8 1c2.2 0 4.1 1.200 5.200 3.100C13.100 2.200 15 1 17.200 1 20.400 1 23 3.600 23 7.2 23 14.400 12 21 12 21Z" fill="#e4574b" stroke="#fdf1dc" strokeWidth="1.6" />
      </svg>
    </span>
  )
}

export function ShopArt() {
  return (
    <svg viewBox="0 0 48 44" className="block w-12 h-11" aria-hidden="true">
      <rect x="6" y="16" width="36" height="25" rx="2" fill="#f5f0e8" />
      <rect x="10" y="23" width="15" height="11" rx="1.500" fill="#3d2b1f" />
      <path d="M17.500 23v11" stroke="#f5f0e8" strokeWidth="1.200" />
      <rect x="29" y="23" width="9" height="18" rx="1.500" fill="#6b4c3b" />
      <circle cx="31.500" cy="32" r="1.100" fill="#f5f0e8" />
      <path d="M8 4h32l5 11H3Z" fill="#b8d04a" />
      <path d="M16 4l-2.500 11M24 4v11M32 4l2.500 11" stroke="#f5f0e8" strokeWidth="3.200" />
      <path d="M3 15a5.250 4.500 0 0 0 10.500 0 5.250 4.500 0 0 0 10.500 0 5.250 4.500 0 0 0 10.500 0 5.250 4.500 0 0 0 10.500 0Z" fill="#b8d04a" />
      <rect x="3" y="40" width="42" height="3" rx="1.500" fill="#2a1a10" />
    </svg>
  )
}

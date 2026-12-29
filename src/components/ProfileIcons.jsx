import { Heart, Storefront, UsersThree } from '@phosphor-icons/react'

// The three drawings of the profile bar: the same outline style, in cream on the burlap.
const look = { size: 36, weight: 'regular', color: '#fdf1dc', 'aria-hidden': true }

export const FriendsArt = () => <UsersThree {...look} />
export const FavoriteArt = () => <Heart {...look} />
export const ShopArt = () => <Storefront {...look} />

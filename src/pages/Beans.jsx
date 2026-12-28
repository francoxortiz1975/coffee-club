import { ProfileHead } from './Perfil'
import { CollectBody } from './Collect'
import { InviteBody } from './Invite'
import SavedList from '../components/SavedList'

// Beans = everything that is yours: profile, invitations, your shelf and your friends', souvenirs, map and saved cafés.
export default function Beans() {
  return (
    <div className="px-4 pb-6" style={{ paddingTop: 'calc(14px + env(safe-area-inset-top))' }}>
      <ProfileHead title="Beans" />
      <section id="invitations" className="mb-8 scroll-mt-4">
        <h2 className="text-lg font-display font-bold text-cafe-dark mb-3">Invitations</h2>
        <InviteBody />
      </section>
      <CollectBody />
      <SavedList />
    </div>
  )
}

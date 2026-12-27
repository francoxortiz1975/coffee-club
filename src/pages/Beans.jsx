import { ProfileHead } from './Perfil'
import { CollectBody } from './Collect'
import { InviteBody } from './Invite'

// Beans = everything that is yours: your profile on top, what you have collected, and your invitations below.
export default function Beans() {
  return (
    <div className="px-4 pb-6" style={{ paddingTop: 'calc(14px + env(safe-area-inset-top))' }}>
      <ProfileHead title="Beans" />
      <CollectBody />
      <section id="invitations" className="mt-8 scroll-mt-4">
        <h2 className="text-lg font-display font-bold text-cafe-dark mb-3">Invitations</h2>
        <InviteBody />
      </section>
    </div>
  )
}

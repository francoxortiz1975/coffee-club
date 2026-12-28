import { Link } from 'react-router-dom'
import { ProfileHead } from './Perfil'
import { CollectBody } from './Collect'
import { InviteBody } from './Invite'
import SavedList from '../components/SavedList'

// Beans = everything that is yours: your profile on top, what you have collected, and your invitations below.
export default function Beans() {
  return (
    <div className="px-4 pb-6" style={{ paddingTop: 'calc(14px + env(safe-area-inset-top))' }}>
      <ProfileHead title="Beans" />
      <CollectBody />
      <SavedList />
      <section id="invitations" className="mt-8 scroll-mt-4">
        <h2 className="text-lg font-display font-bold text-cafe-dark mb-3">Invitations</h2>
        <InviteBody />
      </section>

      <p className="mt-10 mb-2 flex items-center justify-center gap-6 text-xs font-sans text-cafe-accent/70">
        <a href="mailto:hola@sumayclub.app?subject=Sumay%20beta%3A%20a%20problem" className="min-h-11 inline-flex items-center underline underline-offset-4">Report a problem</a>
        <Link to="/privacy" className="min-h-11 inline-flex items-center underline underline-offset-4">Privacy</Link>
      </p>
    </div>
  )
}

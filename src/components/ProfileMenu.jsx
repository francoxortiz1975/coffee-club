import { Link } from 'react-router-dom'
import { CaretRight, Flag, ShieldCheck, SignIn, SignOut, X } from '@phosphor-icons/react'

const row = 'w-full min-h-14 flex items-center gap-3 px-1 text-left text-[15px] font-sans font-semibold text-cafe-dark border-b border-cafe-accent/15'

// The three lines at the top of Beans: privacy, help and the account. New settings go here.
export default function ProfileMenu({ user, isPublic, onTogglePublic, onSignOut, onClose }) {
  return (
    <div className="fixed inset-0 z-[55] bg-black/45 flex justify-end" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Settings" className="bg-[#faf4ec] w-[82%] max-w-xs h-full px-5 overflow-y-auto shadow-2xl" style={{ paddingTop: 'calc(14px + env(safe-area-inset-top))' }} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xl font-display font-bold text-cafe-dark">Settings</h3>
          <button onClick={onClose} aria-label="Close settings" className="w-11 h-11 -mr-2 flex items-center justify-center text-cafe-dark"><X size={20} /></button>
        </div>

        {user && (
          <button role="switch" aria-checked={isPublic} onClick={onTogglePublic} className="w-full flex items-center gap-3 py-3 text-left border-b border-cafe-accent/15">
            <span className="flex-1">
              <span className="block text-[15px] font-sans font-semibold text-cafe-dark">Public profile</span>
              <span className="block text-xs font-sans text-cafe-accent mt-0.5">
                {isPublic ? 'Anyone with your @username or link sees your beans, cups and favorites.' : 'Only your coffee friends see your beans, cups and favorites.'}
              </span>
            </span>
            <span className={`w-12 h-7 rounded-full p-0.5 shrink-0 transition-colors ${isPublic ? 'bg-[#8fa62c]' : 'bg-cafe-accent/30'}`}>
              <span className={`block w-6 h-6 rounded-full bg-white shadow transition-transform ${isPublic ? 'translate-x-5' : ''}`} />
            </span>
          </button>
        )}
        <Link to="/privacy" className={row}><ShieldCheck size={22} /><span className="flex-1">Privacy preferences</span><CaretRight size={16} /></Link>
        <a href="mailto:hola@sumayclub.app?subject=Sumay%20beta%3A%20a%20problem" className={row}><Flag size={22} /><span className="flex-1">Report a problem</span><CaretRight size={16} /></a>
        {user ? (
          <>
            <button onClick={onSignOut} className={row}><SignOut size={22} /><span className="flex-1">Sign out</span></button>
            <p className="text-xs font-sans text-cafe-accent/70 mt-3 break-all">{user.email}</p>
          </>
        ) : (
          <Link to="/login" className={row}><SignIn size={22} /><span className="flex-1">Sign in</span></Link>
        )}
      </div>
    </div>
  )
}

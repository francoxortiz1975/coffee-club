import { useState, useSyncExternalStore } from 'react'
import { Check, DotsThreeVertical, Export, PlusSquare } from '@phosphor-icons/react'
import { install, installOffer, isInAppBrowser, isIOS, onInstallOffer } from '../lib/install'

// The first screen on a phone browser: put Sumay on the home screen, so the welcome questions happen inside the
// installed app (on iPhone the installed app keeps its own data). It can always be skipped.
const IOS = [
  [Export, 'Tap Share', 'The square with an arrow. In Safari it may be inside the ⋯ button.'],
  [PlusSquare, 'Add to Home Screen', 'Scroll down the list to find it.'],
  [Check, 'Tap Add', 'Then open Sumay from your home screen.'],
]
const ANDROID = [
  [DotsThreeVertical, 'Open the menu', 'The three dots at the top of your browser.'],
  [PlusSquare, 'Install app', 'It may be called “Add to Home screen”.'],
  [Check, 'Confirm', 'Then open Sumay from your home screen.'],
]
const MAIN = 'w-full min-h-13 rounded-full bg-[#b8d04a] text-[#1f1409] text-base font-bold active:scale-[0.98] transition-transform'

export default function InstallGate({ onSkip }) {
  const offer = useSyncExternalStore(onInstallOffer, installOffer)
  const [installed, setInstalled] = useState(false)
  const [copied, setCopied] = useState(false)
  const inApp = isInAppBrowser()
  const browser = isIOS() ? 'Safari' : 'Chrome'

  async function copy() {
    try { await navigator.clipboard.writeText('https://www.sumayclub.app/?app=1'); setCopied(true) } catch { /* the address is written below */ }
  }

  return (
    <main className="fixed inset-0 z-[70] overflow-y-auto bg-[#2a1a10] text-[#f5f0e8]">
      <div className="min-h-full max-w-md mx-auto flex flex-col px-6" style={{ paddingTop: 'calc(32px + env(safe-area-inset-top))', paddingBottom: 'calc(20px + env(safe-area-inset-bottom))' }}>
        <img src="/icons/icon-180.png" alt="" className="w-20 h-20 rounded-3xl mx-auto shadow-lg" />
        <h1 className="mt-5 text-3xl font-display font-bold text-center leading-tight">
          {installed ? 'Sumay is installed.' : inApp ? `Open Sumay in ${browser}` : 'Put Sumay on your home screen'}
        </h1>
        <p className="mt-2 text-sm text-center text-[#f5f0e8]/75">
          {installed ? 'Close this tab and open it from your home screen.' : inApp ? 'This app’s browser can’t install it. Copy the link and paste it in your browser.' : 'It opens like an app, full screen, in one tap.'}
        </p>

        {!installed && inApp && (
          <div className="mt-8">
            <button onClick={copy} className={MAIN}>{copied ? 'Link copied' : 'Copy link'}</button>
            <p className="mt-3 text-center text-sm select-all">www.sumayclub.app</p>
          </div>
        )}

        {!installed && !inApp && (offer ? (
          <button onClick={async () => setInstalled(await install())} className={`${MAIN} mt-8`}>Install Sumay</button>
        ) : (
          <ol className="mt-8 flex flex-col gap-3">
            {(isIOS() ? IOS : ANDROID).map(([Icon, title, text], i) => (
              <li key={title} className="flex items-center gap-4 rounded-2xl bg-[#f5f0e8]/8 px-4 py-4">
                <span className="w-12 h-12 shrink-0 rounded-full bg-[#f5f0e8] text-[#2a1a10] flex items-center justify-center"><Icon size={24} aria-hidden="true" /></span>
                <span>
                  <span className="block text-base font-bold">{i + 1}. {title}</span>
                  <span className="block text-[13px] text-[#f5f0e8]/70 leading-snug">{text}</span>
                </span>
              </li>
            ))}
          </ol>
        ))}

        <button onClick={onSkip} className="mt-auto min-h-11 pt-6 text-sm font-semibold text-[#f5f0e8]/70 underline underline-offset-4">Continue in the browser</button>
      </div>
    </main>
  )
}

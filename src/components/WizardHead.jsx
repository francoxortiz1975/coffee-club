import { ArrowLeftIcon } from './Icons'
import './wizard.css'

// Top of every step-by-step screen: back, progress bars and the question of this step.
export default function WizardHead({ step, total, title, onBack }) {
  return (
    <>
      <div className="flex items-center gap-3">
        <button type="button" onClick={onBack} aria-label="Back" className="w-11 h-11 -ml-2 flex items-center justify-center text-[#f6ecd8] active:scale-95 transition-transform"><ArrowLeftIcon size={20} /></button>
        <div className="flex-1 flex gap-1.5" role="img" aria-label={`Step ${step + 1} of ${total}`}>
          {Array.from({ length: total }, (_, i) => <span key={i} className={`h-1 flex-1 rounded-full ${i <= step ? 'bg-[#b8d04a]' : 'bg-white/15'}`} />)}
        </div>
      </div>
      <h1 className="text-[32px] leading-[1.08] tracking-tight font-display font-bold text-[#f6ecd8] mt-6 mb-5">{title}</h1>
    </>
  )
}

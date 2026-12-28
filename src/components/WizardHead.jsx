import { ArrowLeftIcon } from './Icons'

// Top of every step-by-step screen: back, progress bars and the question of this step.
export default function WizardHead({ step, total, title, onBack }) {
  return (
    <>
      <div className="flex items-center gap-3">
        <button type="button" onClick={onBack} aria-label="Back" className="w-11 h-11 rounded-full bg-[#faf4ec] text-cafe-dark flex items-center justify-center shadow-sm"><ArrowLeftIcon size={18} /></button>
        <div className="flex-1 flex gap-1.5" role="img" aria-label={`Step ${step + 1} of ${total}`}>
          {Array.from({ length: total }, (_, i) => <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= step ? 'bg-cafe-dark' : 'bg-cafe-accent/20'}`} />)}
        </div>
      </div>
      <h1 className="text-2xl font-display font-bold text-cafe-dark mt-6 mb-4">{title}</h1>
    </>
  )
}

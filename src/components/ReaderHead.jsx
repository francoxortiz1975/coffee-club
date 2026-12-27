import TypeText from './TypeText'
import './readerHead.css'

// The head both reading screens share (café page, tip page): a small eyebrow, one heavy bar that lays itself,
// then the title, which writes itself. Nothing else: no extra rules.
export default function ReaderHead({ eyebrow, title, aside }) {
  return (
    <header className="rh tag">
      <div className="rh-top">
        <p className="rh-eyebrow">{eyebrow}</p>
        {aside}
      </div>
      <span className="rh-bar" />
      <h1 className="rh-title"><TypeText text={title} speed={30} /></h1>
    </header>
  )
}

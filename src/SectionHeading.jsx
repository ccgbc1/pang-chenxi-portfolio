import ScrollFloat from './ScrollFloat.jsx'

export default function SectionHeading({ id, title, label }) {
  return (
    <h2 id={id} className="section-heading">
      <span className="section-heading-label">{label}</span>
      <ScrollFloat className="section-heading-title" lang="en">{title}</ScrollFloat>
    </h2>
  )
}

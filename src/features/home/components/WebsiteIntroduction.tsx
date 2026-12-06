import { BookOpenText, FlaskConical, ListChecks } from 'lucide-react'
import { useScrollReveal } from '@/hooks/useScrollReveal'

const features = [
  {
    title: 'Explore Lab Tools',
    description: 'Get to know the tools on a virtual lab bench.',
    icon: FlaskConical,
  },
  {
    title: 'Follow Guided Steps',
    description: 'Measure, pour, heat, and observe reactions step by step in 3D.',
    icon: ListChecks,
  },
  {
    title: 'Review What You Learn',
    description: 'Review experiment explanations, expected results, and interactive MCQ quizzes.',
    icon: BookOpenText,
  },
]

export function WebsiteIntroduction() {
  const featuresRef = useScrollReveal<HTMLUListElement>()

  return (
    <section aria-labelledby="intro-heading" className="@container">
      <h2 id="intro-heading" className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
        What You Can Do
      </h2>
      <ul ref={featuresRef} className="mt-6 grid gap-6 @min-[40rem]:grid-cols-3 @min-[40rem]:gap-8">
        {features.map(({ title, description, icon: Icon }) => (
          <li key={title} data-scroll-reveal className="flex items-start gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-teal-soft text-teal-dark">
              <Icon size={22} aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-base font-semibold text-navy">{title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-ink/80">{description}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

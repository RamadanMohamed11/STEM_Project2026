import type { Grade } from '@/types/curriculum'
import { gradeDetailsMap } from '../data/gradeMetadata'
import { GradeOptionCard } from './GradeOptionCard'

interface GradeSelectionGridProps {
  grades: readonly Grade[]
  selectedGradeId: string | null
  onSelectGrade: (gradeId: string) => void
}

export function GradeSelectionGrid({
  grades,
  selectedGradeId,
  onSelectGrade,
}: GradeSelectionGridProps) {
  const selectedIndex = grades.findIndex((grade) => grade.id === selectedGradeId)

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (grades.length === 0) return

    const forward = event.key === 'ArrowRight' || event.key === 'ArrowDown'
    const backward = event.key === 'ArrowLeft' || event.key === 'ArrowUp'
    if (!forward && !backward) return
    const radios = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]'))
    const currentIndex = radios.findIndex((radio) => radio === event.target)
    if (currentIndex < 0) return

    event.preventDefault()
    const nextIndex = (currentIndex + (forward ? 1 : -1) + grades.length) % grades.length
    onSelectGrade(grades[nextIndex].id)
    radios[nextIndex]?.focus()
  }

  return (
    <div
      role="radiogroup"
      aria-label="Secondary school grades"
      onKeyDown={handleKeyDown}
      className="grid gap-5 md:grid-cols-3 lg:gap-6"
    >
      {grades.map((grade, index) => (
        <GradeOptionCard
          key={grade.id}
          grade={grade}
          detail={gradeDetailsMap[grade.id]}
          isSelected={selectedGradeId === grade.id}
          onSelect={onSelectGrade}
          index={index}
          tabIndex={index === Math.max(0, selectedIndex) ? 0 : -1}
        />
      ))}
    </div>
  )
}

import { useState } from 'react'
import { ArrowRight, LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { eventById, gateById, gates } from './data'
import { useDrill } from './store'
import { AllocateStepView, ChoiceStepView, ClassifyStepView, OrderStepView, ReactionStepView } from './steps'
import type { Step } from './types'

function StepHost({ step, isLast, onFinish }: { step: Step; isLast: boolean; onFinish: () => void }) {
  const [solved, setSolved] = useState(false)
  const { wrong, nextStep, recordStop, phase } = useDrill()
  const common = {
    onWrong: () => wrong(phase === 'event' ? 8 : 6),
    onSolved: (info?: { seconds?: number }) => { if (info?.seconds != null) recordStop(info.seconds); setSolved(true) },
  }
  return (
    <div className="space-y-4">
      <p className="font-display text-xl leading-snug font-bold">{step.prompt}</p>
      {step.type === 'choice' && <ChoiceStepView step={step} {...common} />}
      {step.type === 'classify' && <ClassifyStepView step={step} {...common} />}
      {step.type === 'order' && <OrderStepView step={step} {...common} />}
      {step.type === 'allocate' && <AllocateStepView step={step} {...common} />}
      {step.type === 'reaction' && <ReactionStepView step={step} {...common} />}
      {solved && (
        <div className="space-y-3">
          {step.lesson && <p className="bg-violet-soft border-aurora-2 rounded-xl border-2 border-l-8 p-4 text-base"><strong>Lesson. </strong>{step.lesson}</p>}
          <Button size="lg" onClick={() => { if (isLast) onFinish(); else nextStep() }}>
            {isLast ? 'Finish' : 'Next'} <ArrowRight />
          </Button>
        </div>
      )}
    </div>
  )
}

export function Challenge() {
  const { phase, activeGate, activeEvent, stepIndex, leaveGate, completeGate, finishEvent, nextStep } = useDrill()
  const open = phase === 'challenge' || phase === 'event'
  const gate = phase === 'challenge' ? gateById(activeGate) : undefined
  const ev = phase === 'event' ? eventById(activeEvent) : undefined
  const src = gate ?? ev
  const step = src?.steps[stepIndex]
  const total = src?.steps.length ?? 0
  const color = src?.color ?? '#888'
  const finish = () => { if (gate) { nextStep(); completeGate() } else finishEvent() }
  const visible = open && !!src && !!step

  return (
    <Dialog open={visible} onOpenChange={(o) => { if (!o && gate) leaveGate() }}>
      {visible && src && step && <DialogContent onInteractOutside={(e) => e.preventDefault()} onEscapeKeyDown={(e) => { if (!gate) e.preventDefault() }}>
        <div className="border-b-4 px-5 py-4 sm:px-6" style={{ borderColor: color, background: `color-mix(in oklab, ${color} 14%, var(--card))` }}>
          <p className="text-muted-foreground text-xs font-bold tracking-[0.15em] uppercase">
            {gate ? `Gate ${gate.order} of ${gates.length} · ${gate.lens}` : 'Interruption'}
          </p>
          <DialogTitle className="mt-1">{gate ? gate.title : ev!.title}</DialogTitle>
          <DialogDescription className="mt-2 text-base">
            {gate ? <><strong>{gate.npc}</strong> <span className="opacity-80">({gate.role}):</span> “{gate.quote}”</> : <><strong>{ev!.speaker}.</strong> {ev!.text}</>}
          </DialogDescription>
          <div className="mt-3 flex items-center gap-1.5" aria-label={`Step ${stepIndex + 1} of ${total}`}>
            {src.steps.map((_, i) => <span key={i} className="h-1.5 flex-1 rounded-full" style={{ background: i <= stepIndex ? color : 'var(--border)' }} />)}
          </div>
        </div>
        <div className="overflow-y-auto px-5 py-5 sm:px-6">
          <StepHost key={`${src.id}-${stepIndex}`} step={step} isLast={stepIndex >= total - 1} onFinish={finish} />
        </div>
        {gate && (
          <div className="bg-card flex justify-end border-t px-5 py-2.5 sm:px-6">
            <Button variant="ghost" size="sm" onClick={leaveGate}><LogOut /> Leave for now</Button>
          </div>
        )}
      </DialogContent>}
    </Dialog>
  )
}

export interface ChoiceOption { label: string; correct: boolean; why: string }
export interface ChoiceStep { type: 'choice'; prompt: string; multi?: boolean; options: ChoiceOption[]; lesson?: string }
export interface ClassifyStep { type: 'classify'; prompt: string; categories: [string, string]; items: { text: string; answer: 0 | 1; why: string }[]; lesson?: string }
export interface OrderStep { type: 'order'; prompt: string; items: string[]; lesson?: string }
export interface AllocateStep {
  type: 'allocate'; prompt: string; total: number; step: number
  queues: { id: string; name: string; note: string; min: number; max: number }[]
  rules: string[]; lesson?: string
}
export interface ReactionStep { type: 'reaction'; prompt: string; limit: number; goal: number; lesson?: string }
export type Step = ChoiceStep | ClassifyStep | OrderStep | AllocateStep | ReactionStep

export interface Gate {
  id: string; order: number; lens: string; title: string; npc: string; role: string; color: string
  position: [number, number]; prop: string; chapter: string; quote: string; hint: string; evidence: string; steps: Step[]
}
export interface GameEvent { id: string; trigger: string; title: string; speaker: string; color: string; text: string; steps: Step[] }
export interface DrillData { intro: { title: string; text: string }; gates: Gate[]; events: GameEvent[]; ending: { title: string; text: string } }

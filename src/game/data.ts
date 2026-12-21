import raw from '../../content/game/drill.json'
import type { DrillData } from './types'

// The whole game is data: edit content/game/drill.json and the drill changes.
export const drill = raw as unknown as DrillData
export const gates = [...drill.gates].sort((a, b) => a.order - b.order)
export const gateById = (id: string | null) => gates.find((g) => g.id === id)
export const eventById = (id: string | null) => drill.events.find((e) => e.id === id)

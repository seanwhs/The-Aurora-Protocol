export interface Lens {
  id: string
  name: string
  short: string
  asks: string
  volume: string
  movement: string
  line: string
  lab: string
  concept: string
  /** Chapter id shared by the Compendium and the Workbook (slug of the movement heading). */
  chapter: string
  color: string
}

export const LENSES: Lens[] = [
  { id: 'press', name: 'PRESS', short: 'The compass', asks: 'What pressure is the system under?', volume: 'I', movement: 'I', line: 'Name the pressure before you name the fix.', lab: 'aurora-guard/press.py', concept: 'A fix that nobody can trace to a pressure is a guess with a budget.', chapter: 'movement-i-press-the-compass', color: '#2fe0b0' },
  { id: 'cadres', name: 'CADRES', short: 'The loop', asks: 'Who decides, on what evidence?', volume: 'I', movement: 'II', line: 'Who decides, on what evidence, out loud, every time.', lab: 'aurora-guard/cadres.py', concept: 'A decision that was never on the record was never made; it was only had.', chapter: 'movement-ii-cadres-the-loop-and-the-shadow', color: '#3fd0e0' },
  { id: 'ledger', name: 'Boundary Ledger', short: 'The ledger', asks: 'What can be proved?', volume: 'II', movement: 'III', line: 'If it is not in the ledger, it did not happen.', lab: 'boundary-ledger (TypeScript)', concept: 'Append-only, owned, expiring, sneaky-tested.', chapter: 'movement-iii-the-boundary-ledger', color: '#5aa9f5' },
  { id: 'prompt', name: 'PROMPT', short: 'The sentence', asks: 'What permission does a sentence grant?', volume: 'III', movement: 'IV', line: 'If a prompt is a permission, write down whose.', lab: 'prompt-auditor/refusal_log.py', concept: 'If a prompt is a permission, a refusal is a duty.', chapter: 'movement-iv-prompt-the-refusal-log', color: '#7a8cf7' },
  { id: 'harness', name: 'HARNESS', short: 'The test', asks: 'What was tested, what was not?', volume: 'IV', movement: 'V', line: 'A promise without a test is marketing.', lab: 'prompt-harness/oracles.py', concept: 'A test without an oracle is decoration; a watcher without a budget is a future incident.', chapter: 'movement-v-harness-the-test-that-tests-the-test', color: '#9a7cf0' },
  { id: 'agents', name: 'AGENTS', short: 'The conductor', asks: 'Who conducts the chorus?', volume: 'V', movement: 'VI', line: 'One conductor, one kill chain.', lab: 'agent-chain/conductor.py', concept: 'Orchestration is not control; the stop belongs to the structure.', chapter: 'movement-vi-agents-the-chorus-and-the-kill-chain', color: '#b87af0' },
  { id: 'route', name: 'ROUTE', short: 'The budget', asks: 'Where does attention go?', volume: 'VI', movement: 'VII', line: 'Attention is a budget; route it like one.', lab: 'attention/route.py', concept: 'Token it, price it, own it, route it.', chapter: 'movement-vii-route-the-attention-ledger', color: '#e87ac8' },
  { id: 'reflex', name: 'REFLEX', short: 'The quiet brain', asks: 'Which brain answers?', volume: 'VII', movement: 'VIII', line: 'At 3 a.m., the slow brain answers: look, don’t do.', lab: 'reflex/band.py + dispatcher.py', concept: 'Two brains, one budget: the band pays for doubt, the firewall fails closed.', chapter: 'movement-viii-reflex-the-quiet-brain', color: '#f59a6a' },
  { id: 'home', name: 'HOME', short: 'The house', asks: 'Where does the agent live?', volume: 'VIII', movement: 'IX', line: 'A home is a door you own, a key you can revoke, a ledger you can read.', lab: 'home/identity.py + cedar.py', concept: 'One VM, one kernel, one disk, one owner, Cedar at the edge, secrets never in the guest.', chapter: 'movement-ix-home-the-house-you-can-own', color: '#f5c542' },
]

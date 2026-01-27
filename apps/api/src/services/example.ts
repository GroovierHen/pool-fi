/**
 * Example service: framework-agnostic business logic.
 * Controllers call here; services call repositories (when you add them).
 */
import { status } from '../errors/index.js'

export interface ExampleItem {
  id: string
  name: string
}

const stubItems: ExampleItem[] = [
  { id: '1', name: 'First' },
  { id: '2', name: 'Second' },
]

export function getExampleById(id: string): ExampleItem | null {
  return stubItems.find((item) => item.id === id) ?? null
}

export function getExampleByIdOrThrow(id: string): ExampleItem {
  const item = getExampleById(id)
  if (!item) throw status.notFound(`Example with id "${id}" not found`)
  return item
}

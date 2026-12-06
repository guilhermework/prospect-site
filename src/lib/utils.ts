import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/** Joins class names and resolves Tailwind conflicts. Used by the shadcn-style components. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Utility function to merge Tailwind CSS classes with proper conflict resolution
 * 
 * @param inputs - Array of class names, conditionals, or undefined values
 * @returns Merged class string with conflicts resolved
 * 
 * @example
 * cn('bg-red-500', 'bg-blue-500') // Returns 'bg-blue-500' (last wins)
 * cn('p-4', someCondition && 'p-6') // Conditional classes
 * cn('base-class', className) // Allow prop overrides
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
} 
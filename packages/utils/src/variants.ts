/**
 * Helper function to create strongly-typed component variants
 * 
 * @param variants - Object containing variant definitions
 * @returns The same object with proper typing
 * 
 * @example
 * const buttonVariants = createVariants({
 *   variant: {
 *     primary: 'bg-blue-500 text-white',
 *     secondary: 'bg-gray-200 text-gray-900',
 *   },
 *   size: {
 *     sm: 'px-3 py-1.5 text-sm',
 *     md: 'px-4 py-2 text-base',
 *   }
 * });
 */
export function createVariants<T extends Record<string, Record<string, string>>>(
  variants: T
): T {
  return variants;
}

/**
 * Type helper for extracting variant keys from a variants object
 * 
 * @example
 * type ButtonVariants = VariantProps<typeof buttonVariants>
 * // Result: { variant?: 'primary' | 'secondary', size?: 'sm' | 'md' }
 */
export type VariantProps<T extends Record<string, Record<string, string>>> = {
  [K in keyof T]?: keyof T[K];
}; 
/**
 * Validação de senha forte para compliance de segurança
 * Requisitos mínimos:
 * - 8+ caracteres
 * - 1 letra maiúscula
 * - 1 letra minúscula  
 * - 1 número
 * - 1 símbolo especial
 */

export interface PasswordValidationResult {
  isValid: boolean;
  errors: string[];
  strength: 'weak' | 'medium' | 'strong' | 'very-strong';
}

export const validatePassword = (password: string): PasswordValidationResult => {
  const errors: string[] = [];
  
  // Verificar comprimento mínimo
  if (password.length < 8) {
    errors.push("Senha deve ter pelo menos 8 caracteres");
  }
  
  // Verificar letra maiúscula
  if (!/[A-Z]/.test(password)) {
    errors.push("Senha deve conter pelo menos uma letra maiúscula");
  }
  
  // Verificar letra minúscula
  if (!/[a-z]/.test(password)) {
    errors.push("Senha deve conter pelo menos uma letra minúscula");
  }
  
  // Verificar número
  if (!/\d/.test(password)) {
    errors.push("Senha deve conter pelo menos um número");
  }
  
  // Verificar símbolo especial
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    errors.push("Senha deve conter pelo menos um símbolo (!@#$%^&*...)");
  }
  
  // Calcular força da senha
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) score++;
  if (password.length >= 12) score++;
  if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?].*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) score++;
  
  let strength: 'weak' | 'medium' | 'strong' | 'very-strong';
  if (score <= 3) strength = 'weak';
  else if (score <= 5) strength = 'medium';
  else if (score <= 6) strength = 'strong';
  else strength = 'very-strong';
  
  return {
    isValid: errors.length === 0,
    errors,
    strength
  };
};

export const getPasswordStrengthColor = (strength: string): string => {
  switch (strength) {
    case 'weak': return '#ef4444'; // red-500
    case 'medium': return '#f59e0b'; // amber-500
    case 'strong': return '#10b981'; // emerald-500
    case 'very-strong': return '#059669'; // emerald-600
    default: return '#6b7280'; // neutral-500
  }
};

export const getPasswordStrengthText = (strength: string): string => {
  switch (strength) {
    case 'weak': return 'Fraca';
    case 'medium': return 'Média';
    case 'strong': return 'Forte';
    case 'very-strong': return 'Muito Forte';
    default: return 'Desconhecida';
  }
};

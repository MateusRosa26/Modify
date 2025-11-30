// =====================================================
// FUNÇÕES DE FORMATAÇÃO DE VALORES
// =====================================================

/**
 * Formata um número com separador de milhar (ponto) e duas casas decimais
 * Exemplo: 1000 -> "1.000,00"
 */
export const formatCurrency = (value: number | string): string => {
  const numValue = typeof value === 'string' ? parseFloat(value) : value;
  
  if (isNaN(numValue) || numValue === 0) {
    return '0,00';
  }
  
  return numValue.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

/**
 * Formata um número com separador de milhar (ponto) sem casas decimais
 * Exemplo: 1000 -> "1.000"
 */
export const formatNumber = (value: number | string): string => {
  const numValue = typeof value === 'string' ? parseFloat(value) : value;
  
  if (isNaN(numValue) || numValue === 0) {
    return '0';
  }
  
  return numValue.toLocaleString('pt-BR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
};

/**
 * Converte um valor formatado (1.000,00) de volta para número
 * Exemplo: "1.000,00" -> 1000.00
 */
export const parseFormattedValue = (formattedValue: string): number => {
  if (!formattedValue || formattedValue.trim() === '') {
    return 0;
  }
  
  // Remove pontos (separador de milhar) e substitui vírgula por ponto
  const cleaned = formattedValue.replace(/\./g, '').replace(',', '.');
  const parsed = parseFloat(cleaned);
  
  return isNaN(parsed) ? 0 : parsed;
};

/**
 * Formata um valor monetário durante a digitação
 * Remove caracteres não numéricos e formata automaticamente
 */
export const formatCurrencyInput = (value: string): string => {
  // Remove tudo que não é número
  const numbers = value.replace(/\D/g, '');
  
  if (numbers === '') return '0,00';
  
  // Converte para centavos
  const cents = parseInt(numbers);
  const amount = cents / 100;
  
  // Formata com separador de milhar e duas casas decimais
  return amount.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};


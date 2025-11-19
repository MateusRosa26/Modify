/**
 * Formata o nome do usuário a partir do email
 * Exemplo: "user@modify.com" -> "User Modify"
 * @param email - Email do usuário
 * @returns Nome formatado
 */
export function formatUserNameFromEmail(email: string | null | undefined): string {
  if (!email) return "Cliente";
  
  const parts = email.split('@');
  if (parts.length !== 2) return "Cliente";
  
  const username = parts[0];
  const domain = parts[1].split('.')[0]; // Pega apenas a parte antes do primeiro ponto
  
  // Capitalizar primeira letra de cada palavra
  const capitalize = (str: string) => {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };
  
  const formattedUsername = capitalize(username);
  const formattedDomain = capitalize(domain);
  
  return `${formattedUsername} ${formattedDomain}`;
}

/**
 * Obtém o nome completo do usuário a partir de first_name, last_name ou email
 * @param firstName - Primeiro nome
 * @param lastName - Sobrenome
 * @param email - Email do usuário
 * @returns Nome completo formatado
 */
export function getUserDisplayName(
  firstName?: string | null,
  lastName?: string | null,
  email?: string | null
): string {
  // Normalizar strings vazias para null
  const normalizedFirstName = firstName && firstName.trim() ? firstName.trim() : null;
  const normalizedLastName = lastName && lastName.trim() ? lastName.trim() : null;
  const normalizedEmail = email && email.trim() ? email.trim() : null;
  
  // Primeiro tenta usar first_name + last_name
  if (normalizedFirstName || normalizedLastName) {
    const fullName = `${normalizedFirstName || ""} ${normalizedLastName || ""}`.trim();
    if (fullName) return fullName;
  }
  
  // Se não tiver nome, tenta extrair do email
  if (normalizedEmail) {
    return formatUserNameFromEmail(normalizedEmail);
  }
  
  // Fallback
  return "Cliente";
}

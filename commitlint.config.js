module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'type-enum': [
      2,
      'always',
      [
        'feat',      // Nova funcionalidade
        'fix',       // Correção de bug
        'docs',      // Documentação
        'style',     // Mudanças de estilo/formatação (Tailwind, CSS)
        'refactor',  // Refatoração de código
        'perf',      // Melhorias de performance
        'test',      // Adição/correção de testes
        'chore',     // Tarefas de build, configuração
        'ci',        // Mudanças no CI/CD
        'build',     // Mudanças no sistema de build
        'revert',    // Reverter commits
      ],
    ],
    'scope-enum': [
      2,
      'always',
      [
        'web',           // App web (Next.js)
        'mobile',        // App mobile (React Native)
        'backend',       // API Node.js
        'ui',            // Componentes UI compartilhados
        'utils',         // Utilities compartilhadas
        'auth',          // Autenticação
        'products',      // Funcionalidades de produtos
        'orders',        // Sistema de pedidos
        'chat',          // Chat/mensagens
        'payments',      // Pagamentos
        'profile',       // Perfis de usuário
        'search',        // Busca e filtros
        'upcycling',     // Funcionalidades sustentáveis
        'delivery',      // Logística e entrega
        'rating',        // Sistema de avaliações
        'notifications', // Notificações
        'admin',         // Painel administrativo
        'ci',            // CI/CD
        'docs',          // Documentação
        'config',        // Configurações
      ],
    ],
    'subject-case': [2, 'always', 'lower-case'],
    'subject-empty': [2, 'never'],
    'subject-full-stop': [2, 'never', '.'],
    'header-max-length': [2, 'always', 100],
  },
}; 
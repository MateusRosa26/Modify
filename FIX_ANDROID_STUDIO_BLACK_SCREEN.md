# Solução para Tela Preta no Android Studio

## Problema
Android Studio abre apenas com tela preta e não inicializa corretamente.

## Soluções (da mais simples para a mais complexa)

### 1. 🔥 **Solução Rápida: Limpar Cache e Configurações** (Mais Comum)

1. Feche completamente o Android Studio (verifique no Gerenciador de Tarefas)
2. Pressione `Win + R` e digite: `%USERPROFILE%`
3. Delete ou renomeie as seguintes pastas:
   - `.android`
   - `.AndroidStudio*` (exemplo: `.AndroidStudio2023.1` ou `.AndroidStudio2024.1`)
4. Reinicie o Android Studio

**Nota:** Isso vai resetar suas configurações, mas geralmente resolve o problema.

---

### 2. **Desabilitar Aceleração de Hardware** (Problemas de GPU)

Se a solução 1 não funcionar:

1. Feche o Android Studio completamente
2. Navegue até a pasta de configurações do Android Studio:
   - `C:\Users\[SeuUsuário]\.AndroidStudio[versão]\config`
   - Ou via `%USERPROFILE%\.AndroidStudio[versão]\config`
3. Abra o arquivo `studio64.vmoptions` (ou `studio.vmoptions`)
4. Adicione estas linhas no final do arquivo:
   ```
   -Dsun.java2d.opengl=false
   -Dsun.java2d.d3d=false
   ```
5. Salve e reinicie o Android Studio

---

### 3. **Verificar/Ajustar Memória Heap**

No mesmo arquivo `studio64.vmoptions` mencionado acima, verifique:

```
-Xmx2048m
```

Se estiver muito alto para seu sistema, tente:
```
-Xmx1024m
```

---

### 4. **Verificar JDK/JAVA_HOME**

1. Verifique se o JDK está instalado corretamente
2. Verifique a variável de ambiente `JAVA_HOME`:
   - Pressione `Win + X` → "Sistema" → "Configurações avançadas do sistema"
   - Clique em "Variáveis de Ambiente"
   - Verifique se `JAVA_HOME` aponta para o JDK correto
   - Android Studio geralmente requer JDK 11 ou superior

---

### 5. **Executar como Administrador**

1. Clique com botão direito no ícone do Android Studio
2. Selecione "Executar como administrador"
3. Tente abrir novamente

---

### 6. **Reinstalar Android Studio** (Último Recurso)

Se nada funcionar:
1. Desinstale o Android Studio via Painel de Controle
2. Delete as pastas mencionadas na Solução 1
3. Baixe e instale a versão mais recente do site oficial
4. Durante a instalação, certifique-se de instalar também o SDK do Android

---

## Dicas Adicionais

- **Verifique o Gerenciador de Tarefas**: Certifique-se de que nenhum processo do Android Studio está rodando em background
- **Antivírus**: Alguns antivírus podem interferir. Tente adicionar uma exceção temporariamente
- **Atualizações do Windows**: Certifique-se de que o Windows está atualizado

## Ordem Recomendada de Tentativas

1. ✅ Solução 1 (limpar cache) - resolve 80% dos casos
2. ✅ Solução 2 (aceleração de hardware) - resolve a maioria dos casos restantes
3. ✅ Solução 4 (JAVA_HOME) - se as anteriores não funcionarem
4. ✅ Solução 5 (administrador) - teste rápido
5. ✅ Solução 6 (reinstalar) - último recurso


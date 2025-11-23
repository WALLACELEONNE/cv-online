# 🔧 Guia Rápido de Resolução de Problemas

## Problema Resolvido: "Missing Publishable Key"

### O que foi corrigido:
1. ✅ Adicionado `app.config.js` para carregar `.env.local`
2. ✅ Instalado `dotenv` para processar variáveis de ambiente
3. ✅ Atualizado `_layout.tsx` para usar `Constants.expoConfig.extra`

### Próximos passos:

**1. Reinicie AMBOS os servidores:**

```bash
# Terminal 1 - Convex (CTRL+C e reinicie)
npx convex dev

# Terminal 2 - Expo (CTRL+C e reinicie)
npx expo start -c
```

**2. Verifique o `.env.local`:**

Certifique-se de que o arquivo existe e contém:
```env
EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...SUA_CHAVE_AQUI
```

**3. Se o erro persistir:**

Tente limpar o cache do Expo:
```bash
npx expo start -c --clear
```

---

## Erros Comuns e Soluções

### ❌ "useSignIn can only be used within <ClerkProvider>"
**Solução:** Reiniciar o servidor Expo com `npx expo start -c`

### ❌ "Route _./_layout.tsx is missing default export"
**Solução:** Este erro foi corrigido automaticamente. Reinicie o servidor.

### ❌ "Could not find public function for 'users:getCurrentUser'"
**Solução:** Aguarde o `npx convex dev` sincronizar (veja "✓" no terminal)

### ❌ App trava na tela branca
**Solução:** 
1. Feche o app no simulador
2. Aperte 'r' no terminal do Expo para recarregar
3. Se não funcionar, reinicie o simulador

---

## Checklist de Verificação

Antes de testar:
- [ ] `.env.local` existe e tem a chave do Clerk
- [ ] `npx convex dev` está rodando e mostrou "✓ Deployed"
- [ ] `npx expo start -c` está rodando sem erros
- [ ] Você apertou 'r' para recarregar após reiniciar servidores

---

## Status Atual

✅ Backend configurado com multi-tenancy
✅ Clerk integrado no frontend
✅ Variáveis de ambiente configuradas
⏳ Aguardando reinício dos servidores

**Após reiniciar, o app deve funcionar!**

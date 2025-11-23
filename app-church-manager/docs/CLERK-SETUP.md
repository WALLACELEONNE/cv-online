# 🔐 Setup de Autenticação com Clerk

## Passo 1: Criar Conta no Clerk

1. Acesse [https://dashboard.clerk.com/sign-up](https://dashboard.clerk.com/sign-up)
2. Crie uma conta gratuita
3. Crie uma nova aplicação chamada "Church Manager"
4. Selecione **React Native (Expo)** como framework

## Passo 2: Obter Chaves de API

1. No Dashboard do Clerk, vá para **API Keys**
2. Copie as seguintes chaves:
   - `Publishable key` (começa com `pk_test_...`)
   - `Secret key` (começa com `sk_test_...`)

## Passo 3: Configurar Variáveis de Ambiente

1. Copie o arquivo `.env.local.example` para `.env.local`:
   ```bash
   copy .env.local.example .env.local
   ```

2. Edite `.env.local` e preencha as chaves:
   ```env
   EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_SUA_CHAVE_AQUI
   CLERK_SECRET_KEY=sk_test_SUA_CHAVE_SECRETA_AQUI
   ```

## Passo 4: Configurar Métodos de Autenticação

No Clerk Dashboard:

1. Vá para **User & Authentication** → **Email, Phone, Username**
2. Habilite apenas **Email address**
3. Em **Verification methods**, selecione **Email verification code**
4. Desabilite password (vamos usar email code/magic link)

## Passo 5: Configurar Webhook para Convex

1. No Clerk Dashboard, vá para **Webhooks**
2. Clique em **Add Endpoint**
3. URL: `https://SEU_DEPLOYMENT.convex.cloud/clerk-webhook`
   - Obtenha a URL do seu deployment em `npx convex dev`
4. Selecione os eventos:
   - ✅ `user.created`
   - ✅ `user.updated`
   - ✅ `user.deleted`
5. Copie o **Signing Secret** (`whsec_...`)
6. Adicione ao `.env.local`:
   ```env
   CLERK_WEBHOOK_SECRET=whsec_...
   ```

## Passo 6: Reiniciar Servidores

```bash
# Terminal 1: Reiniciar Convex
npx convex dev

# Terminal 2: Reiniciar Expo
npx expo start -c
```

## Passo 7: Testar Autenticação

1. Abra o app no simulador
2. Digite seu email na tela de login
3. Você receberá um código de 6 dígitos por email
4. Digite o código
5. Se for primeira vez, será redirecionado para onboarding
6. Crie sua organização (igreja)
7. Pronto! Você está autenticado

## Troubleshooting

### Erro: "Invalid publishable key"
- Certifique-se de copiar a chave correta do Clerk Dashboard
- Chave de publicação começa com `pk_test_`
- Reinicie `npx expo start -c`

### Erro: "getUserIdentity is undefined"
- Certifique-se de que `@clerk/clerk-expo` está instalado
- Execute: `npm install @clerk/clerk-expo expo-secure-store`
- Reinicie o Expo

### Email de verificação não chega
- Verifique spam
- No Clerk Dashboard, vá para **Testing** e use o email de teste
- Em desenvolvimento, os códigos aparecem no Dashboard

### Erro: "Organization not found"
- Complete o onboarding criando sua organização
- Se erro persistir, limpe o app: Settings → Clear App Data

## Próximos Passos

Após autenticação funcionar:

- [ ] Criar webhook handler no Convex
- [ ] Implementar tela de onboarding
- [ ] Adicionar switcher de organizações (multi-org)
- [ ] Implementar convites para usuários
- [ ] Configurar roles e permissões

## Recursos

- [Clerk Docs - Expo](https://clerk.com/docs/quickstarts/expo)
- [Convex + Clerk Integration](https://docs.convex.dev/auth/clerk)
- [Dashboard Clerk](https://dashboard.clerk.com)

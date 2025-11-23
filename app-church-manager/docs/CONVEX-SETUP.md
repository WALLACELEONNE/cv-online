# 🔧 Configuração do Ambiente Convex

## ⚠️ IMPORTANTE: Processo Obrigatório

Para que o aplicativo funcione corretamente, você **SEMPRE** precisa ter **DOIS** processos rodando simultaneamente:

### 1️⃣ Expo Development Server
```bash
npx expo start -c
```
**O que faz:** Compila e serve o app React Native para o emulador/dispositivo.

### 2️⃣ Convex Development Sync (OBRIGATÓRIO)
```bash
npx convex dev
```
**O que faz:**
- Monitora mudanças nos arquivos `convex/*.ts`
- Sincroniza automaticamente com o servidor na nuvem (`wry-lemming-366.convex.cloud`)
- Regenera os tipos TypeScript (`_generated/api.d.ts`)

---

## 🚨 Problema Resolvido Nesta Sessão

**Sintoma:** Erro `Could not find public function for 'events:getById'`

**Causa Raiz:** O processo `npx convex dev` não estava rodando.

**Solução Implementada:**
1. Iniciei automaticamente `npx convex dev` em uma nova janela de terminal via PowerShell.
2. Aguardei 15 segundos para sincronização inicial.
3. Verificado: TypeScript agora está sem erros.

---

## ✅ Funcionalidades Implementadas

### 1. **Upload de Imagens em Eventos**
   - Hook `useImagePicker` para seleção e redimensionamento automático (16:9, max 1200px)
   - Compressão JPEG 80%
   - Upload direto para Convex Storage
   - Exibição de imagem ou placeholder dinâmico na lista

### 2. **Edição de Eventos**
   - Nova tela: `app/edit-event.tsx`
   - Backend: `convex/events.ts` com `getById` e `update`
   - Suporte para atualização de imagem
   - Navegação via clique no card ou botão "Editar Evento"

### 3. **Máscaras de Entrada**
   - Componente `MaskedInput` para telefone, data e hora
   - Validação e conversão automática em `lib/mask-utils.ts`
   - Aplicado em: `add-member`, `new-event`, `new-appointment`

### 4. **Detalhes de Agendamentos**
   - Tela `app/appointment-details.tsx`
   - Formatação de data, hora e status
   - Navegação via clique na lista

---

## 🛠️ Script de Verificação

Execute sempre que suspeitar de problemas:
```bash
node scripts/check-setup.js
```

Ele verifica:
- ✅ Node modules instalados
- ✅ Estrutura da pasta `convex/`
- ✅ API TypeScript gerada
- ✅ Módulo `storage` presente
- ✅ Zero erros de TypeScript

---

## 📝 Próximos Passos

1. **Teste a edição de eventos:**
   - Abra o app
   - Navegue para "Agenda" → "Eventos"
   - Clique em qualquer evento
   - Verifique se abre a tela de edição sem erros

2. **Mantenha os dois processos rodando:**
   - Se fechar o terminal, reinicie ambos (`npx expo start -c` e `npx convex dev`)

3. **Em caso de erros futuros:**
   - Execute `node scripts/check-setup.js`
   - Verifique se `npx convex dev` está rodando
   - Se necessário, rode `npx convex codegen` para forçar regeneração

---

## 🎯 Resumo da Arquitetura

```
Frontend (React Native)
  ↓ useQuery(api.events.getById)
  ↓
Convex _generated/api.d.ts (tipos locais)
  ↓
Convex Cloud (wry-lemming-366)
  ↓ executa
convex/events.ts → getById query
  ↓ retorna
Data → Frontend
```

**Sem `npx convex dev` rodando:** Os arquivos `convex/*.ts` não são enviados para a nuvem, causando erros de "function not found".

---

Criado em: 2025-11-21

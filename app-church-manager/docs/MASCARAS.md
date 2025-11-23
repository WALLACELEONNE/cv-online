# Sistema de Máscaras de Entrada

## 📋 Visão Geral

Este documento descreve o sistema de máscaras de entrada implementado no app de gerenciamento de igreja para garantir consistência e validação de dados.

## 🎯 Objetivo

Substituir placeholders simples por máscaras de entrada que:
- Formatam automaticamente os dados enquanto o usuário digita
- Validam os dados antes de salvar
- Garantem consistência no banco de dados
- Melhoram a UX com feedback visual

## 🛠️ Componentes Implementados

### 1. MaskedInput Component
**Localização:** `components/ui/MaskedInput.tsx`

Componente reutilizável que fornece máscaras predefinidas para:

#### Máscaras Disponíveis:
- **phone**: `(00) 00000-0000` - Telefone brasileiro com DDD
- **date**: `DD/MM/AAAA` - Data no formato brasileiro
- **time**: `HH:MM` - Hora no formato 24h

#### Uso:
```tsx
<MaskedInput
    label="Telefone"
    placeholder="(00) 00000-0000"
    value={phone}
    onChangeText={(masked, unmasked) => setPhone(unmasked)}
    maskType="phone"
    keyboardType="phone-pad"
/>
```

**Nota:** O componente retorna dois valores:
- `masked`: Valor formatado com a máscara (ex: "(11) 98765-4321")
- `unmasked`: Valor sem a máscara (ex: "11987654321")

Recomenda-se sempre armazenar o valor `unmasked` no estado.

### 2. Mask Utils
**Localização:** `lib/mask-utils.ts`

Biblioteca de funções utilitárias para trabalhar com dados mascarados:

#### Funções de Parsing:
- `parseUnmaskedDate(unmaskedDate: string): number | undefined`
  - Converte data DDMMAAAA para timestamp
  - Valida se a data é válida

- `parseUnmaskedTime(unmaskedTime: string): number | undefined`
  - Converte hora HHMM para minutos desde meia-noite
  - Valida se a hora é válida

- `combineDateAndTime(unmaskedDate: string, unmaskedTime: string): number | undefined`
  - Combina data e hora em um único timestamp
  - Usado para criar eventos

#### Funções de Validação:
- `validateBrazilianPhone(unmaskedPhone: string): boolean`
  - Valida telefone brasileiro (10 ou 11 dígitos)
  - Verifica formato do DDD
  - Valida nono dígito para celulares

#### Funções de Formatação:
- `formatPhone(unmaskedPhone: string): string`
- `formatDate(unmaskedDate: string): string`
- `formatTime(unmaskedTime: string): string`

## 📱 Formulários Atualizados

### 1. Add Member (add-member.tsx)

#### Campos com Máscaras:
- **Telefone**: Máscara de telefone brasileiro
  - Aceita fixo (10 dígitos) e celular (11 dígitos)
  - Valida DDD e formato
  
- **Data de Nascimento**: Máscara DD/MM/AAAA
  - Converte para timestamp antes de salvar
  - Valida se a data é real

#### Validações Implementadas:
```typescript
// Validação de telefone
if (phone && !validateBrazilianPhone(phone)) {
    alert("Por favor, insira um telefone válido...");
    return;
}

// Conversão de data
const birthDateTimestamp = birthDate 
    ? parseUnmaskedDate(birthDate) 
    : undefined;
```

### 2. New Event (new-event.tsx)

#### Campos com Máscaras:
- **Data**: Máscara DD/MM/AAAA
- **Hora**: Máscara HH:MM

#### Validações Implementadas:
```typescript
// Validação de data e hora
if (!date || date.length !== 8) {
    alert("Por favor, preencha a data...");
    return;
}

if (!time || time.length !== 4) {
    alert("Por favor, preencha a hora...");
    return;
}

// Combinar data e hora
const timestamp = combineDateAndTime(date, time);
if (!timestamp) {
    alert("Data ou hora inválida...");
    return;
}
```

## 🎨 Benefícios da Implementação

### 1. **Consistência de Dados**
- Todos os telefones armazenados sem formatação: "11987654321"
- Todas as datas armazenadas como timestamps
- Facilita queries e comparações no banco

### 2. **Melhor UX**
- Usuário vê a formatação em tempo real
- Evita erros de digitação
- Feedback visual imediato

### 3. **Validação Automática**
- Verifica se telefone é válido
- Valida se data existe (ex: 31/02 é rejeitado)
- Valida se hora é válida (00:00 a 23:59)

### 4. **Manutenibilidade**
- Funções reutilizáveis
- Fácil adicionar novas máscaras
- Código centralizado

## 🚀 Como Adicionar Novas Máscaras

### 1. Adicionar ao MaskedInput.tsx:
```typescript
export const MASKS = {
    // ... máscaras existentes
    cpf: [
        /\d/, /\d/, /\d/, '.', 
        /\d/, /\d/, /\d/, '.', 
        /\d/, /\d/, /\d/, '-', 
        /\d/, /\d/
    ] as Mask,
};
```

### 2. Criar funções de validação em mask-utils.ts:
```typescript
export function validateBrazilianCPF(unmaskedCPF: string): boolean {
    // Implementar validação
    return true;
}
```

### 3. Usar no formulário:
```typescript
<MaskedInput
    label="CPF"
    value={cpf}
    onChangeText={(masked, unmasked) => setCpf(unmasked)}
    maskType="cpf"
/>
```

## 📝 Exemplos de Uso

### Telefone:
```typescript
// Input: usuário digita "11987654321"
// Display: "(11) 98765-4321"
// Stored: "11987654321"
```

### Data:
```typescript
// Input: usuário digita "25111990"
// Display: "25/11/1990"
// Stored: timestamp equivalente a 25/11/1990
```

### Hora:
```typescript
// Input: usuário digita "1430"
// Display: "14:30"
// Combined with date: timestamp com data e hora exata
```

## ⚠️ Considerações Importantes

1. **Sempre armazene o valor `unmasked`** no estado do componente
2. **Sempre valide antes de salvar** usando as funções utilitárias
3. **Use keyboardType apropriado**:
   - `phone-pad` para telefones
   - `numeric` para datas e horas
4. **Forneça feedback claro** ao usuário em caso de erro

## 🔄 Próximos Passos Sugeridos

1. **Adicionar máscaras para**:
   - CPF
   - CEP
   - RG
   
2. **Melhorar validações**:
   - Adicionar validação de email
   - Validação de idade mínima
   
3. **Internacionalização**:
   - Suportar diferentes formatos de telefone
   - Formatos de data regional

## 📚 Referências

- [react-native-mask-input](https://github.com/CaioQuirinoMedeiros/react-native-mask-input) - Biblioteca usada
- Documentação do componente MaskedInput
- Documentação das funções utilitárias

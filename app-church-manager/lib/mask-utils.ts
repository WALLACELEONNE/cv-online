/**
 * Utilitários para trabalhar com dados mascarados
 */

/**
 * Converte uma data no formato DDMMAAAA (sem máscara) para timestamp
 * @param unmaskedDate - Data no formato DDMMAAAA (ex: "25111990")
 * @returns Timestamp em milissegundos ou undefined se inválido
 */
export function parseUnmaskedDate(unmaskedDate: string): number | undefined {
    if (!unmaskedDate || unmaskedDate.length !== 8) {
        return undefined;
    }

    const day = parseInt(unmaskedDate.substring(0, 2), 10);
    const month = parseInt(unmaskedDate.substring(2, 4), 10);
    const year = parseInt(unmaskedDate.substring(4, 8), 10);

    // Validação básica
    if (day < 1 || day > 31 || month < 1 || month > 12 || year < 1900) {
        return undefined;
    }

    const date = new Date(year, month - 1, day);

    // Verifica se a data é válida (ex: 31/02 seria inválido)
    if (date.getDate() !== day || date.getMonth() !== month - 1) {
        return undefined;
    }

    return date.getTime();
}

/**
 * Converte uma hora no formato HHMM (sem máscara) para minutos desde meia-noite
 * @param unmaskedTime - Hora no formato HHMM (ex: "1430" para 14:30)
 * @returns Minutos desde meia-noite ou undefined se inválido
 */
export function parseUnmaskedTime(unmaskedTime: string): number | undefined {
    if (!unmaskedTime || unmaskedTime.length !== 4) {
        return undefined;
    }

    const hours = parseInt(unmaskedTime.substring(0, 2), 10);
    const minutes = parseInt(unmaskedTime.substring(2, 4), 10);

    // Validação
    if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
        return undefined;
    }

    return hours * 60 + minutes;
}

/**
 * Combina data e hora não mascaradas em um timestamp
 * @param unmaskedDate - Data no formato DDMMAAAA
 * @param unmaskedTime - Hora no formato HHMM
 * @returns Timestamp em milissegundos ou undefined se inválido
 */
export function combineDateAndTime(
    unmaskedDate: string,
    unmaskedTime: string
): number | undefined {
    const dateTimestamp = parseUnmaskedDate(unmaskedDate);
    const timeMinutes = parseUnmaskedTime(unmaskedTime);

    if (!dateTimestamp || timeMinutes === undefined) {
        return undefined;
    }

    const date = new Date(dateTimestamp);
    const hours = Math.floor(timeMinutes / 60);
    const minutes = timeMinutes % 60;

    date.setHours(hours, minutes, 0, 0);

    return date.getTime();
}

/**
 * Valida um telefone brasileiro (sem máscara)
 * @param unmaskedPhone - Telefone no formato sem máscara (10 ou 11 dígitos)
 * @returns true se válido, false caso contrário
 */
export function validateBrazilianPhone(unmaskedPhone: string): boolean {
    // Deve ter 10 (fixo) ou 11 (celular) dígitos
    if (!unmaskedPhone || (unmaskedPhone.length !== 10 && unmaskedPhone.length !== 11)) {
        return false;
    }

    // DDD deve começar com 1-9
    const ddd = parseInt(unmaskedPhone.substring(0, 2), 10);
    if (ddd < 11 || ddd > 99) {
        return false;
    }

    // Se tiver 11 dígitos, o terceiro deve ser 9 (celular)
    if (unmaskedPhone.length === 11 && unmaskedPhone[2] !== '9') {
        return false;
    }

    return true;
}

/**
 * Formata um telefone não mascarado para exibição
 * @param unmaskedPhone - Telefone sem máscara
 * @returns Telefone formatado (ex: "(11) 98765-4321")
 */
export function formatPhone(unmaskedPhone: string): string {
    if (!unmaskedPhone) return '';

    if (unmaskedPhone.length === 11) {
        // Celular: (XX) 9XXXX-XXXX
        return `(${unmaskedPhone.substring(0, 2)}) ${unmaskedPhone.substring(
            2,
            7
        )}-${unmaskedPhone.substring(7, 11)}`;
    } else if (unmaskedPhone.length === 10) {
        // Fixo: (XX) XXXX-XXXX
        return `(${unmaskedPhone.substring(0, 2)}) ${unmaskedPhone.substring(
            2,
            6
        )}-${unmaskedPhone.substring(6, 10)}`;
    }

    return unmaskedPhone;
}

/**
 * Formata uma data não mascarada para exibição
 * @param unmaskedDate - Data no formato DDMMAAAA
 * @returns Data formatada (ex: "25/11/1990")
 */
export function formatDate(unmaskedDate: string): string {
    if (!unmaskedDate || unmaskedDate.length !== 8) return unmaskedDate;

    return `${unmaskedDate.substring(0, 2)}/${unmaskedDate.substring(
        2,
        4
    )}/${unmaskedDate.substring(4, 8)}`;
}

/**
 * Formata uma hora não mascarada para exibição
 * @param unmaskedTime - Hora no formato HHMM
 * @returns Hora formatada (ex: "14:30")
 */
export function formatTime(unmaskedTime: string): string {
    if (!unmaskedTime || unmaskedTime.length !== 4) return unmaskedTime;

    return `${unmaskedTime.substring(0, 2)}:${unmaskedTime.substring(2, 4)}`;
}

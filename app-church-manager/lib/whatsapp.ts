import { Alert, Linking } from 'react-native';

/**
 * Formata um número de telefone para o formato do WhatsApp
 * Remove caracteres especiais e adiciona código do país
 */
export function formatWhatsAppNumber(phone: string): string {
    // Remove todos os caracteres não numéricos
    const cleaned = phone.replace(/\D/g, '');

    // Se já tem código do país (55), retorna
    if (cleaned.startsWith('55') && cleaned.length >= 12) {
        return cleaned;
    }

    // Adiciona código do Brasil (55)
    return `55${cleaned}`;
}

/**
 * Abre o WhatsApp com um número específico
 * @param phone - Número de telefone (pode estar formatado ou não)
 * @param message - Mensagem inicial opcional
 */
export async function openWhatsApp(phone: string, message?: string): Promise<void> {
    try {
        const whatsappNumber = formatWhatsAppNumber(phone);
        const encodedMessage = message ? encodeURIComponent(message) : '';
        const url = `whatsapp://send?phone=${whatsappNumber}${message ? `&text=${encodedMessage}` : ''}`;

        // Verifica se o WhatsApp está instalado
        const canOpen = await Linking.canOpenURL(url);

        if (canOpen) {
            await Linking.openURL(url);
        } else {
            // Se não tiver WhatsApp instalado, tenta abrir via web
            const webUrl = `https://wa.me/${whatsappNumber}${message ? `?text=${encodedMessage}` : ''}`;
            await Linking.openURL(webUrl);
        }
    } catch (error) {
        console.error('Erro ao abrir WhatsApp:', error);
        Alert.alert(
            'Erro',
            'Não foi possível abrir o WhatsApp. Verifique se o aplicativo está instalado.'
        );
    }
}

/**
 * Formata número para exibição visual
 */
export function formatPhoneDisplay(phone: string): string {
    const cleaned = phone.replace(/\D/g, '');

    // Formato: (XX) XXXXX-XXXX
    if (cleaned.length === 11) {
        return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 7)}-${cleaned.slice(7)}`;
    }

    // Formato: (XX) XXXX-XXXX
    if (cleaned.length === 10) {
        return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 6)}-${cleaned.slice(6)}`;
    }

    return phone;
}

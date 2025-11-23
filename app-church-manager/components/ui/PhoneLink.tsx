import { formatPhoneDisplay, openWhatsApp } from '@/lib/whatsapp';
import { MessageCircle } from 'lucide-react-native';
import { Text, TouchableOpacity, View } from 'react-native';

interface PhoneLinkProps {
    phone: string;
    message?: string;
    variant?: 'default' | 'inline';
    showIcon?: boolean;
}

/**
 * Componente que exibe um número de telefone clicável
 * que abre o WhatsApp quando tocado
 */
export function PhoneLink({ phone, message, variant = 'default', showIcon = true }: PhoneLinkProps) {
    if (!phone) return null;

    const formattedPhone = formatPhoneDisplay(phone);

    const handlePress = () => {
        openWhatsApp(phone, message);
    };

    if (variant === 'inline') {
        return (
            <TouchableOpacity onPress={handlePress} className="flex-row items-center">
                <Text className="text-primary font-medium">{formattedPhone}</Text>
            </TouchableOpacity>
        );
    }

    return (
        <TouchableOpacity
            onPress={handlePress}
            className="flex-row items-center space-x-2 bg-green-500/10 border border-green-500/30 rounded-xl px-4 py-3"
        >
            {showIcon && <MessageCircle size={20} color="#10b981" />}
            <View className="flex-1">
                <Text className="text-green-500 font-medium">{formattedPhone}</Text>
                <Text className="text-green-500/60 text-xs">Toque para abrir no WhatsApp</Text>
            </View>
        </TouchableOpacity>
    );
}

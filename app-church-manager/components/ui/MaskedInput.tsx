import { cn } from '@/lib/utils';
import { useState } from 'react';
import { Text, View } from 'react-native';
import MaskInput, { Mask } from 'react-native-mask-input';

// Máscaras predefinidas
export const MASKS = {
    phone: [
        '(',
        /\d/,
        /\d/,
        ')',
        ' ',
        /\d/,
        /\d/,
        /\d/,
        /\d/,
        /\d/,
        '-',
        /\d/,
        /\d/,
        /\d/,
        /\d/,
    ] as Mask,
    date: [
        /\d/,
        /\d/,
        '/',
        /\d/,
        /\d/,
        '/',
        /\d/,
        /\d/,
        /\d/,
        /\d/,
    ] as Mask,
    time: [
        /\d/,
        /\d/,
        ':',
        /\d/,
        /\d/,
    ] as Mask,
};

interface MaskedInputProps {
    label?: string;
    error?: string;
    containerClassName?: string;
    icon?: React.ReactNode;
    placeholder?: string;
    value: string;
    onChangeText: (text: string, unmasked: string) => void;
    maskType?: keyof typeof MASKS;
    customMask?: Mask;
    className?: string;
    keyboardType?: 'default' | 'numeric' | 'phone-pad' | 'email-address';
}

export function MaskedInput({
    className,
    containerClassName,
    label,
    error,
    icon,
    placeholder,
    value,
    onChangeText,
    maskType,
    customMask,
    keyboardType = 'default',
}: MaskedInputProps) {
    const [isFocused, setIsFocused] = useState(false);

    // Determina qual máscara usar
    const mask = customMask || (maskType ? MASKS[maskType] : undefined);

    return (
        <View className={cn('w-full space-y-2', containerClassName)}>
            {label && (
                <Text className="text-muted text-sm font-medium ml-1">
                    {label}
                </Text>
            )}
            <View
                className={cn(
                    'w-full h-14 px-4 bg-surface rounded-xl border border-border flex-row items-center space-x-3',
                    isFocused && 'border-primary',
                    error && 'border-red-500',
                    className
                )}
            >
                {icon && <View className="mr-2">{icon}</View>}
                <MaskInput
                    className="flex-1 text-white text-base h-full"
                    placeholderTextColor="#666"
                    placeholder={placeholder}
                    value={value}
                    onChangeText={(masked, unmasked) => {
                        onChangeText(masked, unmasked);
                    }}
                    mask={mask}
                    keyboardType={keyboardType}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                />
            </View>
            {error && (
                <Text className="text-red-500 text-xs ml-1">{error}</Text>
            )}
        </View>
    );
}

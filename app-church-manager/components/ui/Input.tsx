import { cn } from '@/lib/utils';
import { useState } from 'react';
import { Text, TextInput, TextInputProps, View } from 'react-native';

interface InputProps extends TextInputProps {
    label?: string;
    error?: string;
    containerClassName?: string;
    icon?: React.ReactNode;
}

export function Input({
    className,
    containerClassName,
    label,
    error,
    icon,
    onFocus,
    onBlur,
    ...props
}: InputProps) {
    const [isFocused, setIsFocused] = useState(false);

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
                <TextInput
                    className="flex-1 text-white text-base h-full placeholder:text-muted/50"
                    placeholderTextColor="#666"
                    onFocus={(e) => {
                        setIsFocused(true);
                        onFocus?.(e);
                    }}
                    onBlur={(e) => {
                        setIsFocused(false);
                        onBlur?.(e);
                    }}
                    {...props}
                />
            </View>
            {error && (
                <Text className="text-red-500 text-xs ml-1">{error}</Text>
            )}
        </View>
    );
}

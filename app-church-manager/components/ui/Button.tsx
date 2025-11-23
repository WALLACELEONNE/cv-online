import { cn } from '@/lib/utils';
import { ActivityIndicator, Text, TouchableOpacity } from 'react-native';

interface ButtonProps extends React.ComponentProps<typeof TouchableOpacity> {
    variant?: 'default' | 'outline' | 'ghost' | 'link';
    size?: 'default' | 'sm' | 'lg' | 'icon';
    children: React.ReactNode;
    isLoading?: boolean;
    className?: string;
    textClassName?: string;
}

export function Button({
    className,
    variant = 'default',
    size = 'default',
    children,
    isLoading,
    textClassName,
    disabled,
    ...props
}: ButtonProps) {
    return (
        <TouchableOpacity
            activeOpacity={0.7}
            className={cn(
                'flex-row items-center justify-center rounded-xl',
                {
                    'bg-primary': variant === 'default',
                    'bg-transparent border border-border': variant === 'outline',
                    'bg-transparent': variant === 'ghost',
                    'h-12 px-4 py-2': size === 'default',
                    'h-9 px-3': size === 'sm',
                    'h-14 px-8': size === 'lg',
                    'h-10 w-10': size === 'icon',
                    'opacity-50': disabled || isLoading,
                },
                className
            )}
            disabled={disabled || isLoading}
            {...props}
        >
            {isLoading ? (
                <ActivityIndicator color={variant === 'default' ? '#000' : '#CCFF00'} />
            ) : (
                <Text
                    className={cn(
                        'font-bold text-base',
                        {
                            'text-primary-foreground': variant === 'default',
                            'text-white': variant === 'outline' || variant === 'ghost',
                            'text-primary underline': variant === 'link',
                        },
                        textClassName
                    )}
                >
                    {children}
                </Text>
            )}
        </TouchableOpacity>
    );
}

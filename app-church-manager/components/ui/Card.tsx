import { cn } from '@/lib/utils';
import { View, ViewProps } from 'react-native';

export function Card({ className, children, ...props }: ViewProps) {
    return (
        <View
            className={cn('bg-surface p-4 rounded-2xl border border-border', className)}
            {...props}
        >
            {children}
        </View>
    );
}

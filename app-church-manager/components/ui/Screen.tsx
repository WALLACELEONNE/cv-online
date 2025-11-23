import { cn } from '@/lib/utils';
import { StatusBar } from 'expo-status-bar';
import { View, ViewProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface ScreenProps extends ViewProps {
    safeArea?: boolean;
}

export function Screen({ children, className, safeArea = true, ...props }: ScreenProps) {
    const Container = safeArea ? SafeAreaView : View;

    return (
        <Container className={cn('flex-1 bg-background', className)} {...props}>
            <StatusBar style="light" />
            {children}
        </Container>
    );
}

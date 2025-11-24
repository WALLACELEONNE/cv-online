import { InfiniteMenu } from '@/components/ui/InfiniteMenu';
import { Slot } from 'expo-router';
import { View } from 'react-native';

export default function GroupsLayout() {
    return (
        <View className="flex-1 bg-background">
            <View className="flex-1">
                <Slot />
            </View>
            <InfiniteMenu />
        </View>
    );
}

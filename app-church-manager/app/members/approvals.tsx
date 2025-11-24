import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { api } from '@/convex/_generated/api';
import { useMutation, useQuery } from 'convex/react';
import { router } from 'expo-router';
import { ArrowLeft, Check, X } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, FlatList, Text, TouchableOpacity, View } from 'react-native';

export default function MemberApprovalsScreen() {
    const requests = useQuery(api.registration.listPending) || [];
    const approve = useMutation(api.registration.approve);
    const reject = useMutation(api.registration.reject);

    const [processingId, setProcessingId] = useState<string | null>(null);

    const handleApprove = async (id: string, name: string) => {
        setProcessingId(id);
        try {
            await approve({ id: id as any });
            Alert.alert("Sucesso", `${name} foi aprovado e adicionado aos membros.`);
        } catch (error) {
            Alert.alert("Erro", "Falha ao aprovar solicitação.");
        } finally {
            setProcessingId(null);
        }
    };

    const handleReject = async (id: string) => {
        Alert.alert(
            "Rejeitar",
            "Tem certeza? O cadastro será descartado.",
            [
                { text: "Cancelar", style: "cancel" },
                {
                    text: "Rejeitar",
                    style: "destructive",
                    onPress: async () => {
                        setProcessingId(id);
                        try {
                            await reject({ id: id as any });
                        } catch (error) {
                            Alert.alert("Erro", "Falha ao rejeitar.");
                        } finally {
                            setProcessingId(null);
                        }
                    }
                }
            ]
        );
    };

    return (
        <Screen safeArea>
            <View className="px-6 py-4 flex-row items-center space-x-4 border-b border-border">
                <TouchableOpacity onPress={() => router.back()}>
                    <ArrowLeft color="white" size={24} />
                </TouchableOpacity>
                <Text className="text-white text-xl font-bold">Aprovações Pendentes</Text>
            </View>

            <FlatList
                data={requests}
                keyExtractor={(item) => item._id}
                contentContainerStyle={{ padding: 24 }}
                ListEmptyComponent={
                    <Text className="text-muted text-center mt-12">Nenhuma solicitação pendente.</Text>
                }
                renderItem={({ item }) => (
                    <View className="bg-surface border border-border rounded-xl p-4 mb-4">
                        <View className="mb-4">
                            <Text className="text-white font-bold text-lg">{item.fullName}</Text>
                            {item.email && <Text className="text-muted text-sm">{item.email}</Text>}
                            {item.phone && <Text className="text-muted text-sm">{item.phone}</Text>}
                            <Text className="text-muted text-xs mt-2">
                                Solicitado em: {new Date(item.requestDate).toLocaleDateString()}
                            </Text>
                        </View>

                        <View className="flex-row space-x-3">
                            <Button
                                variant="outline"
                                className="flex-1 border-red-500/50"
                                onPress={() => handleReject(item._id)}
                                disabled={processingId === item._id}
                            >
                                <X size={18} color="#ef4444" />
                                <Text className="text-red-500 font-bold ml-2">Rejeitar</Text>
                            </Button>
                            <Button
                                className="flex-1 bg-green-500"
                                onPress={() => handleApprove(item._id, item.fullName)}
                                isLoading={processingId === item._id}
                            >
                                <Check size={18} color="white" />
                                <Text className="text-white font-bold ml-2">Aprovar</Text>
                            </Button>
                        </View>
                    </View>
                )}
            />
        </Screen>
    );
}

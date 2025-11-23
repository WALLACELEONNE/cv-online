import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Screen } from '@/components/ui/Screen';
import { api } from '@/convex/_generated/api';
import { useMutation, useQuery } from 'convex/react';
import { router } from 'expo-router';
import { ArrowLeft, DollarSign } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';

type PixKeyType = 'cpf' | 'cnpj' | 'email' | 'phone' | 'random';

export default function PaymentSettingsScreen() {
    const paymentSettings = useQuery(api.payments.getPaymentSettings);
    const updateSettings = useMutation(api.payments.updatePaymentSettings);

    const [pixKey, setPixKey] = useState('');
    const [pixKeyType, setPixKeyType] = useState<PixKeyType>('cpf');
    const [pixName, setPixName] = useState('');
    const [loading, setLoading] = useState(false);

    // Carregar dados existentes
    useEffect(() => {
        if (paymentSettings) {
            setPixKey(paymentSettings.pixKey || '');
            setPixKeyType(paymentSettings.pixKeyType || 'cpf');
            setPixName(paymentSettings.pixName || '');
        }
    }, [paymentSettings]);

    const handleSave = async () => {
        if (!pixKey.trim()) {
            Alert.alert('Ops!', 'Por favor, informe sua chave PIX.');
            return;
        }

        if (!pixName.trim()) {
            Alert.alert('Ops!', 'Por favor, infor me o nome do recebedor.');
            return;
        }

        setLoading(true);
        try {
            await updateSettings({
                pixKey: pixKey.trim(),
                pixKeyType,
                pixName: pixName.trim(),
            });

            Alert.alert('Sucesso!', 'Configurações de pagamento atualizadas!');
            router.back();
        } catch (error) {
            console.error('Erro ao salvar:', error);
            Alert.alert('Erro', 'Não foi possível salvar as configurações.');
        } finally {
            setLoading(false);
        }
    };

    const keyTypes: { value: PixKeyType; label: string }[] = [
        { value: 'cpf', label: 'CPF' },
        { value: 'cnpj', label: 'CNPJ' },
        { value: 'email', label: 'E-mail' },
        { value: 'phone', label: 'Telefone' },
        { value: 'random', label: 'Chave Aleatória' },
    ];

    return (
        <Screen safeArea>
            {/* Header */}
            <View className="px-6 py-4 flex-row items-center space-x-4 border-b border-border">
                <TouchableOpacity onPress={() => router.back()}>
                    <ArrowLeft color="white" size={24} />
                </TouchableOpacity>
                <Text className="text-white text-xl font-bold">Configurações de Pagamento</Text>
            </View>

            <ScrollView className="flex-1 px-6 py-6 space-y-6">
                {/* Info Banner */}
                <View className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4">
                    <View className="flex-row items-center space-x-2 mb-2">
                        <DollarSign size={20} color="#3b82f6" />
                        <Text className="text-blue-500 font-bold">Pagamento Manual via PIX</Text>
                    </View>
                    <Text className="text-blue-500/80 text-sm">
                        Configure sua chave PIX para receber pagamentos de eventos pagos. Os compradores verão estas informações no checkout.
                    </Text>
                </View>

                {/* PIX Settings */}
                <View className="space-y-4">
                    <Text className="text-white font-bold text-lg">Dados para Recebimento</Text>

                    {/* Tipo de Chave */}
                    <View className="space-y-2">
                        <Text className="text-muted text-sm font-medium ml-1">Tipo de Chave PIX</Text>
                        <View className="flex-row flex-wrap gap-2">
                            {keyTypes.map((type) => (
                                <TouchableOpacity
                                    key={type.value}
                                    onPress={() => setPixKeyType(type.value)}
                                    className={`px-4 py-2 rounded-xl border ${pixKeyType === type.value
                                            ? 'bg-primary/20 border-primary'
                                            : 'bg-surface border-border'
                                        }`}
                                >
                                    <Text
                                        className={`text-sm font-medium ${pixKeyType === type.value ? 'text-primary' : 'text-white'
                                            }`}
                                    >
                                        {type.label}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    {/* Chave PIX */}
                    <Input
                        label="Chave PIX"
                        placeholder={
                            pixKeyType === 'cpf'
                                ? 'Ex: 000.000.000-00'
                                : pixKeyType === 'cnpj'
                                    ? 'Ex: 00.000.000/0000-00'
                                    : pixKeyType === 'email'
                                        ? 'Ex: igreja@exemplo.com'
                                        : pixKeyType === 'phone'
                                            ? 'Ex: +5511999999999'
                                            : 'Ex: 123e4567-e89b-12d3-a456-426614174000'
                        }
                        icon={<DollarSign size={20} color="#A1A1AA" />}
                        value={pixKey}
                        onChangeText={setPixKey}
                    />

                    {/* Nome do Recebedor */}
                    <Input
                        label="Nome do Recebedor"
                        placeholder="Ex: Igreja Exemplo"
                        value={pixName}
                        onChangeText={setPixName}
                    />

                    {/* Preview */}
                    {pixKey && pixName && (
                        <View className="bg-surface border border-border rounded-xl p-4 mt-4">
                            <Text className="text-muted text-sm mb-3">Preview do que o comprador verá:</Text>
                            <View className="space-y-2">
                                <View className="flex-row justify-between">
                                    <Text className="text-muted">Tipo:</Text>
                                    <Text className="text-white font-medium">
                                        {keyTypes.find(t => t.value === pixKeyType)?.label}
                                    </Text>
                                </View>
                                <View className="flex-row justify-between">
                                    <Text className="text-muted">Chave:</Text>
                                    <Text className="text-white font-medium">{pixKey}</Text>
                                </View>
                                <View className="flex-row justify-between">
                                    <Text className="text-muted">Favorecido:</Text>
                                    <Text className="text-white font-medium">{pixName}</Text>
                                </View>
                            </View>
                        </View>
                    )}

                    {/* Instrução */}
                    <View className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4">
                        <Text className="text-yellow-500 font-bold mb-2">⚠️ Importante</Text>
                        <Text className="text-yellow-500/80 text-sm">
                            • Você precisará confirmar manualmente os pagamentos{'\n'}
                            • Verifique os recebimentos regularmente{'\n'}
                            • Confirme os tickets após receber o pagamento
                        </Text>
                    </View>
                </View>
            </ScrollView>

            {/* Footer */}
            <View className="p-6 border-t border-border bg-background">
                <Button onPress={handleSave} isLoading={loading}>
                    Salvar Configurações
                </Button>
            </View>
        </Screen>
    );
}

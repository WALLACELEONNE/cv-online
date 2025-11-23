import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { MaskedInput } from '@/components/ui/MaskedInput';
import { Screen } from '@/components/ui/Screen';
import { api } from '@/convex/_generated/api';
import { Id } from '@/convex/_generated/dataModel';
import { validateBrazilianPhone } from '@/lib/mask-utils';
import { useMutation, useQuery } from 'convex/react';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, Mail, Phone, User } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';

type PaymentMethod = 'free' | 'pix' | 'cash' | 'other';

export default function TicketCheckoutScreen() {
    const { eventId } = useLocalSearchParams<{ eventId: string }>();
    const eventIdTyped = eventId as Id<"events">;

    const event = useQuery(api.events.getById, { id: eventIdTyped });
    const pixSettings = useQuery(api.payments.getPaymentSettings);
    const createTicket = useMutation(api.tickets.create);

    const [buyerName, setBuyerName] = useState('');
    const [buyerEmail, setBuyerEmail] = useState('');
    const [buyerPhone, setBuyerPhone] = useState('');
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pix');
    const [loading, setLoading] = useState(false);

    if (!event) {
        return (
            <Screen safeArea>
                <View className="flex-1 items-center justify-center">
                    <Text className="text-white">Carregando...</Text>
                </View>
            </Screen>
        );
    }

    const isFree = event.ticketPrice === 0;
    const price = event.ticketPrice || 0;

    const handleConfirm = async () => {
        if (!buyerName.trim()) {
            Alert.alert('Ops!', 'Por favor, preencha seu nome.');
            return;
        }

        if (buyerPhone && !validateBrazilianPhone(buyerPhone)) {
            Alert.alert('Ops!', 'Por favor, insira um telefone válido.');
            return;
        }

        setLoading(true);
        try {
            const ticketId = await createTicket({
                eventId: eventIdTyped,
                buyerName: buyerName.trim(),
                buyerEmail: buyerEmail.trim() || undefined,
                buyerPhone: buyerPhone.trim() || undefined,
                paymentMethod: isFree ? 'free' : paymentMethod,
                amount: price,
            });

            Alert.alert(
                'Sucesso!',
                isFree ? 'Sua vaga foi garantida!' : 'Seu pedido foi registrado!',
                [
                    {
                        text: 'Ver Ingresso',
                        onPress: () => {
                            router.replace({
                                pathname: '/ticket-confirmation',
                                params: { ticketId },
                            });
                        },
                    },
                ]
            );
        } catch (error) {
            console.error('Erro ao criar ticket:', error);
            Alert.alert('Erro', 'Não foi possível processar seu pedido. Tente novamente.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Screen safeArea>
            <View className="px-6 py-4 flex-row items-center space-x-4 border-b border-border">
                <TouchableOpacity onPress={() => router.back()}>
                    <ArrowLeft color="white" size={24} />
                </TouchableOpacity>
                <Text className="text-white text-xl font-bold">
                    {isFree ? 'Garantir Vaga' : 'Finalizar Compra'}
                </Text>
            </View>

            <ScrollView className="flex-1 px-6 py-6 space-y-6">
                <View className="bg-surface border border-border rounded-xl p-4">
                    <Text className="text-primary font-bold text-lg mb-2">{event.title}</Text>
                    <Text className="text-muted text-sm mb-3">
                        {new Date(event.startTime).toLocaleDateString('pt-BR', {
                            day: '2-digit',
                            month: 'long',
                            year: 'numeric',
                        })}
                    </Text>
                    <View className="border-t border-border pt-3 flex-row justify-between items-center">
                        <Text className="text-white font-bold">Total:</Text>
                        <Text className="text-primary font-bold text-2xl">
                            {isFree ? 'Gratuito' : `R$ ${price.toFixed(2)}`}
                        </Text>
                    </View>
                </View>

                <View className="space-y-4">
                    <Text className="text-white font-bold text-lg">Seus Dados</Text>
                    <Input
                        label="Nome Completo"
                        placeholder="Ex: João da Silva"
                        icon={<User size={20} color="#A1A1AA" />}
                        value={buyerName}
                        onChangeText={setBuyerName}
                    />
                    <Input
                        label="E-mail (Opcional)"
                        placeholder="exemplo@email.com"
                        keyboardType="email-address"
                        icon={<Mail size={20} color="#A1A1AA" />}
                        value={buyerEmail}
                        onChangeText={setBuyerEmail}
                    />
                    <MaskedInput
                        label="Telefone/WhatsApp (Opcional)"
                        placeholder="(00) 00000-0000"
                        keyboardType="phone-pad"
                        icon={<Phone size={20} color="#A1A1AA" />}
                        value={buyerPhone}
                        onChangeText={(masked, unmasked) => setBuyerPhone(unmasked)}
                        maskType="phone"
                    />
                </View>

                {!isFree && pixSettings?.pixKey && (
                    <View className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4 space-y-3">
                        <Text className="text-blue-500 font-bold">Instruções de Pagamento PIX</Text>
                        <Text className="text-blue-500/80 text-xs">
                            Faça o PIX com os dados abaixo e aguarde a confirmação:
                        </Text>
                        <View className="bg-white/10 rounded-lg p-3 space-y-2">
                            <View className="flex-row justify-between">
                                <Text className="text-blue-400 text-xs">Tipo:</Text>
                                <Text className="text-white font-mono text-xs">
                                    {pixSettings.pixKeyType?.toUpperCase()}
                                </Text>
                            </View>
                            <View className="flex-row justify-between">
                                <Text className="text-blue-400 text-xs">Chave:</Text>
                                <Text className="text-white font-mono text-xs">{pixSettings.pixKey}</Text>
                            </View>
                            {pixSettings.pixName && (
                                <View className="flex-row justify-between">
                                    <Text className="text-blue-400 text-xs">Favorecido:</Text>
                                    <Text className="text-white font-mono text-xs">{pixSettings.pixName}</Text>
                                </View>
                            )}
                            <View className="flex-row justify-between pt-2 border-t border-blue-500/20">
                                <Text className="text-blue-400 text-xs">Valor:</Text>
                                <Text className="text-primary font-bold">R$ {price.toFixed(2)}</Text>
                            </View>
                        </View>
                        <Text className="text-blue-500/60 text-xs">
                            💡 Após realizar o pagamento, seu ingresso será confirmado em breve.
                        </Text>
                    </View>
                )}

                {isFree && (
                    <View className="bg-green-500/10 border border-green-500/30 rounded-xl p-4">
                        <Text className="text-green-500 font-bold mb-2">Evento Gratuito</Text>
                        <Text className="text-green-500/80 text-sm">
                            Ao confirmar, você receberá um ingresso digital com QR Code.
                        </Text>
                    </View>
                )}
            </ScrollView>

            <View className="p-6 border-t border-border bg-background">
                <Button onPress={handleConfirm} isLoading={loading}>
                    {isFree ? 'Confirmar Inscrição' : 'Confirmar Pedido'}
                </Button>
            </View>
        </Screen>
    );
}

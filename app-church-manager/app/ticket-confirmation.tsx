import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { api } from '@/convex/_generated/api';
import { Id } from '@/convex/_generated/dataModel';
import { useQuery } from 'convex/react';
import { router, useLocalSearchParams } from 'expo-router';
import { Calendar, CheckCircle2, Clock, Copy, MapPin, Ticket } from 'lucide-react-native';
import { Alert, Clipboard, ScrollView, Share, Text, TouchableOpacity, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

export default function TicketConfirmationScreen() {
    const { ticketId } = useLocalSearchParams<{ ticketId: string }>();
    const ticketIdTyped = ticketId as Id<"tickets">;

    const tickets = useQuery(api.tickets.getMyTickets, {});
    const pixSettings = useQuery(api.payments.getPaymentSettings);
    const ticket = tickets?.find(t => t._id === ticketIdTyped);

    if (!ticket || !ticket.event) {
        return (
            <Screen safeArea>
                <View className="flex-1 items-center justify-center">
                    <Text className="text-white">Carregando ingresso...</Text>
                </View>
            </Screen>
        );
    }

    const event = ticket.event;
    const eventDate = new Date(event.startTime);
    const isPending = ticket.status === 'pending';
    const isConfirmed = ticket.status === 'confirmed';
    const isUsed = ticket.status === 'used';
    const price = ticket.amount || 0;

    const copyToClipboard = (text: string, label: string) => {
        Clipboard.setString(text);
        Alert.alert('Copiado!', `${label} copiado para a área de transferência.`);
    };

    const handleShare = async () => {
        try {
            await Share.share({
                message: `Meu ingresso para ${event.title}\nData: ${eventDate.toLocaleDateString('pt-BR')}\nCódigo: ${ticket.qrCode}`,
            });
        } catch (error) {
            console.error('Erro ao compartilhar:', error);
        }
    };

    const handleGoToMyTickets = () => {
        router.replace('/my-tickets');
    };

    return (
        <Screen safeArea>
            <ScrollView className="flex-1">
                {/* Success Header */}
                <View className="bg-primary/10 border-b border-primary/30 px-6 py-8 items-center">
                    <CheckCircle2 size={64} color="#CCFF00" />
                    <Text className="text-white font-bold text-2xl mt-4">
                        {isPending ? 'Pedido Registrado!' : isUsed ? 'Ingresso Utilizado' : 'Ingresso Confirmado!'}
                    </Text>
                    <Text className="text-muted text-center mt-2">
                        {isPending
                            ? 'Realize o pagamento e aguarde a confirmação'
                            : isUsed
                                ? 'Este ingresso já foi utilizado'
                                : 'Apresente este QR Code na entrada do evento'}
                    </Text>
                </View>

                <View className="px-6 py-6 space-y-6">
                    {/* QR Code */}
                    {isConfirmed && (
                        <View className="items-center bg-white rounded-2xl p-6">
                            <QRCode
                                value={ticket.qrCode}
                                size={200}
                                backgroundColor="white"
                                color="black"
                            />
                            <Text className="text-gray-600 text-xs mt-4 font-mono">
                                {ticket.qrCode}
                            </Text>
                        </View>
                    )}

                    {/* Status Badge */}
                    <View className="items-center">
                        <View
                            className={`px-4 py-2 rounded-full ${isPending
                                    ? 'bg-yellow-500/20'
                                    : isUsed
                                        ? 'bg-gray-500/20'
                                        : 'bg-green-500/20'
                                }`}
                        >
                            <Text
                                className={`font-bold text-sm ${isPending
                                        ? 'text-yellow-500'
                                        : isUsed
                                            ? 'text-gray-500'
                                            : 'text-green-500'
                                    }`}
                            >
                                {isPending && '⏳ Aguardando Pagamento'}
                                {isConfirmed && '✓ Confirmado'}
                                {isUsed && '✓ Utilizado'}
                            </Text>
                        </View>
                    </View>

                    {/* PIX Payment Info for Pending */}
                    {isPending && ticket.paymentMethod === 'pix' && pixSettings?.pixKey && (
                        <View className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4 space-y-3">
                            <Text className="text-yellow-500 font-bold">💳 Dados para Pagamento PIX</Text>
                            <Text className="text-yellow-500/80 text-xs">
                                Faça o PIX com os dados abaixo:
                            </Text>

                            <View className="bg-white/10 rounded-lg p-3 space-y-2">
                                <View className="flex-row justify-between items-center">
                                    <View>
                                        <Text className="text-yellow-400 text-xs">Tipo:</Text>
                                        <Text className="text-white font-mono text-sm">
                                            {pixSettings.pixKeyType?.toUpperCase()}
                                        </Text>
                                    </View>
                                    <TouchableOpacity
                                        onPress={() => copyToClipboard(pixSettings.pixKeyType || '', 'Tipo')}
                                        className="p-2"
                                    >
                                        <Copy size={16} color="#facc15" />
                                    </TouchableOpacity>
                                </View>

                                <View className="flex-row justify-between items-center border-t border-yellow-500/20 pt-2">
                                    <View className="flex-1">
                                        <Text className="text-yellow-400 text-xs">Chave PIX:</Text>
                                        <Text className="text-white font-mono text-sm">{pixSettings.pixKey}</Text>
                                    </View>
                                    <TouchableOpacity
                                        onPress={() => copyToClipboard(pixSettings.pixKey || '', 'Chave PIX')}
                                        className="p-2"
                                    >
                                        <Copy size={16} color="#facc15" />
                                    </TouchableOpacity>
                                </View>

                                {pixSettings.pixName && (
                                    <View className="flex-row justify-between items-center border-t border-yellow-500/20 pt-2">
                                        <View>
                                            <Text className="text-yellow-400 text-xs">Favorecido:</Text>
                                            <Text className="text-white font-mono text-sm">{pixSettings.pixName}</Text>
                                        </View>
                                        <TouchableOpacity
                                            onPress={() => copyToClipboard(pixSettings.pixName || '', 'Nome')}
                                            className="p-2"
                                        >
                                            <Copy size={16} color="#facc15" />
                                        </TouchableOpacity>
                                    </View>
                                )}

                                <View className="flex-row justify-between pt-2 border-t border-yellow-500/20">
                                    <Text className="text-yellow-400 text-xs">Valor:</Text>
                                    <Text className="text-primary font-bold text-lg">R$ {price.toFixed(2)}</Text>
                                </View>
                            </View>

                            <Text className="text-yellow-500/80 text-xs">
                                💡 Após realizar o pagamento, seu ingresso será confirmado pela organização em breve.
                            </Text>
                        </View>
                    )}

                    {/* Event Details */}
                    <View className="bg-surface border border-border rounded-xl p-4 space-y-3">
                        <Text className="text-primary font-bold text-lg">{event.title}</Text>

                        <View className="flex-row items-center space-x-3">
                            <Calendar size={16} color="#A1A1AA" />
                            <Text className="text-white">
                                {eventDate.toLocaleDateString('pt-BR', {
                                    weekday: 'long',
                                    day: '2-digit',
                                    month: 'long',
                                    year: 'numeric',
                                })}
                            </Text>
                        </View>

                        <View className="flex-row items-center space-x-3">
                            <Clock size={16} color="#A1A1AA" />
                            <Text className="text-white">
                                {eventDate.toLocaleTimeString('pt-BR', {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                })}
                            </Text>
                        </View>

                        <View className="flex-row items-start space-x-3">
                            <MapPin size={16} color="#A1A1AA" />
                            <Text className="text-white flex-1">{event.location}</Text>
                        </View>
                    </View>

                    {/* Ticket Information */}
                    <View className="bg-surface border border-border rounded-xl p-4 space-y-2">
                        <Text className="text-white font-bold mb-2">Informações do Ingresso</Text>

                        <View className="flex-row justify-between">
                            <Text className="text-muted">Titular:</Text>
                            <Text className="text-white">{ticket.buyerName}</Text>
                        </View>

                        {ticket.buyerEmail && (
                            <View className="flex-row justify-between">
                                <Text className="text-muted">E-mail:</Text>
                                <Text className="text-white">{ticket.buyerEmail}</Text>
                            </View>
                        )}

                        <View className="flex-row justify-between">
                            <Text className="text-muted">Valor:</Text>
                            <Text className="text-white font-bold">
                                {price === 0 ? 'Gratuito' : `R$ ${price.toFixed(2)}`}
                            </Text>
                        </View>

                        <View className="flex-row justify-between">
                            <Text className="text-muted">Comprado em:</Text>
                            <Text className="text-white">
                                {new Date(ticket.purchaseDate).toLocaleDateString('pt-BR')}
                            </Text>
                        </View>
                    </View>

                    {/* Important Information */}
                    <View className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4">
                        <Text className="text-blue-500 font-bold mb-2">Informações Importantes</Text>
                        <Text className="text-blue-500/80 text-sm leading-5">
                            • Chegue com antecedência{'\n'}
                            {isConfirmed && '• Apresente o QR Code na entrada\n'}
                            • O ingresso é pessoal e intransferível{'\n'}
                            • Em caso de dúvidas, entre em contato com a organização
                        </Text>
                    </View>
                </View>
            </ScrollView>

            {/* Footer Actions */}
            <View className="p-6 border-t border-border bg-background space-y-3">
                {isConfirmed && (
                    <Button variant="outline" onPress={handleShare}>
                        <Text className="text-primary font-bold">Compartilhar Ingresso</Text>
                    </Button>
                )}

                <Button onPress={handleGoToMyTickets}>
                    <View className="flex-row items-center space-x-2">
                        <Ticket size={20} color="black" />
                        <Text className="text-black font-bold">Ver Todos os Ingressos</Text>
                    </View>
                </Button>
            </View>
        </Screen>
    );
}

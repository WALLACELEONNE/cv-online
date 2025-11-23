import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { MaskedInput } from '@/components/ui/MaskedInput';
import { Screen } from '@/components/ui/Screen';
import { api } from '@/convex/_generated/api';
import { useImagePicker } from '@/hooks/useImagePicker';
import { combineDateAndTime } from '@/lib/mask-utils';
import { useMutation } from 'convex/react';
import { router } from 'expo-router';
import { AlignLeft, ArrowLeft, Calendar, Camera, DollarSign, MapPin, Ticket, Type, Users, X } from 'lucide-react-native';
import { useState } from 'react';
import { ActivityIndicator, Alert, Image, ScrollView, Switch, Text, TouchableOpacity, View } from 'react-native';

export default function NewEventScreen() {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [location, setLocation] = useState('');
    const [date, setDate] = useState('');
    const [time, setTime] = useState('');
    const [type, setType] = useState<'culto' | 'ensino' | 'reuniao' | 'outro'>('culto');

    // Estados de Ticketagem
    const [ticketEnabled, setTicketEnabled] = useState(false);
    const [ticketPrice, setTicketPrice] = useState('');
    const [ticketCapacity, setTicketCapacity] = useState('');
    const [ticketDescription, setTicketDescription] = useState('');

    const [loading, setLoading] = useState(false);

    const { imageUri, isPickingImage, pickImage, clearImage } = useImagePicker([16, 9], 1200);
    const generateUploadUrl = useMutation(api.storage.generateUploadUrl);
    const createEvent = useMutation(api.events.create);

    const handleCreate = async () => {
        if (!title.trim() || !location.trim()) {
            Alert.alert("Ops!", "Por favor, preencha título e local.");
            return;
        }

        if (!date || date.length !== 8) {
            Alert.alert("Ops!", "Por favor, preencha a data no formato DD/MM/AAAA.");
            return;
        }

        if (!time || time.length !== 4) {
            Alert.alert("Ops!", "Por favor, preencha a hora no formato HH:MM.");
            return;
        }

        // Validação de ticketagem
        if (ticketEnabled && !ticketPrice.trim()) {
            Alert.alert("Ops!", "Por favor, informe o preço do ingresso (pode ser 0 para gratuito).");
            return;
        }

        setLoading(true);
        try {
            const timestamp = combineDateAndTime(date, time);

            if (!timestamp) {
                Alert.alert("Erro", "Data ou hora inválida. Verifique os valores inseridos.");
                setLoading(false);
                return;
            }

            let storageId: string | undefined = undefined;

            if (imageUri) {
                const postUrl = await generateUploadUrl();
                const response = await fetch(imageUri);
                const blob = await response.blob();
                const result = await fetch(postUrl, {
                    method: "POST",
                    headers: { "Content-Type": blob.type || "image/jpeg" },
                    body: blob,
                });

                if (!result.ok) {
                    throw new Error(`Falha no upload: ${result.statusText}`);
                }

                const { storageId: uploadedId } = await result.json();
                storageId = uploadedId;
            }

            await createEvent({
                title: title.trim(),
                description: description.trim() || "Evento da igreja",
                location: location.trim(),
                startTime: timestamp,
                type,
                storageId,
                // Campos de ticketagem
                ticketEnabled: ticketEnabled || undefined,
                ticketPrice: ticketEnabled ? parseFloat(ticketPrice) || 0 : undefined,
                ticketCapacity: ticketEnabled && ticketCapacity ? parseInt(ticketCapacity) : undefined,
                ticketDescription: ticketEnabled && ticketDescription.trim() ? ticketDescription.trim() : undefined,
            });

            Alert.alert("Sucesso!", "Evento criado com sucesso!");
            router.back();
        } catch (error) {
            console.error("Erro ao criar evento:", error);
            Alert.alert("Erro", "Não foi possível criar o evento. Tente novamente.");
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
                <Text className="text-white text-xl font-bold">Novo Evento</Text>
            </View>

            <ScrollView className="flex-1 px-6 py-6 space-y-6">
                <View className="space-y-4">
                    {/* Imagem */}
                    <View className="space-y-2">
                        <Text className="text-muted text-sm font-medium ml-1">Imagem do Evento</Text>
                        {imageUri ? (
                            <View className="relative">
                                <View className="w-full h-48 bg-zinc-800 rounded-2xl overflow-hidden">
                                    <Image source={{ uri: imageUri }} className="w-full h-48" resizeMode="contain" />
                                </View>
                                <TouchableOpacity
                                    onPress={clearImage}
                                    className="absolute top-3 right-3 w-8 h-8 bg-black/70 rounded-full items-center justify-center"
                                >
                                    <X color="white" size={20} />
                                </TouchableOpacity>
                            </View>
                        ) : (
                            <TouchableOpacity
                                onPress={pickImage}
                                disabled={isPickingImage}
                                className="w-full h-48 bg-surface rounded-2xl border-2 border-dashed border-border items-center justify-center"
                            >
                                {isPickingImage ? (
                                    <ActivityIndicator color="#CCFF00" size="large" />
                                ) : (
                                    <>
                                        <Camera color="#A1A1AA" size={48} />
                                        <Text className="text-muted mt-3 font-medium">Adicionar Imagem</Text>
                                        <Text className="text-muted/60 text-xs mt-1">(Opcional - 16:9)</Text>
                                    </>
                                )}
                            </TouchableOpacity>
                        )}
                    </View>

                    <Input
                        label="Título do Evento"
                        placeholder="Ex: Culto de Jovens"
                        icon={<Type size={20} color="#A1A1AA" />}
                        value={title}
                        onChangeText={setTitle}
                    />

                    <Input
                        label="Descrição"
                        placeholder="Uma breve descrição do evento"
                        icon={<AlignLeft size={20} color="#A1A1AA" />}
                        multiline
                        numberOfLines={3}
                        className="h-24 items-start py-3"
                        value={description}
                        onChangeText={setDescription}
                    />

                    <Input
                        label="Local"
                        placeholder="Ex: Templo Principal"
                        icon={<MapPin size={20} color="#A1A1AA" />}
                        value={location}
                        onChangeText={setLocation}
                    />

                    <View className="flex-row space-x-4">
                        <MaskedInput
                            containerClassName="flex-1"
                            label="Data"
                            placeholder="DD/MM/AAAA"
                            icon={<Calendar size={20} color="#A1A1AA" />}
                            value={date}
                            onChangeText={(masked, unmasked) => setDate(unmasked)}
                            maskType="date"
                            keyboardType="numeric"
                        />
                        <MaskedInput
                            containerClassName="flex-1"
                            label="Hora"
                            placeholder="HH:MM"
                            icon={<Calendar size={20} color="#A1A1AA" />}
                            value={time}
                            onChangeText={(masked, unmasked) => setTime(unmasked)}
                            maskType="time"
                            keyboardType="numeric"
                        />
                    </View>

                    {/* Tipo de Evento */}
                    <View className="space-y-2">
                        <Text className="text-muted text-sm font-medium ml-1">Tipo de Evento</Text>
                        <View className="flex-row flex-wrap gap-2">
                            {(['culto', 'ensino', 'reuniao', 'outro'] as const).map((eventType) => (
                                <TouchableOpacity
                                    key={eventType}
                                    onPress={() => setType(eventType)}
                                    className={`px-4 py-2 rounded-xl border ${type === eventType ? 'bg-primary border-primary' : 'bg-surface border-border'}`}
                                >
                                    <Text className={`font-bold capitalize ${type === eventType ? 'text-black' : 'text-muted'}`}>
                                        {eventType}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    {/* TICKETAGEM */}
                    <View className="border-t border-border pt-6 mt-6 space-y-4">
                        <View className="flex-row items-center justify-between bg-surface/50 rounded-xl p-4">
                            <View className="flex-row items-center space-x-3">
                                <Ticket size={20} color="#CCFF00" />
                                <View>
                                    <Text className="text-white font-bold">Vender Ingressos</Text>
                                    <Text className="text-muted text-xs">Ativar sistema de ticketagem</Text>
                                </View>
                            </View>
                            <Switch
                                value={ticketEnabled}
                                onValueChange={setTicketEnabled}
                                trackColor={{ false: '#3f3f46', true: '#9ca300' }}
                                thumbColor={ticketEnabled ? '#CCFF00' : '#71717a'}
                            />
                        </View>

                        {ticketEnabled && (
                            <View className="space-y-4 bg-primary/5 border border-primary/20 rounded-xl p-4">
                                <Text className="text-primary font-bold text-sm">Configurações do Ingresso</Text>

                                <Input
                                    label="Preço do Ingresso (R$)"
                                    placeholder="0.00 para gratuito"
                                    icon={<DollarSign size={20} color="#A1A1AA" />}
                                    keyboardType="decimal-pad"
                                    value={ticketPrice}
                                    onChangeText={setTicketPrice}
                                />

                                <Input
                                    label="Capacidade (Opcional)"
                                    placeholder="Número máximo de ingressos"
                                    icon={<Users size={20} color="#A1A1AA" />}
                                    keyboardType="number-pad"
                                    value={ticketCapacity}
                                    onChangeText={setTicketCapacity}
                                />

                                <Input
                                    label="Descrição do Ingresso (Opcional)"
                                    placeholder="Ex: Inclui coffee break"
                                    icon={<Ticket size={20} color="#A1A1AA" />}
                                    multiline
                                    numberOfLines={2}
                                    className="h-20 items-start py-3"
                                    value={ticketDescription}
                                    onChangeText={setTicketDescription}
                                />

                                <View className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3">
                                    <Text className="text-blue-500 text-xs">
                                        💡 Configure sua chave PIX em Configurações {'>'} Pagamentos para receber os pagamentos.
                                    </Text>
                                </View>
                            </View>
                        )}
                    </View>
                </View>
            </ScrollView>

            <View className="p-6 border-t border-border bg-background">
                <Button onPress={handleCreate} isLoading={loading}>
                    Criar Evento
                </Button>
            </View>
        </Screen>
    );
}

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { MaskedInput } from '@/components/ui/MaskedInput';
import { Screen } from '@/components/ui/Screen';
import { api } from '@/convex/_generated/api';
import { Id } from '@/convex/_generated/dataModel';
import { useImagePicker } from '@/hooks/useImagePicker';
import { combineDateAndTime } from '@/lib/mask-utils';
import { useMutation, useQuery } from 'convex/react';
import { router, useLocalSearchParams } from 'expo-router';
import { AlignLeft, ArrowLeft, Calendar, Camera, MapPin, Type, X } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';

export default function EditEventScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const eventId = id as Id<"events">;

    const event = useQuery(api.events.getById, { id: eventId });
    const updateEvent = useMutation(api.events.update);
    const generateUploadUrl = useMutation(api.storage.generateUploadUrl);

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [location, setLocation] = useState('');
    const [date, setDate] = useState('');
    const [time, setTime] = useState('');
    const [type, setType] = useState<'culto' | 'ensino' | 'reuniao' | 'outro'>('culto');
    const [loading, setLoading] = useState(false);

    const { imageUri, setImageUri, isPickingImage, pickImage, clearImage } = useImagePicker([16, 9], 1200);

    // Carregar dados do evento
    useEffect(() => {
        if (event) {
            setTitle(event.title);
            setDescription(event.description);
            setLocation(event.location);
            setType(event.type as any);

            const eventDate = new Date(event.startTime);
            // Formatar data para DD/MM/AAAA
            const day = eventDate.getDate().toString().padStart(2, '0');
            const month = (eventDate.getMonth() + 1).toString().padStart(2, '0');
            const year = eventDate.getFullYear().toString();
            setDate(`${day}${month}${year}`);

            // Formatar hora para HH:MM
            const hours = eventDate.getHours().toString().padStart(2, '0');
            const minutes = eventDate.getMinutes().toString().padStart(2, '0');
            setTime(`${hours}${minutes}`);

            if (event.imageUrl) {
                setImageUri(event.imageUrl);
            }
        }
    }, [event]);

    const handleUpdate = async () => {
        if (!event) return;

        if (!title.trim() || !location.trim()) {
            alert("Por favor, preencha título e local.");
            return;
        }

        // Validação de data e hora
        if (!date || date.length !== 8) {
            alert("Por favor, preencha a data no formato DD/MM/AAAA.");
            return;
        }

        if (!time || time.length !== 4) {
            alert("Por favor, preencha a hora no formato HH:MM.");
            return;
        }

        setLoading(true);
        try {
            const timestamp = combineDateAndTime(date, time);

            if (!timestamp) {
                alert("Data ou hora inválida.");
                setLoading(false);
                return;
            }

            let storageId = event.storageId;

            // Se a imagem mudou e é um arquivo local (começa com file://)
            if (imageUri && imageUri !== event.imageUrl && !imageUri.startsWith('http')) {
                // Upload da nova imagem
                const postUrl = await generateUploadUrl();
                const response = await fetch(imageUri);
                const blob = await response.blob();

                const result = await fetch(postUrl, {
                    method: "POST",
                    headers: { "Content-Type": blob.type || "image/jpeg" },
                    body: blob,
                });

                if (!result.ok) throw new Error("Falha no upload");
                const { storageId: uploadedId } = await result.json();
                storageId = uploadedId;
            } else if (!imageUri) {
                // Imagem removida
                storageId = undefined;
            }

            await updateEvent({
                id: eventId,
                title: title.trim(),
                description: description.trim(),
                location: location.trim(),
                startTime: timestamp,
                type,
                storageId,
            });

            alert("Evento atualizado com sucesso!");
            router.back();
        } catch (error) {
            console.error("Erro ao atualizar evento:", error);
            alert("Erro ao atualizar evento.");
        } finally {
            setLoading(false);
        }
    };

    if (!event) {
        return (
            <Screen safeArea>
                <View className="flex-1 items-center justify-center">
                    <ActivityIndicator color="#CCFF00" size="large" />
                </View>
            </Screen>
        );
    }

    return (
        <Screen safeArea>
            {/* Header */}
            <View className="px-6 py-4 flex-row items-center space-x-4 border-b border-border">
                <TouchableOpacity onPress={() => router.back()}>
                    <ArrowLeft color="white" size={24} />
                </TouchableOpacity>
                <Text className="text-white text-xl font-bold">Editar Evento</Text>
            </View>

            <ScrollView className="flex-1 px-6 py-6 space-y-6">
                <View className="space-y-4">
                    {/* Seletor de Imagem */}
                    <View className="space-y-2">
                        <Text className="text-muted text-sm font-medium ml-1">Imagem do Evento</Text>
                        {imageUri ? (
                            <View className="relative">
                                <View className="w-full h-48 bg-zinc-800 rounded-2xl overflow-hidden">
                                    <Image
                                        source={{ uri: imageUri }}
                                        className="w-full h-48"
                                        resizeMode="contain"
                                    />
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
                                        <Text className="text-muted mt-3 font-medium">
                                            Alterar Imagem
                                        </Text>
                                        <Text className="text-muted/60 text-xs mt-1">
                                            (Opcional - 16:9)
                                        </Text>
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
                </View>
            </ScrollView>

            {/* Footer */}
            <View className="p-6 border-t border-border bg-background">
                <Button onPress={handleUpdate} isLoading={loading}>
                    Salvar Alterações
                </Button>
            </View>
        </Screen>
    );
}

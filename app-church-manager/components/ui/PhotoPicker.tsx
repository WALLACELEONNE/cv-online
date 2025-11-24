import { api } from '@/convex/_generated/api';
import { useMutation } from 'convex/react';
import * as ImagePicker from 'expo-image-picker';
import { Camera, Upload } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, Image, Text, TouchableOpacity, View } from 'react-native';

interface PhotoPickerProps {
    value?: string | null; // URL da foto atual
    onPhotoChange: (storageId: string | null) => void;
    disabled?: boolean;
}

export function PhotoPicker({ value, onPhotoChange, disabled }: PhotoPickerProps) {
    const [uploading, setUploading] = useState(false);
    const generateUploadUrl = useMutation(api.storage.generateUploadUrl);

    const pickImage = async (useCamera: boolean) => {
        if (disabled) return;

        // Solicitar permissões
        const { status } = useCamera
            ? await ImagePicker.requestCameraPermissionsAsync()
            : await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (status !== 'granted') {
            Alert.alert('Permissão negada', 'Precisamos de permissão para acessar suas fotos.');
            return;
        }

        // Abrir seletor de imagem ou câmera
        const result = useCamera
            ? await ImagePicker.launchCameraAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.7, // Compressão para reduzir tamanho
            })
            : await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.7,
            });

        if (!result.canceled && result.assets[0]) {
            await uploadImage(result.assets[0].uri);
        }
    };

    const uploadImage = async (uri: string) => {
        setUploading(true);
        try {
            // 1. Obter URL de upload do Convex
            const uploadUrl = await generateUploadUrl();

            // 2. Fazer upload da imagem
            const response = await fetch(uri);
            const blob = await response.blob();

            const uploadResponse = await fetch(uploadUrl, {
                method: 'POST',
                headers: { 'Content-Type': blob.type },
                body: blob,
            });

            if (!uploadResponse.ok) {
                throw new Error('Falha no upload');
            }

            // 3. Obter storageId da resposta
            const { storageId } = await uploadResponse.json();

            // 4. Notificar mudança
            onPhotoChange(storageId);

            Alert.alert('Sucesso', 'Foto enviada com sucesso!');
        } catch (error) {
            console.error('Erro no upload:', error);
            Alert.alert('Erro', 'Não foi possível enviar a foto. Tente novamente.');
        } finally {
            setUploading(false);
        }
    };

    const showOptions = () => {
        Alert.alert(
            'Adicionar Foto',
            'Escolha uma opção',
            [
                { text: 'Tirar Foto', onPress: () => pickImage(true) },
                { text: 'Escolher da Galeria', onPress: () => pickImage(false) },
                { text: 'Cancelar', style: 'cancel' },
                ...(value ? [{ text: 'Remover Foto', onPress: () => onPhotoChange(null), style: 'destructive' as const }] : []),
            ]
        );
    };

    return (
        <View className="items-center mb-6">
            <TouchableOpacity
                onPress={showOptions}
                disabled={disabled || uploading}
                className="relative"
            >
                {value ? (
                    <Image
                        source={{ uri: value }}
                        className="w-32 h-32 rounded-full border-4 border-primary"
                    />
                ) : (
                    <View className="w-32 h-32 rounded-full bg-surface border-2 border-dashed border-border items-center justify-center">
                        <Upload size={32} color="#A1A1AA" />
                    </View>
                )}

                <View className="absolute bottom-0 right-0 bg-primary rounded-full p-2">
                    <Camera size={20} color="black" />
                </View>
            </TouchableOpacity>

            <Text className="text-muted text-xs mt-2">
                {uploading ? 'Enviando...' : 'Toque para adicionar foto'}
            </Text>
        </View>
    );
}

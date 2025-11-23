import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Alert } from 'react-native';

interface UseImagePickerReturn {
    imageUri: string | null;
    setImageUri: (uri: string | null) => void;
    isPickingImage: boolean;
    pickImage: () => Promise<void>;
    clearImage: () => void;
}

export function useImagePicker(
    aspectRatio: [number, number] = [16, 9],
    maxWidth: number = 1200
): UseImagePickerReturn {
    const [imageUri, setImageUri] = useState<string | null>(null);
    const [isPickingImage, setIsPickingImage] = useState(false);

    const requestPermissions = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert(
                'Permissão necessária',
                'Por favor, permita o acesso à galeria de fotos nas configurações.'
            );
            return false;
        }
        return true;
    };

    const pickImage = async () => {
        const hasPermission = await requestPermissions();
        if (!hasPermission) return;

        setIsPickingImage(true);
        try {
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: aspectRatio,
                quality: 0.8,
            });

            if (!result.canceled && result.assets[0]) {
                // Redimensionar e otimizar a imagem
                const manipulatedImage = await ImageManipulator.manipulateAsync(
                    result.assets[0].uri,
                    [
                        {
                            resize: {
                                width: maxWidth,
                            },
                        },
                    ],
                    {
                        compress: 0.8,
                        format: ImageManipulator.SaveFormat.JPEG,
                    }
                );

                setImageUri(manipulatedImage.uri);
            }
        } catch (error) {
            console.error('Erro ao selecionar imagem:', error);
            Alert.alert('Erro', 'Não foi possível selecionar a imagem. Tente novamente.');
        } finally {
            setIsPickingImage(false);
        }
    };

    const clearImage = () => {
        setImageUri(null);
    };

    return {
        imageUri,
        setImageUri,
        isPickingImage,
        pickImage,
        clearImage,
    };
}

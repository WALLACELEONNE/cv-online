import { useState } from "react";
import * as ImagePicker from "expo-image-picker";
import * as MediaLibrary from "expo-media-library";
import { manipulateAsync, SaveFormat } from "expo-image-manipulator";

interface PhotoData {
  uri: string;
  width: number;
  height: number;
  fileSize: number;
  type: string;
  location?: {
    latitude: number;
    longitude: number;
    altitude?: number;
    timestamp?: string;
  };
}

interface UseCameraReturn {
  photos: PhotoData[];
  isLoading: boolean;
  error: string | null;
  takePhoto: () => Promise<PhotoData | null>;
  pickFromGallery: () => Promise<PhotoData | null>;
  removePhoto: (uri: string) => void;
  requestPermissions: () => Promise<boolean>;
}

export function useCamera(): UseCameraReturn {
  const [photos, setPhotos] = useState<PhotoData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const requestPermissions = async (): Promise<boolean> => {
    try {
      // Solicita permissão da câmera
      const cameraPermission = await ImagePicker.requestCameraPermissionsAsync();
      if (!cameraPermission.granted) {
        setError("Permissão da câmera negada");
        return false;
      }

      // Solicita permissão da galeria
      const galleryPermission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!galleryPermission.granted) {
        setError("Permissão da galeria negada");
        return false;
      }

      // Solicita permissão para salvar na biblioteca de mídia
      const mediaPermission = await MediaLibrary.requestPermissionsAsync();
      if (!mediaPermission.granted) {
        console.warn("Permissão da biblioteca de mídia negada");
      }

      return true;
    } catch (err) {
      setError("Erro ao solicitar permissões");
      return false;
    }
  };

  const processImage = async (uri: string, exifData?: any): Promise<PhotoData> => {
    try {
      // Redimensiona e comprime a imagem para otimizar o upload
      const processedImage = await manipulateAsync(
        uri,
        [{ resize: { width: 1200 } }], // Redimensiona para largura máxima de 1200px
        { compress: 0.8, format: SaveFormat.JPEG } // Comprime para 80% qualidade
      );

      // Obtém informações do arquivo com tratamento de erro
      let fileSize = 0;
      try {
        const fileInfo = await MediaLibrary.getAssetInfoAsync(processedImage.uri);
        fileSize = (fileInfo as any)?.fileSize || 0;
      } catch (fileError) {
        console.warn('Não foi possível obter informações do arquivo:', fileError);
        // Usar um valor padrão ou calcular aproximadamente
        fileSize = Math.floor((processedImage.width * processedImage.height * 3) / 8); // Estimativa básica
      }

      // Extrai dados de localização do EXIF
      let location;
      if (exifData) {
        const gpsLatitude = exifData.GPSLatitude;
        const gpsLongitude = exifData.GPSLongitude;
        const gpsLatitudeRef = exifData.GPSLatitudeRef;
        const gpsLongitudeRef = exifData.GPSLongitudeRef;

        if (gpsLatitude && gpsLongitude && gpsLatitudeRef && gpsLongitudeRef) {
          // Converte coordenadas GPS de graus, minutos, segundos para decimal
          const convertDMSToDD = (dmsArray: number[], ref: string) => {
            const degrees = dmsArray[0];
            const minutes = dmsArray[1];
            const seconds = dmsArray[2];
            let dd = degrees + minutes / 60 + seconds / 3600;
            if (ref === "S" || ref === "W") dd = dd * -1;
            return dd;
          };

          const latitude = convertDMSToDD(gpsLatitude, gpsLatitudeRef);
          const longitude = convertDMSToDD(gpsLongitude, gpsLongitudeRef);

          location = {
            latitude,
            longitude,
            altitude: exifData.GPSAltitude || undefined,
            timestamp: exifData.DateTimeOriginal || exifData.DateTime || undefined,
          };

          console.log('📍 Dados de localização extraídos do EXIF:', location);
        }
      }
      
      return {
        uri: processedImage.uri,
        width: processedImage.width,
        height: processedImage.height,
        fileSize: fileSize,
        type: "image/jpeg",
        location,
      };
    } catch (error) {
      console.error('Erro ao processar imagem:', error);
      throw error;
    }
  };

  const takePhoto = async (): Promise<PhotoData | null> => {
    try {
      setIsLoading(true);
      setError(null);

      const hasPermission = await requestPermissions();
      if (!hasPermission) {
        setIsLoading(false);
        return null;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'], // Uso atualizado em vez de MediaTypeOptions.Images
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
        exif: true, // Mantém dados GPS se disponíveis
      });

      if (!result.canceled && result.assets[0]) {
        const processedPhoto = await processImage(result.assets[0].uri, result.assets[0].exif);
        setPhotos(prev => [...prev, processedPhoto]);
        return processedPhoto;
      }

      return null;
    } catch (err) {
      setError("Erro ao tirar foto");
      console.error("Camera error:", err);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const pickFromGallery = async (): Promise<PhotoData | null> => {
    try {
      setIsLoading(true);
      setError(null);

      const hasPermission = await requestPermissions();
      if (!hasPermission) {
        setIsLoading(false);
        return null;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'], // Uso atualizado em vez de MediaTypeOptions.Images
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
        exif: true, // Mantém dados GPS se disponíveis
      });

      if (!result.canceled && result.assets[0]) {
        const processedPhoto = await processImage(result.assets[0].uri, result.assets[0].exif);
        setPhotos(prev => [...prev, processedPhoto]);
        return processedPhoto;
      }

      return null;
    } catch (err) {
      setError("Erro ao selecionar foto da galeria");
      console.error("Gallery error:", err);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const removePhoto = (uri: string) => {
    setPhotos(prev => prev.filter(photo => photo.uri !== uri));
  };

  return {
    photos,
    isLoading,
    error,
    takePhoto,
    pickFromGallery,
    removePhoto,
    requestPermissions,
  };
}
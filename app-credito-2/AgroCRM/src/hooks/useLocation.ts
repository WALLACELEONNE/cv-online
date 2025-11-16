import { useState, useEffect } from "react";
import * as Location from "expo-location";

interface LocationData {
  latitude: number;
  longitude: number;
  accuracy: number;
  address?: string;
}

interface UseLocationReturn {
  location: LocationData | null;
  isLoading: boolean;
  error: string | null;
  getCurrentLocation: () => Promise<void>;
  requestPermission: () => Promise<boolean>;
}

export function useLocation(): UseLocationReturn {
  const [location, setLocation] = useState<LocationData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const requestPermission = async (): Promise<boolean> => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== "granted") {
        setError("Permissão de localização negada");
        return false;
      }

      return true;
    } catch (err) {
      setError("Erro ao solicitar permissão de localização");
      return false;
    }
  };

  const getCurrentLocation = async (): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);

      const hasPermission = await requestPermission();
      if (!hasPermission) {
        setIsLoading(false);
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      // Faz reverse geocoding para obter endereço
      let address = "";
      try {
        const [geocodedAddress] = await Location.reverseGeocodeAsync({
          latitude: currentLocation.coords.latitude,
          longitude: currentLocation.coords.longitude,
        });
        
        if (geocodedAddress) {
          address = `${geocodedAddress.street || ""}, ${geocodedAddress.city || ""}, ${geocodedAddress.region || ""}`;
        }
      } catch (err) {
        console.warn("Erro ao fazer reverse geocoding:", err);
      }

      setLocation({
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
        accuracy: currentLocation.coords.accuracy || 0,
        address: address.trim() || undefined,
      });
    } catch (err) {
      setError("Erro ao obter localização");
      console.error("Location error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getCurrentLocation();
  }, []);

  return {
    location,
    isLoading,
    error,
    getCurrentLocation,
    requestPermission,
  };
}
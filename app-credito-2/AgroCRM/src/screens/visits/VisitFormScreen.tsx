import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Pressable,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Image,
  ActivityIndicator,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { useNavigation, useRoute } from "@react-navigation/native";
import { colors, spacing, typography } from "../../constants/colors";
import { useCamera } from "../../hooks/useCamera";
import { useLocation } from "../../hooks/useLocation";
import { useProducersOffline } from "../../hooks/useProducersOffline";
import { useVisitsOffline } from "../../hooks/useVisitsOffline";

interface VisitFormData {
  producerId: string;
  propertyId: string;
  date: string;
  type: "initial" | "monitoring" | "harvest" | "emergency";
  notes: string;
  rating: number;
  gpsLatitude?: number;
  gpsLongitude?: number;
  photos: string[];
}

export default function VisitFormScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const params = route.params as { producerId?: string; propertyId?: string } || {};
  const { producerId, propertyId } = params;
  
  const { createVisit } = useVisitsOffline();
  
  const { photos, takePhoto, pickFromGallery, removePhoto, isLoading: cameraLoading } = useCamera();
  const { location, getCurrentLocation, isLoading: locationLoading, error: locationError } = useLocation();
  
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<VisitFormData>({
    producerId: producerId || "",
    propertyId: propertyId || "",
    date: new Date().toISOString().split("T")[0],
    type: "initial",
    notes: "",
    rating: 0,
    photos: []
  });
  
  const [technicalData, setTechnicalData] = useState({
    seedQuality: 5,
    soilCondition: 5,
    climate: 5,
    pests: 5,
    generalStatus: 5,
  });

  // Buscar produtores e propriedades
  const { producers, loading: producersLoading, error: producersError } = useProducersOffline();

  useEffect(() => {
    console.log('📋 Produtores carregados:', producers?.length || 0);
    console.log('📋 Loading produtores:', producersLoading);
    console.log('📋 Erro produtores:', producersError);
  }, [producers, producersLoading, producersError]);

  useEffect(() => {
    // Obter localização atual ao abrir a tela
    getCurrentLocation();
  }, []);

  useEffect(() => {
    console.log('👨‍🌾 Produtor selecionado:', formData.producerId);
    if (formData.producerId && producers && producers.length > 0) {
      const selectedProducer = producers.find(p => p._id === formData.producerId);
      console.log('📋 Propriedades do produtor:', selectedProducer?.properties?.length || 0);
      if (selectedProducer?.properties && selectedProducer.properties.length > 0) {
        console.log('📋 Nomes das propriedades:', selectedProducer.properties.map(p => p.name));
      }
    }
  }, [formData.producerId, producers]);

  // Função para testar a seleção
  const testSelection = () => {
    console.log('🧪 Testando seleção:');
    console.log('🧪 Produtores disponíveis:', producers?.length || 0);
    console.log('🧪 Produtor selecionado:', formData.producerId);
    console.log('🧪 Propriedade selecionada:', formData.propertyId);
    if (formData.producerId && producers) {
      const selectedProducer = producers.find(p => p._id === formData.producerId);
      console.log('🧪 Propriedades do produtor selecionado:', selectedProducer?.properties);
    }
  };

  const handleSubmit = async () => {
    if (!formData.producerId) {
      Alert.alert("Erro", "Por favor, selecione um produtor");
      return;
    }

    if (!formData.propertyId) {
      Alert.alert("Erro", "Por favor, selecione uma propriedade");
      return;
    }

    if (!formData.notes.trim()) {
      Alert.alert("Erro", "Por favor, adicione observações sobre a visita");
      return;
    }

    if (!location) {
      Alert.alert("Erro", "Não foi possível obter a localização. Por favor, tente novamente.");
      return;
    }

    // Calculate rating based on technical data
    const rating = (technicalData.seedQuality + technicalData.soilCondition + technicalData.climate + technicalData.pests + technicalData.generalStatus) / 5;

    setLoading(true);
    try {
      // Criar visita
      const visitId = await createVisit({
        producerId: formData.producerId,
        propertyId: formData.propertyId,
        date: formData.date,
        type: formData.type,
        notes: formData.notes,
        rating: rating,
        gpsLatitude: location.latitude,
        gpsLongitude: location.longitude,
        photos: photos.map(photo => photo.uri)
      });

      Alert.alert("Sucesso", "Visita registrada com sucesso!");
      navigation.goBack();
    } catch (error) {
      Alert.alert("Erro", "Erro ao registrar visita");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const renderStarRating = (label: string, value: number, onChange: (value: number) => void) => (
    <View style={styles.ratingContainer}>
      <Text style={styles.ratingLabel}>{label}</Text>
      <View style={styles.starsContainer}>
        {[1, 2, 3, 4, 5].map((star) => (
          <TouchableOpacity
            key={star}
            style={styles.starButton}
            onPress={() => onChange(star)}
          >
            <Text style={[styles.star, star <= value && styles.starFilled]}>
              ★
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Nova Visita Técnica</Text>
          <Text style={styles.subtitle}>
            Registre os dados da visita com localização e fotos
          </Text>
        </View>

        {/* Loading de produtores */}
        {producersLoading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color={colors.primary} />
            <Text style={styles.loadingText}>Carregando produtores...</Text>
          </View>
        )}

        {/* Erro de produtores */}
        {producersError && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>Erro ao carregar produtores: {producersError}</Text>
          </View>
        )}

        {/* Seleção de Produtor e Propriedade */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Informações da Visita</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Produtor *</Text>
            <Pressable 
              style={({ pressed }) => [
                styles.customSelector,
                !producersLoading && producers && producers.length > 0 ? styles.customSelectorActive : styles.customSelectorDisabled,
                pressed && styles.customSelectorPressed
              ]}
              onPress={() => {
                if (producers && producers.length > 0) {
                  // Abrir modal ou dropdown customizado
                  Alert.alert(
                    "Selecionar Produtor",
                    "Escolha um produtor da lista",
                    [
                      { text: "Cancelar", style: "cancel" },
                      ...producers.map(producer => ({
                        text: producer.name,
                        onPress: () => {
                          setFormData(prev => ({ ...prev, producerId: producer._id, propertyId: "" }));
                          console.log('👨‍🌾 Produtor selecionado:', producer.name);
                        }
                      }))
                    ]
                  );
                }
              }}
              disabled={producersLoading || !producers || producers.length === 0}
              accessibilityRole="button"
              accessibilityLabel="Selecionar Produtor"
              accessibilityHint={formData.producerId ? "Produtor já selecionado, toque para alterar" : "Toque para selecionar um produtor"}
              accessibilityState={{
                disabled: producersLoading || !producers || producers.length === 0,
                selected: !!formData.producerId
              }}
            >
              <View style={styles.selectorContent}>
                <View style={styles.selectorLeftContent}>
                  <Text style={styles.selectorEmoji}>👨‍🌾</Text>
                  <Text style={[
                    styles.selectorText,
                    formData.producerId ? styles.selectorTextSelected : styles.selectorTextPlaceholder
                  ]}>
                    {formData.producerId 
                      ? producers?.find(p => p._id === formData.producerId)?.name || "Produtor não encontrado"
                      : "Selecione um produtor"
                    }
                  </Text>
                </View>
                <Text style={[
                  styles.selectorIcon,
                  !producersLoading && producers && producers.length > 0 ? styles.selectorIconActive : styles.selectorIconDisabled
                ]}>
                  ⌄
                </Text>
              </View>
            </Pressable>
            {!producersLoading && (!producers || producers.length === 0) && (
              <Text style={styles.helperText}>👨‍🌾 Cadastre um produtor primeiro antes de criar uma visita</Text>
            )}
            {producersLoading && (
              <Text style={styles.helperText}>⏳ Carregando produtores...</Text>
            )}
            {formData.producerId && !producersLoading && (
              <Text style={styles.successText}>✅ Produtor selecionado com sucesso</Text>
            )}
          </View>

          {/* Botão de teste temporário para debug */}
          <TouchableOpacity 
            style={[styles.photoButton, { backgroundColor: colors.warning, marginBottom: spacing.md }]}
            onPress={testSelection}
          >
            <Text style={styles.photoButtonText}>🧪 Testar Seleção (Debug)</Text>
          </TouchableOpacity>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Propriedade *</Text>
            <Pressable 
              style={({ pressed }) => [
                styles.customSelector,
                formData.producerId ? styles.customSelectorActive : styles.customSelectorDisabled,
                pressed && styles.customSelectorPressed
              ]}
              onPress={() => {
                if (formData.producerId && producers && producers.length > 0) {
                  const selectedProducer = producers.find(p => p._id === formData.producerId);
                  if (selectedProducer?.properties && selectedProducer.properties.length > 0) {
                    Alert.alert(
                      "🏡 Selecionar Propriedade",
                      "Escolha uma propriedade da lista:",
                      [
                        { text: "Cancelar", style: "cancel" },
                        ...selectedProducer.properties.map(property => ({
                          text: `🏡 ${property.name}`,
                          onPress: () => {
                            setFormData(prev => ({ ...prev, propertyId: property._id }));
                            console.log('🏡 Propriedade selecionada:', property.name);
                            // Feedback visual de sucesso
                            setTimeout(() => {
                              // Pequeno delay para dar feedback visual
                            }, 100);
                          }
                        }))
                      ]
                    );
                  } else {
                    Alert.alert("🏡 Sem Propriedades", "Este produtor não tem propriedades cadastradas.");
                  }
                } else {
                  Alert.alert("👨‍🌾 Selecione um Produtor", "Por favor, selecione um produtor primeiro.");
                }
              }}
              disabled={!formData.producerId}
              accessibilityRole="button"
              accessibilityLabel="Selecionar Propriedade"
              accessibilityHint={formData.propertyId ? "Propriedade já selecionada, toque para alterar" : formData.producerId ? "Toque para selecionar uma propriedade" : "Selecione um produtor primeiro"}
              accessibilityState={{
                disabled: !formData.producerId,
                selected: !!formData.propertyId
              }}
            >
              <View style={styles.selectorContent}>
                <View style={styles.selectorLeftContent}>
                  <Text style={styles.selectorEmoji}>🏡</Text>
                  <Text style={[
                    styles.selectorText,
                    formData.propertyId ? styles.selectorTextSelected : styles.selectorTextPlaceholder
                  ]}>
                    {formData.propertyId && formData.producerId && producers
                      ? (() => {
                          const selectedProducer = producers.find(p => p._id === formData.producerId);
                          const selectedProperty = selectedProducer?.properties?.find(p => p._id === formData.propertyId);
                          return selectedProperty?.name || "Propriedade não encontrada";
                        })()
                      : formData.producerId 
                        ? "Selecione uma propriedade"
                        : "Selecione um produtor primeiro"
                    }
                  </Text>
                </View>
                <Text style={[
                  styles.selectorIcon,
                  formData.producerId ? styles.selectorIconActive : styles.selectorIconDisabled
                ]}>
                  ⌄
                </Text>
              </View>
            </Pressable>
            {formData.producerId && (() => {
              const selectedProducer = producers.find(p => p._id === formData.producerId);
              return !selectedProducer?.properties || selectedProducer.properties.length === 0 ? (
                <Text style={styles.helperText}>🏡 Este produtor não tem propriedades cadastradas</Text>
              ) : (
                <Text style={styles.helperText}>📍 {selectedProducer.properties.length} propriedade(s) disponível(eis)</Text>
              );
            })()}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Data da Visita *</Text>
            <TextInput
              style={styles.input}
              value={formData.date}
              onChangeText={(text) => setFormData(prev => ({ ...prev, date: text }))}
              placeholder="DD/MM/AAAA"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Tipo de Visita *</Text>
            <View style={styles.visitTypeContainer}>
              {[
                { value: 'initial', label: '🔍 Inicial', description: 'Primeira visita ao produtor' },
                { value: 'monitoring', label: '📊 Acompanhamento', description: 'Visita de rotina' },
                { value: 'harvest', label: '🌾 Colheita', description: 'Acompanhamento de colheita' },
                { value: 'emergency', label: '🚨 Emergência', description: 'Problema urgente' }
              ].map((type) => (
                <TouchableOpacity
                  key={type.value}
                  style={[
                    styles.visitTypeButton,
                    formData.type === type.value && styles.visitTypeButtonSelected
                  ]}
                  onPress={() => setFormData(prev => ({ ...prev, type: type.value as any }))}
                >
                  <Text style={[
                    styles.visitTypeLabel,
                    formData.type === type.value && styles.visitTypeLabelSelected
                  ]}>
                    {type.label}
                  </Text>
                  <Text style={[
                    styles.visitTypeDescription,
                    formData.type === type.value && styles.visitTypeDescriptionSelected
                  ]}>
                    {type.description}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* Localização */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Localização</Text>
          
          {locationLoading && (
            <View style={styles.locationLoading}>
              <ActivityIndicator size="small" color={colors.primary} />
              <Text style={styles.locationLoadingText}>Obtendo localização...</Text>
            </View>
          )}

          {locationError && (
            <View style={styles.locationError}>
              <Text style={styles.locationErrorText}>{locationError}</Text>
              <TouchableOpacity style={styles.retryButton} onPress={getCurrentLocation}>
                <Text style={styles.retryButtonText}>Tentar Novamente</Text>
              </TouchableOpacity>
            </View>
          )}

          {location && (
            <View style={styles.locationInfo}>
              <Text style={styles.locationText}>
                📍 Latitude: {location.latitude.toFixed(6)}
              </Text>
              <Text style={styles.locationText}>
                📍 Longitude: {location.longitude.toFixed(6)}
              </Text>
              <Text style={styles.locationText}>
                🎯 Precisão: ±{location.accuracy.toFixed(1)}m
              </Text>
              {location.address && (
                <Text style={styles.locationText}>
                  📍 {location.address}
                </Text>
              )}
            </View>
          )}
        </View>

        {/* Fotos */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Fotos da Visita</Text>
          
          <View style={styles.photoButtons}>
            <TouchableOpacity
              style={[styles.photoButton, cameraLoading && styles.buttonDisabled]}
              onPress={takePhoto}
              disabled={cameraLoading}
            >
              <Text style={styles.photoButtonText}>📷 Tirar Foto</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.photoButton, cameraLoading && styles.buttonDisabled]}
              onPress={pickFromGallery}
              disabled={cameraLoading}
            >
              <Text style={styles.photoButtonText}>🖼️ Galeria</Text>
            </TouchableOpacity>
          </View>

          {photos.length > 0 && (
            <View style={styles.photosContainer}>
              {photos.map((photo, index) => (
                <View key={index} style={styles.photoContainer}>
                  <Image source={{ uri: photo.uri }} style={styles.photo} />
                  {photo.location && (
                    <View style={styles.photoLocation}>
                      <Text style={styles.photoLocationText}>
                        📍 {photo.location.latitude.toFixed(6)}, {photo.location.longitude.toFixed(6)}
                      </Text>
                    </View>
                  )}
                  <TouchableOpacity
                    style={styles.removePhotoButton}
                    onPress={() => removePhoto(photo.uri)}
                  >
                    <Text style={styles.removePhotoText}>×</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Avaliação Técnica */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Avaliação Técnica</Text>
          
          {renderStarRating("Qualidade da Semente", technicalData.seedQuality, (value) => 
            setTechnicalData(prev => ({ ...prev, seedQuality: value }))
          )}
          
          {renderStarRating("Condição do Solo", technicalData.soilCondition, (value) => 
            setTechnicalData(prev => ({ ...prev, soilCondition: value }))
          )}
          
          {renderStarRating("Clima", technicalData.climate, (value) => 
            setTechnicalData(prev => ({ ...prev, climate: value }))
          )}
          
          {renderStarRating("Pragas/Doenças", technicalData.pests, (value) => 
            setTechnicalData(prev => ({ ...prev, pests: value }))
          )}
          
          {renderStarRating("Estado Geral", technicalData.generalStatus, (value) => 
            setTechnicalData(prev => ({ ...prev, generalStatus: value }))
          )}
        </View>

        {/* Observações */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Observações</Text>
          
          <TextInput
            style={[styles.input, styles.textArea]}
            value={formData.notes}
            onChangeText={(text) => setFormData(prev => ({ ...prev, notes: text }))}
            placeholder="Descreva suas observações sobre a visita..."
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {/* Botão de Enviar */}
        <TouchableOpacity
          style={[styles.submitButton, loading && styles.buttonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          <Text style={styles.submitButtonText}>
            {loading ? "Registrando Visita..." : "Registrar Visita"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    // Responsividade para diferentes tamanhos de tela
    maxWidth: 600, // Limite máximo para telas muito grandes
    alignSelf: "center", // Centralizar o conteúdo
    width: "100%", // Garantir que ocupe a largura disponível
  },
  header: {
    marginBottom: spacing.xl,
  },
  title: {
    fontSize: typography.h1,
    fontWeight: "bold",
    color: colors.text,
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: typography.body2,
    color: colors.textSecondary,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    fontSize: typography.h3,
    fontWeight: "600",
    color: colors.text,
    marginBottom: spacing.md,
  },
  inputGroup: {
    marginBottom: spacing.md,
    width: "100%",
    maxWidth: 500, // Limite máximo para telas grandes
    alignSelf: "center", // Centralizar em telas grandes
  },
  label: {
    fontSize: typography.body2,
    color: colors.text,
    marginBottom: spacing.xs,
    fontWeight: "500",
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: spacing.md,
    fontSize: typography.body1,
    color: colors.text,
  },
  textArea: {
    height: 100,
    textAlignVertical: "top",
  },
  pickerContainer: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    overflow: "hidden",
  },
  picker: {
    height: 50,
  },
  locationLoading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.md,
  },
  locationLoadingText: {
    marginLeft: spacing.sm,
    color: colors.textSecondary,
  },
  locationError: {
    backgroundColor: colors.error + "20",
    borderRadius: 8,
    padding: spacing.md,
    alignItems: "center",
  },
  locationErrorText: {
    color: colors.error,
    marginBottom: spacing.sm,
  },
  retryButton: {
    backgroundColor: colors.error,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  retryButtonText: {
    color: colors.surface,
    fontWeight: "600",
  },
  locationInfo: {
    backgroundColor: colors.primary + "10",
    borderRadius: 8,
    padding: spacing.md,
  },
  locationText: {
    fontSize: typography.body2,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  photoButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: spacing.md,
  },
  photoButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    padding: spacing.md,
    flex: 1,
    marginHorizontal: 4,
    alignItems: "center",
  },
  photoButtonText: {
    color: colors.surface,
    fontSize: typography.body2,
    fontWeight: "600",
  },
  photosContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: spacing.sm,
  },
  photoContainer: {
    position: "relative",
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
  },
  photo: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  removePhotoButton: {
    position: "absolute",
    top: -8,
    right: -8,
    backgroundColor: colors.error,
    borderRadius: 12,
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
    elevation: 2,
  },
  removePhotoText: {
    color: colors.surface,
    fontSize: 16,
    fontWeight: "bold",
  },
  photoLocation: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    padding: 4,
  },
  photoLocationText: {
    color: colors.surface,
    fontSize: 10,
    textAlign: "center",
    fontWeight: "500",
  },
  ratingContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  ratingLabel: {
    fontSize: typography.body2,
    color: colors.text,
    flex: 1,
  },
  starsContainer: {
    flexDirection: "row",
  },
  starButton: {
    paddingHorizontal: 2,
  },
  star: {
    fontSize: 24,
    color: colors.border,
  },
  starFilled: {
    color: colors.warning,
  },
  submitButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    padding: spacing.md,
    alignItems: "center",
    marginTop: spacing.lg,
  },
  submitButtonText: {
    color: colors.surface,
    fontSize: typography.body1,
    fontWeight: "600",
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  loadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.md,
    backgroundColor: colors.primary + "10",
    borderRadius: 8,
    marginBottom: spacing.md,
  },
  loadingText: {
    marginLeft: spacing.sm,
    color: colors.primary,
    fontSize: typography.body2,
  },
  errorContainer: {
    backgroundColor: colors.error + "20",
    borderRadius: 8,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.error + "30",
  },
  errorText: {
    color: colors.error,
    fontSize: typography.body2,
    textAlign: "center",
  },
  helperText: {
    fontSize: typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    fontStyle: "italic",
    lineHeight: 18,
    fontWeight: "400",
  },
  visitTypeContainer: {
    flexDirection: "row" as const,
    flexWrap: "wrap" as const,
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  visitTypeButton: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.md,
    flex: 1,
    minWidth: "45%",
    alignItems: "center" as const,
    marginBottom: spacing.sm,
  },
  visitTypeButtonSelected: {
    backgroundColor: colors.primary + "10",
    borderColor: colors.primary,
    borderWidth: 2,
  },
  visitTypeLabel: {
    fontSize: typography.body1,
    fontWeight: "600",
    color: colors.text,
    marginBottom: spacing.xs,
    textAlign: "center" as const,
  },
  visitTypeLabelSelected: {
    color: colors.primary,
  },
  visitTypeDescription: {
    fontSize: typography.caption,
    color: colors.textSecondary,
    textAlign: "center" as const,
    lineHeight: 16,
  },
  visitTypeDescriptionSelected: {
    color: colors.primary + "80",
  },
  // Estilos dos seletores customizados
  customSelector: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    marginBottom: spacing.xs,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    minHeight: 56, // Altura mínima para fácil toque
    transitionProperty: "all",
    transitionDuration: "200ms",
    transitionTimingFunction: "ease-in-out",
    // Responsividade
    paddingHorizontal: spacing.lg, // Mais padding em telas maiores
  },
  customSelectorActive: {
    borderColor: colors.primary,
    borderWidth: 2,
    backgroundColor: colors.primary + "05",
    elevation: 3,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    transform: [{ translateY: -1 }], // Leve elevação visual
  },
  customSelectorDisabled: {
    backgroundColor: colors.background,
    borderColor: colors.border + "40",
    opacity: 0.6,
    elevation: 0,
    shadowOpacity: 0,
  },
  selectorContent: {
    flexDirection: "row" as const,
    justifyContent: "space-between",
    alignItems: "center" as const,
  },
  selectorLeftContent: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    flex: 1,
  },
  selectorEmoji: {
    fontSize: 20,
    marginRight: spacing.sm,
  },
  selectorText: {
    fontSize: typography.body1,
    flex: 1,
    lineHeight: 24, // Melhor legibilidade
    fontWeight: "500",
    minWidth: 0, // Previne overflow em telas pequenas
    // Responsividade
    fontSize: Math.min(typography.body1, 16), // Tamanho máximo para evitar overflow
  },
  selectorTextSelected: {
    color: colors.text,
    fontWeight: "600", // Mais peso para itens selecionados
    fontSize: typography.body1,
  },
  selectorTextPlaceholder: {
    color: colors.textSecondary + "80",
    fontStyle: "italic",
    fontSize: typography.body1,
  },
  selectorIcon: {
    fontSize: 16,
    marginLeft: spacing.sm,
  },
  selectorIconActive: {
    color: colors.primary,
    transform: [{ rotate: "180deg" }], // Seta para cima quando ativo
    fontSize: 18,
  },
  selectorIconDisabled: {
    color: colors.textSecondary + "60",
  },
  customSelectorPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.9,
    elevation: 1,
    shadowOpacity: 0.04,
  },
  successText: {
    fontSize: typography.caption,
    color: colors.statusApproved,
    marginTop: spacing.xs,
    fontWeight: "500",
    backgroundColor: colors.statusApproved + "15",
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 6,
    alignSelf: "flex-start",
  },
});
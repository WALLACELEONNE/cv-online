import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { colors, spacing, typography } from "../../constants/colors";
import { useProducersOffline } from "../../hooks/useProducersOffline";

interface ProducerFormData {
  name: string;
  cpfCnpj: string;
  phone: string;
  email: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  complement?: string;
}

interface PropertyFormData {
  name: string;
  type: "fazenda" | "sítio" | "chácara";
  totalArea: string;
  cultivatedArea: string;
  latitude: string;
  longitude: string;
  address: string;
  cultures: string[];
  hasIrrigation: boolean;
  hasStorage: boolean;
  hasMachinery: boolean;
  soilType: string;
}

export default function ProducerFormScreen() {
  const navigation = useNavigation();
  const { createProducer } = useProducersOffline();
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState<"producer" | "property">("producer");
  
  const [producerData, setProducerData] = useState<ProducerFormData>({
    name: "",
    cpfCnpj: "",
    phone: "",
    email: "",
    street: "",
    city: "",
    state: "",
    zipCode: "",
    complement: "",
  });

  const [propertyData, setPropertyData] = useState<PropertyFormData>({
    name: "",
    type: "fazenda",
    totalArea: "",
    cultivatedArea: "",
    latitude: "",
    longitude: "",
    address: "",
    cultures: [],
    hasIrrigation: false,
    hasStorage: false,
    hasMachinery: false,
    soilType: "",
  });

  const [newCulture, setNewCulture] = useState("");

  const formatCPFCNPJ = (value: string): string => {
    const cleaned = value.replace(/\D/g, "");
    if (cleaned.length <= 11) {
      return cleaned.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
    } else {
      return cleaned.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5");
    }
  };

  const formatPhone = (value: string): string => {
    const cleaned = value.replace(/\D/g, "");
    if (cleaned.length <= 10) {
      return cleaned.replace(/(\d{2})(\d{4})(\d{4})/, "($1) $2-$3");
    } else {
      return cleaned.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3");
    }
  };

  const formatCEP = (value: string): string => {
    const cleaned = value.replace(/\D/g, "");
    return cleaned.replace(/(\d{5})(\d{3})/, "$1-$2");
  };

  const handleProducerSubmit = async () => {
    if (!producerData.name || !producerData.cpfCnpj || !producerData.phone) {
      Alert.alert("Erro", "Por favor, preencha os campos obrigatórios");
      return;
    }

    setLoading(true);
    try {
      // Avançar para o formulário de propriedade
      setCurrentStep("property");
    } catch (error) {
      Alert.alert("Erro", "Erro ao processar dados do produtor");
    } finally {
      setLoading(false);
    }
  };

  const handlePropertySubmit = async () => {
    if (!propertyData.name || !propertyData.totalArea || !propertyData.cultivatedArea) {
      Alert.alert("Erro", "Por favor, preencha os campos obrigatórios da propriedade");
      return;
    }

    setLoading(true);
    try {
      // Criar produtor no modo offline
      const newProducer = await createProducer({
        name: producerData.name,
        cpfCnpj: producerData.cpfCnpj,
        phone: producerData.phone,
        email: producerData.email,
        address: {
          street: producerData.street,
          city: producerData.city,
          state: producerData.state,
          zipCode: producerData.zipCode,
          complement: producerData.complement || undefined,
        },
        properties: [{
          name: propertyData.name,
          type: propertyData.type,
          totalArea: parseFloat(propertyData.totalArea),
          cultivatedArea: parseFloat(propertyData.cultivatedArea),
          location: {
            latitude: parseFloat(propertyData.latitude) || 0,
            longitude: parseFloat(propertyData.longitude) || 0,
            address: propertyData.address,
          },
          cultures: propertyData.cultures,
          infrastructure: {
            hasIrrigation: propertyData.hasIrrigation,
            hasStorage: propertyData.hasStorage,
            hasMachinery: propertyData.hasMachinery,
            soilType: propertyData.soilType,
          },
        }],
        creditStatus: "pending",
        creditScore: 0,
      });

      Alert.alert(
        "Sucesso",
        "Produtor e propriedade cadastrados com sucesso!",
        [{ text: "OK", onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      Alert.alert("Erro", "Erro ao cadastrar produtor e propriedade");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const addCulture = () => {
    if (newCulture.trim() && !propertyData.cultures.includes(newCulture.trim())) {
      setPropertyData(prev => ({
        ...prev,
        cultures: [...prev.cultures, newCulture.trim()]
      }));
      setNewCulture("");
    }
  };

  const removeCulture = (culture: string) => {
    setPropertyData(prev => ({
      ...prev,
      cultures: prev.cultures.filter(c => c !== culture)
    }));
  };

  const renderProducerForm = () => (
    <View style={styles.formContainer}>
      <Text style={styles.sectionTitle}>Dados do Produtor</Text>
      
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Nome Completo *</Text>
        <TextInput
          style={styles.input}
          value={producerData.name}
          onChangeText={(text) => setProducerData(prev => ({ ...prev, name: text }))}
          placeholder="Digite o nome completo"
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>CPF/CNPJ *</Text>
        <TextInput
          style={styles.input}
          value={producerData.cpfCnpj}
          onChangeText={(text) => setProducerData(prev => ({ ...prev, cpfCnpj: formatCPFCNPJ(text) }))}
          placeholder="000.000.000-00 ou 00.000.000/0000-00"
          keyboardType="numeric"
          maxLength={18}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Telefone *</Text>
        <TextInput
          style={styles.input}
          value={producerData.phone}
          onChangeText={(text) => setProducerData(prev => ({ ...prev, phone: formatPhone(text) }))}
          placeholder="(00) 00000-0000"
          keyboardType="phone-pad"
          maxLength={15}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          value={producerData.email}
          onChangeText={(text) => setProducerData(prev => ({ ...prev, email: text }))}
          placeholder="email@exemplo.com"
          keyboardType="email-address"
          autoCapitalize="none"
        />
      </View>

      <Text style={styles.sectionTitle}>Endereço</Text>
      
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Rua</Text>
        <TextInput
          style={styles.input}
          value={producerData.street}
          onChangeText={(text) => setProducerData(prev => ({ ...prev, street: text }))}
          placeholder="Rua, número"
        />
      </View>

      <View style={styles.row}>
        <View style={[styles.inputGroup, styles.halfWidth]}>
          <Text style={styles.label}>Cidade</Text>
          <TextInput
            style={styles.input}
            value={producerData.city}
            onChangeText={(text) => setProducerData(prev => ({ ...prev, city: text }))}
            placeholder="Cidade"
          />
        </View>

        <View style={[styles.inputGroup, styles.quarterWidth]}>
          <Text style={styles.label}>Estado</Text>
          <TextInput
            style={styles.input}
            value={producerData.state}
            onChangeText={(text) => setProducerData(prev => ({ ...prev, state: text.toUpperCase() }))}
            placeholder="UF"
            maxLength={2}
          />
        </View>
      </View>

      <View style={styles.row}>
        <View style={[styles.inputGroup, styles.halfWidth]}>
          <Text style={styles.label}>CEP</Text>
          <TextInput
            style={styles.input}
            value={producerData.zipCode}
            onChangeText={(text) => setProducerData(prev => ({ ...prev, zipCode: formatCEP(text) }))}
            placeholder="00000-000"
            keyboardType="numeric"
            maxLength={9}
          />
        </View>

        <View style={[styles.inputGroup, styles.halfWidth]}>
          <Text style={styles.label}>Complemento</Text>
          <TextInput
            style={styles.input}
            value={producerData.complement}
            onChangeText={(text) => setProducerData(prev => ({ ...prev, complement: text }))}
            placeholder="Apto, bloco, etc."
          />
        </View>
      </View>

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleProducerSubmit}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? "Processando..." : "Próximo - Dados da Propriedade"}
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderPropertyForm = () => (
    <View style={styles.formContainer}>
      <Text style={styles.sectionTitle}>Dados da Propriedade</Text>
      
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Nome da Propriedade *</Text>
        <TextInput
          style={styles.input}
          value={propertyData.name}
          onChangeText={(text) => setPropertyData(prev => ({ ...prev, name: text }))}
          placeholder="Fazenda Esperança"
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Tipo de Propriedade</Text>
        <View style={styles.radioGroup}>
          {["fazenda", "sítio", "chácara"].map((type) => (
            <TouchableOpacity
              key={type}
              style={[
                styles.radioButton,
                propertyData.type === type && styles.radioButtonSelected
              ]}
              onPress={() => setPropertyData(prev => ({ ...prev, type: type as any }))}
            >
              <Text style={[
                styles.radioButtonText,
                propertyData.type === type && styles.radioButtonTextSelected
              ]}>
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.row}>
        <View style={[styles.inputGroup, styles.halfWidth]}>
          <Text style={styles.label}>Área Total (hectares) *</Text>
          <TextInput
            style={styles.input}
            value={propertyData.totalArea}
            onChangeText={(text) => setPropertyData(prev => ({ ...prev, totalArea: text }))}
            placeholder="100.5"
            keyboardType="decimal-pad"
          />
        </View>

        <View style={[styles.inputGroup, styles.halfWidth]}>
          <Text style={styles.label}>Área Cultivada (hectares) *</Text>
          <TextInput
            style={styles.input}
            value={propertyData.cultivatedArea}
            onChangeText={(text) => setPropertyData(prev => ({ ...prev, cultivatedArea: text }))}
            placeholder="80.0"
            keyboardType="decimal-pad"
          />
        </View>
      </View>

      <Text style={styles.sectionTitle}>Localização</Text>
      
      <View style={styles.row}>
        <View style={[styles.inputGroup, styles.halfWidth]}>
          <Text style={styles.label}>Latitude</Text>
          <TextInput
            style={styles.input}
            value={propertyData.latitude}
            onChangeText={(text) => setPropertyData(prev => ({ ...prev, latitude: text }))}
            placeholder="-23.5505"
            keyboardType="decimal-pad"
          />
        </View>

        <View style={[styles.inputGroup, styles.halfWidth]}>
          <Text style={styles.label}>Longitude</Text>
          <TextInput
            style={styles.input}
            value={propertyData.longitude}
            onChangeText={(text) => setPropertyData(prev => ({ ...prev, longitude: text }))}
            placeholder="-46.6333"
            keyboardType="decimal-pad"
          />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Endereço da Propriedade</Text>
        <TextInput
          style={styles.input}
          value={propertyData.address}
          onChangeText={(text) => setPropertyData(prev => ({ ...prev, address: text }))}
          placeholder="Rodovia BR-163, km 45"
        />
      </View>

      <Text style={styles.sectionTitle}>Culturas</Text>
      
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Adicionar Cultura</Text>
        <View style={styles.cultureInputContainer}>
          <TextInput
            style={[styles.input, styles.cultureInput]}
            value={newCulture}
            onChangeText={setNewCulture}
            placeholder="Soja, Milho, Trigo, etc."
            onSubmitEditing={addCulture}
          />
          <TouchableOpacity style={styles.addButton} onPress={addCulture}>
            <Text style={styles.addButtonText}>+</Text>
          </TouchableOpacity>
        </View>
      </View>

      {propertyData.cultures.length > 0 && (
        <View style={styles.culturesList}>
          {propertyData.cultures.map((culture, index) => (
            <View key={index} style={styles.cultureItem}>
              <Text style={styles.cultureText}>{culture}</Text>
              <TouchableOpacity
                style={styles.removeButton}
                onPress={() => removeCulture(culture)}
              >
                <Text style={styles.removeButtonText}>×</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}

      <Text style={styles.sectionTitle}>Infraestrutura</Text>
      
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Tipo de Solo</Text>
        <TextInput
          style={styles.input}
          value={propertyData.soilType}
          onChangeText={(text) => setPropertyData(prev => ({ ...prev, soilType: text }))}
          placeholder="Argiloso, Arenoso, Franco, etc."
        />
      </View>

      <View style={styles.checkboxGroup}>
        <TouchableOpacity
          style={styles.checkbox}
          onPress={() => setPropertyData(prev => ({ ...prev, hasIrrigation: !prev.hasIrrigation }))}
        >
          <View style={[styles.checkboxBox, propertyData.hasIrrigation && styles.checkboxBoxChecked]}>
            {propertyData.hasIrrigation && <Text style={styles.checkboxCheck}>✓</Text>}
          </View>
          <Text style={styles.checkboxLabel}>Possui Sistema de Irrigação</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.checkbox}
          onPress={() => setPropertyData(prev => ({ ...prev, hasStorage: !prev.hasStorage }))}
        >
          <View style={[styles.checkboxBox, propertyData.hasStorage && styles.checkboxBoxChecked]}>
            {propertyData.hasStorage && <Text style={styles.checkboxCheck}>✓</Text>}
          </View>
          <Text style={styles.checkboxLabel}>Possui Armazenamento</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.checkbox}
          onPress={() => setPropertyData(prev => ({ ...prev, hasMachinery: !prev.hasMachinery }))}
        >
          <View style={[styles.checkboxBox, propertyData.hasMachinery && styles.checkboxBoxChecked]}>
            {propertyData.hasMachinery && <Text style={styles.checkboxCheck}>✓</Text>}
          </View>
          <Text style={styles.checkboxLabel}>Possui Maquinário</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={[styles.button, styles.buttonSecondary]}
          onPress={() => setCurrentStep("producer")}
          disabled={loading}
        >
          <Text style={[styles.buttonText, styles.buttonTextSecondary]}>Voltar</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.buttonPrimary, loading && styles.buttonDisabled]}
          onPress={handlePropertySubmit}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? "Cadastrando..." : "Cadastrar Produtor"}
          </Text>
        </TouchableOpacity>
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
          <Text style={styles.title}>
            {currentStep === "producer" ? "Cadastrar Produtor" : "Dados da Propriedade"}
          </Text>
          <Text style={styles.subtitle}>
            {currentStep === "producer" 
              ? "Adicione um novo produtor ao sistema" 
              : "Informe os dados da propriedade agrícola"
            }
          </Text>
          <View style={styles.stepIndicator}>
            <View style={[styles.step, currentStep === "producer" && styles.stepActive]} />
            <View style={[styles.step, currentStep === "property" && styles.stepActive]} />
          </View>
        </View>

        {currentStep === "producer" ? renderProducerForm() : renderPropertyForm()}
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
    padding: spacing.lg,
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
    marginBottom: spacing.md,
  },
  stepIndicator: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: spacing.md,
  },
  step: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.border,
    marginHorizontal: 4,
  },
  stepActive: {
    backgroundColor: colors.primary,
  },
  formContainer: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    fontSize: typography.h3,
    fontWeight: "600",
    color: colors.text,
    marginBottom: spacing.md,
    marginTop: spacing.lg,
  },
  inputGroup: {
    marginBottom: spacing.md,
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
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  halfWidth: {
    width: "48%",
  },
  quarterWidth: {
    width: "23%",
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    padding: spacing.md,
    alignItems: "center",
    marginTop: spacing.md,
  },
  buttonPrimary: {
    backgroundColor: colors.primary,
  },
  buttonSecondary: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  buttonText: {
    color: colors.surface,
    fontSize: typography.body1,
    fontWeight: "600",
  },
  buttonTextSecondary: {
    color: colors.primary,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: spacing.lg,
  },
  radioGroup: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  radioButton: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: spacing.md,
    alignItems: "center",
    flex: 1,
    marginHorizontal: 4,
  },
  radioButtonSelected: {
    backgroundColor: colors.primary + "20",
    borderColor: colors.primary,
  },
  radioButtonText: {
    color: colors.textSecondary,
    fontSize: typography.body2,
  },
  radioButtonTextSelected: {
    color: colors.primary,
    fontWeight: "600",
  },
  cultureInputContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  cultureInput: {
    flex: 1,
    marginRight: spacing.sm,
  },
  addButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    padding: spacing.md,
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  addButtonText: {
    color: colors.surface,
    fontSize: 18,
    fontWeight: "bold",
  },
  culturesList: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: spacing.sm,
  },
  cultureItem: {
    backgroundColor: colors.primary + "20",
    borderRadius: 16,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
    flexDirection: "row",
    alignItems: "center",
  },
  cultureText: {
    color: colors.primary,
    fontSize: typography.body2,
    marginRight: spacing.sm,
  },
  removeButton: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  removeButtonText: {
    color: colors.surface,
    fontSize: 12,
    fontWeight: "bold",
  },
  checkboxGroup: {
    marginTop: spacing.sm,
  },
  checkbox: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  checkboxBox: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 4,
    marginRight: spacing.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxBoxChecked: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  checkboxCheck: {
    color: colors.surface,
    fontSize: 12,
    fontWeight: "bold",
  },
  checkboxLabel: {
    fontSize: typography.body2,
    color: colors.text,
  },
});
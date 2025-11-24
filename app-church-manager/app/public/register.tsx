import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { PhotoPicker } from '@/components/ui/PhotoPicker';
import { Screen } from '@/components/ui/Screen';
import { api } from '@/convex/_generated/api';
import { useMutation, useQuery } from 'convex/react';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, Calendar, Mail, MapPin, Phone, User } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';

export default function PublicRegisterScreen() {
    const params = useLocalSearchParams();
    const [orgSlug, setOrgSlug] = useState<string>(params.slug as string || '');

    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [birthDate, setBirthDate] = useState('');
    const [address, setAddress] = useState('');
    const [photoStorageId, setPhotoStorageId] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const submitRegistration = useMutation(api.registration.submit);

    // Obter URL da foto se houver
    const photoUrl = useQuery(
        api.storage.getImageUrl,
        photoStorageId ? { storageId: photoStorageId } : "skip"
    );

    const handleSubmit = async () => {
        if (!orgSlug.trim()) {
            Alert.alert('Erro', 'Código da igreja não foi informado.');
            return;
        }
        if (!fullName.trim()) {
            Alert.alert('Atenção', 'Nome completo é obrigatório.');
            return;
        }

        // Validar formato da data se foi informada
        if (birthDate) {
            const dateRegex = /^\d{2}\/\d{2}\/\d{4}$/;
            if (!dateRegex.test(birthDate)) {
                Alert.alert('Atenção', 'Data de nascimento inválida. Use o formato DD/MM/AAAA.');
                return;
            }

            const parts = birthDate.split('/');
            const day = parseInt(parts[0], 10);
            const month = parseInt(parts[1], 10);
            const year = parseInt(parts[2], 10);

            const date = new Date(year, month - 1, day);
            if (date.getDate() !== day || date.getMonth() !== month - 1 || date.getFullYear() !== year) {
                Alert.alert('Atenção', 'Data de nascimento inválida.');
                return;
            }

            if (date > new Date()) {
                Alert.alert('Atenção', 'Data de nascimento não pode ser futura.');
                return;
            }
        }

        setLoading(true);
        try {
            await submitRegistration({
                orgSlug: orgSlug.trim().toLowerCase(),
                fullName: fullName.trim(),
                email: email.trim() || undefined,
                phone: phone.trim() || undefined,
                birthDate: birthDate.trim() || undefined,
                address: address.trim() || undefined,
                photoStorageId: photoStorageId || undefined,
            });
            setSuccess(true);
        } catch (error: any) {
            console.error(error);
            const errorMessage = error?.message || 'Não foi possível enviar o cadastro.';
            Alert.alert('Erro', errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const handleBirthDateChange = (text: string) => {
        const numbers = text.replace(/\D/g, '');

        let formatted = numbers;
        if (numbers.length >= 2) {
            formatted = numbers.substring(0, 2);
            if (numbers.length >= 3) {
                formatted += '/' + numbers.substring(2, 4);
                if (numbers.length >= 5) {
                    formatted += '/' + numbers.substring(4, 8);
                }
            }
        }

        setBirthDate(formatted);
    };

    if (success) {
        return (
            <Screen safeArea className="items-center justify-center px-6">
                <View className="bg-primary/20 p-6 rounded-full mb-6">
                    <User size={48} color="#CCFF00" />
                </View>
                <Text className="text-white text-2xl font-bold text-center mb-2">Cadastro Enviado!</Text>
                <Text className="text-muted text-center mb-8">
                    Seus dados foram enviados para a liderança da igreja.
                    Assim que aprovado, você fará parte do quadro de membros.
                </Text>
                <Button onPress={() => router.replace('/')} variant="outline">
                    Voltar ao Início
                </Button>
            </Screen>
        );
    }

    return (
        <Screen safeArea>
            <View className="px-6 py-4 flex-row items-center space-x-4 border-b border-border">
                <TouchableOpacity onPress={() => router.back()}>
                    <ArrowLeft color="white" size={24} />
                </TouchableOpacity>
                <Text className="text-white text-xl font-bold">Ficha de Membro</Text>
            </View>

            <ScrollView className="flex-1 px-6 py-6 space-y-4">
                <Text className="text-muted mb-4">
                    Preencha seus dados para solicitar o cadastro na igreja.
                </Text>

                <PhotoPicker
                    value={photoUrl || null}
                    onPhotoChange={setPhotoStorageId}
                />

                <Input
                    label="Código da Igreja *"
                    placeholder="Ex: minhaigreja"
                    value={orgSlug}
                    onChangeText={(text) => setOrgSlug(text.toLowerCase())}
                    autoCapitalize="none"
                    className="mb-2"
                />
                <Text className="text-muted text-xs mb-4">
                    Digite o código fornecido pela liderança da igreja
                </Text>

                <Input
                    label="Nome Completo *"
                    placeholder="Seu nome"
                    icon={<User size={20} color="#A1A1AA" />}
                    value={fullName}
                    onChangeText={setFullName}
                />

                <Input
                    label="Email"
                    placeholder="seu@email.com"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    icon={<Mail size={20} color="#A1A1AA" />}
                    value={email}
                    onChangeText={setEmail}
                />

                <Input
                    label="Telefone / WhatsApp"
                    placeholder="(00) 00000-0000"
                    keyboardType="phone-pad"
                    icon={<Phone size={20} color="#A1A1AA" />}
                    value={phone}
                    onChangeText={setPhone}
                />

                <Input
                    label="Data de Nascimento"
                    placeholder="DD/MM/AAAA"
                    icon={<Calendar size={20} color="#A1A1AA" />}
                    value={birthDate}
                    onChangeText={handleBirthDateChange}
                    keyboardType="numeric"
                    maxLength={10}
                />

                <Input
                    label="Endereço"
                    placeholder="Rua, Número, Bairro"
                    icon={<MapPin size={20} color="#A1A1AA" />}
                    value={address}
                    onChangeText={setAddress}
                />

                <View className="h-8" />
            </ScrollView>

            <View className="p-6 border-t border-border bg-background">
                <Button onPress={handleSubmit} isLoading={loading}>
                    Enviar Cadastro
                </Button>
            </View>
        </Screen>
    );
}

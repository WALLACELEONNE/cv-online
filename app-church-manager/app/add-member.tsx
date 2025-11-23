import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { MaskedInput } from '@/components/ui/MaskedInput';
import { Screen } from '@/components/ui/Screen';
import { api } from '@/convex/_generated/api';
import { parseUnmaskedDate, validateBrazilianPhone } from '@/lib/mask-utils';
import { useMutation } from 'convex/react';
import { router } from 'expo-router';
import { ArrowLeft, AtSign, Calendar, Map, Phone, User } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, Switch, Text, TouchableOpacity, View } from 'react-native';

type MemberRole = 'membro' | 'visitante';
type MemberPosition = 'lider' | 'pastor' | 'diacono' | 'presbitero' | 'outro' | undefined;

export default function AddMemberScreen() {
    const [role, setRole] = useState<MemberRole>('membro');
    const [position, setPosition] = useState<MemberPosition>(undefined);
    const [fullName, setFullName] = useState('');
    const [phone, setPhone] = useState('');
    const [email, setEmail] = useState('');
    const [birthDate, setBirthDate] = useState('');

    // Campos específicos para visitantes
    const [neighborhood, setNeighborhood] = useState('');
    const [city, setCity] = useState('');
    const [acceptedJesus, setAcceptedJesus] = useState(false);
    const [previousChurch, setPreviousChurch] = useState('');
    const [observation, setObservation] = useState('');

    const [loading, setLoading] = useState(false);

    const createPerson = useMutation(api.people.create);

    const handleSave = async () => {
        if (!fullName.trim()) {
            alert("Por favor, preencha o nome completo.");
            return;
        }

        // Validação de telefone se fornecido
        if (phone && !validateBrazilianPhone(phone)) {
            alert("Por favor, insira um telefone válido no formato brasileiro.");
            return;
        }

        setLoading(true);
        try {
            // Converte a data de nascimento se fornecida
            const birthDateTimestamp = birthDate ? parseUnmaskedDate(birthDate) : undefined;

            await createPerson({
                fullName: fullName.trim(),
                phone: phone.trim() || undefined,
                email: email.trim() || undefined,
                birthDate: birthDateTimestamp,
                role,
                position: role === 'membro' ? position : undefined, // Apenas membros podem ter cargo
                // Campos de visitante (serão undefined se não preenchidos)
                neighborhood: neighborhood.trim() || undefined,
                city: city.trim() || undefined,
                acceptedJesus: role === 'visitante' ? acceptedJesus : undefined,
                previousChurch: previousChurch.trim() || undefined,
                observation: observation.trim() || undefined,
            });

            alert("Cadastro realizado com sucesso!");
            router.back();
        } catch (error) {
            console.error("Erro ao salvar:", error);
            alert("Erro ao salvar cadastro. Tente novamente.");
        } finally {
            setLoading(false);
        }
    };

    const isMember = role === 'membro';
    const isVisitor = role === 'visitante';

    const positions: { value: MemberPosition; label: string }[] = [
        { value: undefined, label: 'Nenhum' },
        { value: 'lider', label: 'Líder' },
        { value: 'pastor', label: 'Pastor' },
        { value: 'diacono', label: 'Diácono' },
        { value: 'presbitero', label: 'Presbítero' },
        { value: 'outro', label: 'Outro' },
    ];

    return (
        <Screen safeArea>
            {/* Header */}
            <View className="px-6 py-4 flex-row items-center space-x-4 border-b border-border">
                <TouchableOpacity onPress={() => router.back()}>
                    <ArrowLeft color="white" size={24} />
                </TouchableOpacity>
                <Text className="text-white text-xl font-bold">Novo Cadastro</Text>
            </View>

            <ScrollView className="flex-1 px-6 py-6 space-y-6">
                {/* Avatar Placeholder */}
                <View className="items-center mb-4">
                    <View className="w-24 h-24 bg-surface rounded-full items-center justify-center border border-dashed border-muted">
                        <User color="#A1A1AA" size={40} />
                        <Text className="text-muted text-xs mt-2">Adicionar Foto</Text>
                    </View>
                </View>

                {/* Form */}
                <View className="space-y-4">
                    <Input
                        label="Nome Completo"
                        placeholder="Ex: João da Silva"
                        icon={<User size={20} color="#A1A1AA" />}
                        value={fullName}
                        onChangeText={setFullName}
                    />

                    <MaskedInput
                        label="Telefone / WhatsApp"
                        placeholder="(00) 00000-0000"
                        keyboardType="phone-pad"
                        icon={<Phone size={20} color="#A1A1AA" />}
                        value={phone}
                        onChangeText={(masked, unmasked) => setPhone(unmasked)}
                        maskType="phone"
                    />

                    <Input
                        label="Email (Opcional)"
                        placeholder="exemplo@email.com"
                        keyboardType="email-address"
                        icon={<AtSign size={20} color="#A1A1AA" />}
                        value={email}
                        onChangeText={setEmail}
                    />

                    <MaskedInput
                        label="Data de Nascimento (Opcional)"
                        placeholder="DD/MM/AAAA"
                        keyboardType="numeric"
                        icon={<Calendar size={20} color="#A1A1AA" />}
                        value={birthDate}
                        onChangeText={(masked, unmasked) => setBirthDate(unmasked)}
                        maskType="date"
                    />

                    {/* Role Selection */}
                    <View className="space-y-2">
                        <Text className="text-muted text-sm font-medium ml-1">Tipo de Cadastro</Text>
                        <View className="flex-row space-x-4">
                            <TouchableOpacity
                                onPress={() => setRole('membro')}
                                className={`flex-1 py-3 rounded-xl border ${role === 'membro' ? 'bg-primary border-primary' : 'bg-surface border-border'} items-center`}
                            >
                                <Text className={`font-bold ${role === 'membro' ? 'text-black' : 'text-muted'}`}>Membro</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={() => setRole('visitante')}
                                className={`flex-1 py-3 rounded-xl border ${role === 'visitante' ? 'bg-primary border-primary' : 'bg-surface border-border'} items-center`}
                            >
                                <Text className={`font-bold ${role === 'visitante' ? 'text-black' : 'text-muted'}`}>Visitante</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Cargo para Membros */}
                    {isMember && (
                        <View className="space-y-2 mt-4">
                            <Text className="text-muted text-sm font-medium ml-1">Cargo/Função (Opcional)</Text>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row space-x-2">
                                {positions.map((pos) => (
                                    <TouchableOpacity
                                        key={pos.label}
                                        onPress={() => setPosition(pos.value)}
                                        className={`px-4 py-2 rounded-xl border ${position === pos.value ? 'bg-primary/20 border-primary' : 'bg-surface border-border'} items-center`}
                                    >
                                        <Text className={`text-sm font-medium ${position === pos.value ? 'text-primary' : 'text-muted'}`}>
                                            {pos.label}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        </View>
                    )}

                    {/* Campos Específicos para Visitantes */}
                    {isVisitor && (
                        <View className="space-y-4 mt-6 pt-6 border-t border-border">
                            <Text className="text-white font-bold text-base mb-2">Informações do Visitante</Text>

                            <Input
                                label="Bairro"
                                placeholder="Ex: Centro"
                                icon={<Map size={20} color="#A1A1AA" />}
                                value={neighborhood}
                                onChangeText={setNeighborhood}
                            />

                            <Input
                                label="Cidade"
                                placeholder="Ex: São Paulo"
                                icon={<Map size={20} color="#A1A1AA" />}
                                value={city}
                                onChangeText={setCity}
                            />

                            <View className="flex-row items-center justify-between bg-surface border border-border rounded-xl px-4 py-4">
                                <Text className="text-white font-medium">Aceitou Jesus?</Text>
                                <Switch
                                    value={acceptedJesus}
                                    onValueChange={setAcceptedJesus}
                                    trackColor={{ false: '#3f3f46', true: '#CCFF00' }}
                                    thumbColor={acceptedJesus ? '#000' : '#f4f4f5'}
                                />
                            </View>

                            <Input
                                label="Já frequentou alguma igreja? (Opcional)"
                                placeholder="Ex: Igreja Batista da Paz"
                                value={previousChurch}
                                onChangeText={setPreviousChurch}
                            />

                            <Input
                                label="Observações (Opcional)"
                                placeholder="Informações adicionais sobre o visitante..."
                                multiline
                                numberOfLines={3}
                                className="h-24 py-3 items-start"
                                value={observation}
                                onChangeText={setObservation}
                            />
                        </View>
                    )}
                </View>
            </ScrollView>

            {/* Footer Actions */}
            <View className="p-6 border-t border-border bg-background">
                <Button onPress={handleSave} isLoading={loading}>
                    Salvar Cadastro
                </Button>
            </View>
        </Screen>
    );
}

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { MaskedInput } from '@/components/ui/MaskedInput';
import { PhoneLink } from '@/components/ui/PhoneLink';
import { Screen } from '@/components/ui/Screen';
import { api } from '@/convex/_generated/api';
import { Id } from '@/convex/_generated/dataModel';
import { formatPhone, parseUnmaskedDate, validateBrazilianPhone } from '@/lib/mask-utils';
import { useMutation, useQuery } from 'convex/react';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, Calendar, Mail, Map, Phone, User } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, Switch, Text, TouchableOpacity, View } from 'react-native';

type MemberRole = 'membro' | 'visitante';
type MemberPosition = 'lider' | 'pastor' | 'diacono' | 'presbitero' | 'outro' | undefined;

export default function EditMemberScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const memberId = id as Id<"people">;

    const person = useQuery(api.people.getById, { id: memberId });
    const updatePerson = useMutation(api.people.update);

    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [birthDate, setBirthDate] = useState('');
    const [role, setRole] = useState<MemberRole>('membro');
    const [position, setPosition] = useState<MemberPosition>(undefined);

    // Campos específicos para visitantes
    const [neighborhood, setNeighborhood] = useState('');
    const [city, setCity] = useState('');
    const [acceptedJesus, setAcceptedJesus] = useState(false);
    const [previousChurch, setPreviousChurch] = useState('');
    const [observation, setObservation] = useState('');

    const [loading, setLoading] = useState(false);

    // Carregar dados da pessoa
    useEffect(() => {
        if (person) {
            setFullName(person.fullName);
            setEmail(person.email || '');
            setRole(person.role as MemberRole);
            setPosition(person.position as MemberPosition);

            // Formatar telefone
            if (person.phone) {
                setPhone(person.phone.replace(/\D/g, ''));
            }

            // Formatar data de nascimento
            if (person.birthDate) {
                const date = new Date(person.birthDate);
                const day = date.getDate().toString().padStart(2, '0');
                const month = (date.getMonth() + 1).toString().padStart(2, '0');
                const year = date.getFullYear().toString();
                setBirthDate(`${day}${month}${year}`);
            }

            // Carregar campos de visitante
            if (person.neighborhood) setNeighborhood(person.neighborhood);
            if (person.city) setCity(person.city);
            if (person.acceptedJesus !== undefined) setAcceptedJesus(person.acceptedJesus);
            if (person.previousChurch) setPreviousChurch(person.previousChurch);
            if (person.observation) setObservation(person.observation);
        }
    }, [person]);

    const handleUpdate = async () => {
        if (!person) return;

        if (!fullName.trim()) {
            Alert.alert("Ops!", "Por favor, preencha o nome completo.");
            return;
        }

        // Validação de telefone
        if (phone && !validateBrazilianPhone(phone)) {
            Alert.alert("Ops!", "Telefone inválido. Use o formato: (00) 00000-0000");
            return;
        }

        setLoading(true);
        try {
            let birthTimestamp: number | undefined;

            if (birthDate) {
                birthTimestamp = parseUnmaskedDate(birthDate);
                if (!birthTimestamp) {
                    Alert.alert("Ops!", "Data de nascimento inválida. Use o formato DD/MM/AAAA");
                    setLoading(false);
                    return;
                }
            }

            await updatePerson({
                id: memberId,
                fullName: fullName.trim(),
                email: email.trim() || undefined,
                phone: phone ? formatPhone(phone) : undefined,
                birthDate: birthTimestamp,
                role,
                position: role === 'membro' ? position : undefined, // Apenas membros podem ter cargo
                // Campos de visitante
                neighborhood: neighborhood.trim() || undefined,
                city: city.trim() || undefined,
                acceptedJesus: role === 'visitante' ? acceptedJesus : undefined,
                previousChurch: previousChurch.trim() || undefined,
                observation: observation.trim() || undefined,
            });

            Alert.alert("Sucesso!", "Dados atualizados com sucesso!");
            router.back();
        } catch (error) {
            console.error("Erro ao atualizar:", error);
            Alert.alert("Erro", "Não foi possível atualizar os dados.");
        } finally {
            setLoading(false);
        }
    };

    if (!person) {
        return (
            <Screen safeArea>
                <View className="flex-1 items-center justify-center">
                    <ActivityIndicator color="#CCFF00" size="large" />
                </View>
            </Screen>
        );
    }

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
            <View className="px-6 py-4 flex-row items-center justify-between border-b border-border">
                <View className="flex-row items-center space-x-4">
                    <TouchableOpacity onPress={() => router.back()}>
                        <ArrowLeft color="white" size={24} />
                    </TouchableOpacity>
                    <Text className="text-white text-xl font-bold">Editar Cadastro</Text>
                </View>
            </View>

            <ScrollView className="flex-1 px-6 py-6 space-y-6">
                <View className="space-y-4">
                    {/* Avatar */}
                    <View className="items-center mb-4">
                        <View className="w-24 h-24 bg-primary rounded-full items-center justify-center mb-3">
                            <Text className="text-black text-4xl font-bold">
                                {person.fullName.charAt(0).toUpperCase()}
                            </Text>
                        </View>
                        <View className={`px-4 py-2 rounded-full ${isVisitor ? 'bg-blue-500/20' : 'bg-primary/20'}`}>
                            <Text className={`text-sm font-bold ${isVisitor ? 'text-blue-400' : 'text-primary'}`}>
                                {role === 'membro' ? (position ? position.toUpperCase() : 'Membro') : 'Visitante'}
                            </Text>
                        </View>
                    </View>

                    <Input
                        label="Nome Completo"
                        placeholder="Digite o nome completo"
                        icon={<User size={20} color="#A1A1AA" />}
                        value={fullName}
                        onChangeText={setFullName}
                    />

                    <Input
                        label="E-mail (Opcional)"
                        placeholder="exemplo@email.com"
                        keyboardType="email-address"
                        autoCapitalize="none"
                        icon={<Mail size={20} color="#A1A1AA" />}
                        value={email}
                        onChangeText={setEmail}
                    />

                    <MaskedInput
                        label="Telefone / WhatsApp (Opcional)"
                        placeholder="(00) 00000-0000"
                        keyboardType="phone-pad"
                        icon={<Phone size={20} color="#A1A1AA" />}
                        value={phone}
                        onChangeText={(masked, unmasked) => setPhone(unmasked)}
                        maskType="phone"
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

                    {/* Tipo de Pessoa */}
                    <View className="space-y-2">
                        <Text className="text-muted text-sm font-medium ml-1">Tipo de Cadastro</Text>
                        <View className="flex-row space-x-3">
                            <TouchableOpacity
                                onPress={() => setRole('membro')}
                                className={`flex-1 py-3 rounded-xl border ${isMember ? 'bg-primary border-primary' : 'bg-surface border-border'}`}
                            >
                                <Text className={`font-bold text-center ${isMember ? 'text-black' : 'text-muted'}`}>
                                    Membro
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={() => setRole('visitante')}
                                className={`flex-1 py-3 rounded-xl border ${isVisitor ? 'bg-blue-500 border-blue-500' : 'bg-surface border-border'}`}
                            >
                                <Text className={`font-bold text-center ${isVisitor ? 'text-white' : 'text-muted'}`}>
                                    Visitante
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Cargo para Membros */}
                    {isMember && (
                        <View className="space-y-2">
                            <Text className="text-muted text-sm font-medium ml-1">Cargo/Função</Text>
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

                    {/* Contato WhatsApp */}
                    {person.phone && (
                        <View className="space-y-2 mt-6">
                            <Text className="text-muted text-sm font-medium ml-1">Contato Direto</Text>
                            <PhoneLink
                                phone={person.phone}
                                message={`Olá ${person.fullName}! Tudo bem?`}
                            />
                        </View>
                    )}

                    {/* Info adicional */}
                    <View className="bg-surface border border-border rounded-xl p-4 mt-6">
                        <Text className="text-white font-bold mb-2">Informações</Text>
                        <View className="space-y-2">
                            <View className="flex-row justify-between">
                                <Text className="text-muted text-sm">Cadastrado em:</Text>
                                <Text className="text-white text-sm">
                                    {new Date(person._creationTime).toLocaleDateString('pt-BR')}
                                </Text>
                            </View>
                            {person.birthDate && (
                                <View className="flex-row justify-between">
                                    <Text className="text-muted text-sm">Idade:</Text>
                                    <Text className="text-white text-sm">
                                        {Math.floor((Date.now() - person.birthDate) / (1000 * 60 * 60 * 24 * 365))} anos
                                    </Text>
                                </View>
                            )}
                        </View>
                    </View>
                </View>
            </ScrollView>

            {/* Footer */}
            <View className="p-6 border-t border-border bg-background space-y-3">
                <Button onPress={handleUpdate} isLoading={loading}>
                    Salvar Alterações
                </Button>
            </View>
        </Screen>
    );
}

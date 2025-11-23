import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { MaskedInput } from '@/components/ui/MaskedInput';
import { Screen } from '@/components/ui/Screen';
import { api } from '@/convex/_generated/api';
import { Id } from '@/convex/_generated/dataModel';
import { combineDateAndTime } from '@/lib/mask-utils';
import { cn } from '@/lib/utils';
import { useMutation, useQuery } from 'convex/react';
import { router } from 'expo-router';
import { AlignLeft, ArrowLeft, Calendar, Clock, User, Users } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, Linking, ScrollView, Text, TouchableOpacity, View } from 'react-native';

export default function NewAppointmentScreen() {
    const [type, setType] = useState<'discipulado' | 'aconselhamento'>('discipulado');
    const [selectedPersonId, setSelectedPersonId] = useState<string | null>(null);
    const [date, setDate] = useState('');
    const [time, setTime] = useState('');
    const [notes, setNotes] = useState('');

    const createAppointment = useMutation(api.appointments.create);

    // Buscar todos os líderes (pessoas com cargo definido)
    const allLeaders = useQuery(api.people.getLeaders) || [];

    // Filtrar por cargo
    const pastors = allLeaders.filter(p => p.position === 'pastor');
    const leaders = allLeaders.filter(p => p.position === 'lider' || p.position === 'diacono' || p.position === 'presbitero');

    const handleCreate = async () => {
        console.log("🔍 Validando agendamento...");
        console.log("- selectedPersonId:", selectedPersonId);

        // Validação 1: Verificar se selecionou um responsável
        if (!selectedPersonId) {
            alert("Por favor, selecione um pastor ou líder para o agendamento.");
            return;
        }

        // Validação 2: Verificar se preencheu a data
        if (!date || date.length === 0) {
            alert("Por favor, preencha a data do agendamento.");
            return;
        }

        // Validação 3: Verificar se preencheu a hora
        if (!time || time.length === 0) {
            alert("Por favor, preencha a hora do agendamento.");
            return;
        }

        // Validação 4: Data completa
        if (date.length !== 8) {
            alert(`Por favor, preencha a data completa (DD/MM/AAAA). Você digitou: ${date.length}/8 caracteres.`);
            return;
        }

        // Validação 5: Hora completa
        if (time.length !== 4) {
            alert(`Por favor, preencha a hora completa (HH:MM). Você digitou: ${time.length}/4 caracteres.`);
            return;
        }

        try {
            // Converte data e hora para timestamp
            const timestamp = combineDateAndTime(date, time);

            if (!timestamp) {
                alert("Data ou hora inválida. Verifique os valores inseridos.");
                return;
            }

            console.log("✅ Criando agendamento...", {
                title: `Agendamento com ${type === 'discipulado' ? 'Líder' : 'Pastor'}`,
                dateTime: timestamp,
                type,
                responsibleId: selectedPersonId,
            });

            await createAppointment({
                title: `Agendamento com ${type === 'discipulado' ? 'Líder' : 'Pastor'}`,
                dateTime: timestamp,
                type,
                responsibleId: selectedPersonId as Id<"people">,
                details: notes,
            });

            // Encontrar dados do responsável para o WhatsApp
            const selectedPerson = allLeaders.find(p => p._id === selectedPersonId);

            Alert.alert(
                "Agendamento Solicitado!",
                "Deseja avisar o responsável pelo WhatsApp agora?",
                [
                    { text: "Não", onPress: () => router.back() },
                    {
                        text: "Sim, Avisar",
                        onPress: () => {
                            if (selectedPerson?.phone) {
                                const firstName = selectedPerson.fullName.split(' ')[0];
                                const message = `Olá ${firstName}, agendei um ${type} com você para ${date} às ${time}. Podemos confirmar?`;
                                const phone = selectedPerson.phone.replace(/\D/g, '');
                                Linking.openURL(`https://wa.me/55${phone}?text=${encodeURIComponent(message)}`);
                            } else {
                                Alert.alert("Ops", "Este líder não tem telefone cadastrado.");
                            }
                            router.back();
                        }
                    }
                ]
            );
        } catch (error) {
            console.error("❌ Erro ao criar agendamento:", error);
            alert("Erro ao agendar. Tente novamente.");
        }
    };

    const peopleList = type === 'aconselhamento' ? pastors : leaders;

    return (
        <Screen safeArea>
            {/* Header */}
            <View className="px-6 py-4 flex-row items-center space-x-4 border-b border-border">
                <TouchableOpacity onPress={() => router.back()}>
                    <ArrowLeft color="white" size={24} />
                </TouchableOpacity>
                <Text className="text-white text-xl font-bold">Novo Agendamento</Text>
            </View>

            <ScrollView className="flex-1 px-6 py-6 space-y-8">

                {/* 1. Tipo de Agendamento */}
                <View className="space-y-3">
                    <Text className="text-white font-bold text-lg">1. O que você precisa?</Text>
                    <View className="flex-row space-x-4">
                        <TouchableOpacity
                            onPress={() => {
                                setType('discipulado');
                                setSelectedPersonId(null);
                            }}
                            className={cn(
                                "flex-1 p-4 rounded-2xl border items-center space-y-2",
                                type === 'discipulado' ? "bg-primary/20 border-primary" : "bg-surface border-border"
                            )}
                        >
                            <Users color={type === 'discipulado' ? "#CCFF00" : "#A1A1AA"} size={32} />
                            <Text className={cn("font-bold", type === 'discipulado' ? "text-primary" : "text-muted")}>
                                Discipulado
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={() => {
                                setType('aconselhamento');
                                setSelectedPersonId(null);
                            }}
                            className={cn(
                                "flex-1 p-4 rounded-2xl border items-center space-y-2",
                                type === 'aconselhamento' ? "bg-purple-500/20 border-purple-500" : "bg-surface border-border"
                            )}
                        >
                            <User color={type === 'aconselhamento' ? "#A855F7" : "#A1A1AA"} size={32} />
                            <Text className={cn("font-bold", type === 'aconselhamento' ? "text-purple-500" : "text-muted")}>
                                Aconselhamento
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* 2. Escolher Responsável */}
                <View className="space-y-3">
                    <Text className="text-white font-bold text-lg">
                        2. Com quem? ({type === 'aconselhamento' ? 'Pastores' : 'Líderes'})
                    </Text>

                    {peopleList.length === 0 ? (
                        <View className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4">
                            <Text className="text-yellow-500 text-sm font-medium">
                                ⚠️ Nenhum {type === 'aconselhamento' ? 'pastor' : 'líder'} cadastrado.
                            </Text>
                            <Text className="text-yellow-500/80 text-xs mt-1">
                                Cadastre membros com o cargo de {type === 'aconselhamento' ? 'Pastor' : 'Líder'} na tela de membros.
                            </Text>
                        </View>
                    ) : (
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="space-x-4">
                            {peopleList.map((person) => (
                                <TouchableOpacity
                                    key={person._id}
                                    onPress={() => setSelectedPersonId(person._id)}
                                    className={cn(
                                        "w-32 p-4 rounded-2xl border items-center space-y-2 mr-2",
                                        selectedPersonId === person._id ? "bg-surface border-primary" : "bg-surface border-border"
                                    )}
                                >
                                    <View className="w-12 h-12 rounded-full bg-background items-center justify-center border border-border">
                                        <Text className="text-white font-bold">{person.fullName.charAt(0)}</Text>
                                    </View>
                                    <Text className="text-white font-medium text-center" numberOfLines={2}>
                                        {person.fullName.split(' ')[0]}
                                    </Text>
                                    <Text className="text-muted text-[10px] text-center uppercase">
                                        {person.position}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    )}
                </View>

                {/* 3. Data e Hora */}
                <View className="space-y-3">
                    <Text className="text-white font-bold text-lg">3. Quando?</Text>
                    <View className="flex-row space-x-4">
                        <MaskedInput
                            containerClassName="flex-1"
                            placeholder="DD/MM/AAAA"
                            icon={<Calendar size={20} color="#A1A1AA" />}
                            value={date}
                            onChangeText={(masked, unmasked) => setDate(unmasked)}
                            maskType="date"
                            keyboardType="numeric"
                        />
                        <MaskedInput
                            containerClassName="flex-1"
                            placeholder="HH:MM"
                            icon={<Clock size={20} color="#A1A1AA" />}
                            value={time}
                            onChangeText={(masked, unmasked) => setTime(unmasked)}
                            maskType="time"
                            keyboardType="numeric"
                        />
                    </View>
                </View>

                {/* 4. Observações */}
                <View className="space-y-3">
                    <Text className="text-white font-bold text-lg">4. Observações (Opcional)</Text>
                    <Input
                        placeholder="Sobre o que gostaria de conversar?"
                        icon={<AlignLeft size={20} color="#A1A1AA" />}
                        multiline
                        numberOfLines={3}
                        className="h-24 py-3 items-start"
                        value={notes}
                        onChangeText={setNotes}
                    />
                </View>

            </ScrollView>

            {/* Footer */}
            <View className="p-6 border-t border-border bg-background">
                <Button onPress={handleCreate}>
                    Solicitar Agendamento
                </Button>
            </View>
        </Screen>
    );
}

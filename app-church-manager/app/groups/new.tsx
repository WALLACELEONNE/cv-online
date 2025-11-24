import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Screen } from '@/components/ui/Screen';
import { api } from '@/convex/_generated/api';
import { Id } from '@/convex/_generated/dataModel';
import { useMutation, useQuery } from 'convex/react';
import { router } from 'expo-router';
import { ArrowLeft, Clock, MapPin, Plus, Search, Trash2, UserPlus, Users } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, FlatList, Modal, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';

type MemberRole = 'member' | 'leader' | 'co_leader';

interface SelectedMember {
    id: Id<"people">;
    name: string;
    role: MemberRole;
}

export default function NewGroupScreen() {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [selectedTypeId, setSelectedTypeId] = useState<string | null>(null);
    const [meetingDay, setMeetingDay] = useState('');
    const [meetingTime, setMeetingTime] = useState('');
    const [location, setLocation] = useState('');

    // Estado para criar novo tipo
    const [isCreatingType, setIsCreatingType] = useState(false);
    const [newTypeName, setNewTypeName] = useState('');

    // Estado para membros
    const [selectedMembers, setSelectedMembers] = useState<SelectedMember[]>([]);
    const [isMemberModalVisible, setIsMemberModalVisible] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const types = useQuery(api.groups.getTypes) || [];
    const allPeople = useQuery(api.people.get) || [];

    const createGroup = useMutation(api.groups.create);
    const createType = useMutation(api.groups.createType);

    const [loading, setLoading] = useState(false);

    // Filtrar pessoas para o modal
    const filteredPeople = allPeople.filter(p =>
        p.fullName.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !selectedMembers.some(sm => sm.id === p._id) // Não mostrar quem já foi selecionado
    );

    const handleCreateType = async () => {
        if (!newTypeName.trim()) return;
        try {
            const typeId = await createType({ name: newTypeName.trim() });
            setNewTypeName('');
            setIsCreatingType(false);
            setSelectedTypeId(typeId);
        } catch (error) {
            Alert.alert('Erro', 'Não foi possível criar o tipo de grupo.');
        }
    };

    const handleAddMember = (person: typeof allPeople[0]) => {
        setSelectedMembers([...selectedMembers, {
            id: person._id,
            name: person.fullName,
            role: 'member' // Default role
        }]);
        setIsMemberModalVisible(false);
        setSearchQuery('');
    };

    const handleRemoveMember = (id: string) => {
        setSelectedMembers(selectedMembers.filter(m => m.id !== id));
    };

    const handleUpdateRole = (id: string, role: MemberRole) => {
        setSelectedMembers(selectedMembers.map(m =>
            m.id === id ? { ...m, role } : m
        ));
    };

    const handleSave = async () => {
        if (!name.trim()) {
            Alert.alert('Atenção', 'O nome do grupo é obrigatório.');
            return;
        }
        if (!selectedTypeId) {
            Alert.alert('Atenção', 'Selecione um tipo de grupo (ex: Célula, Ministério).');
            return;
        }

        setLoading(true);
        try {
            await createGroup({
                name: name.trim(),
                typeId: selectedTypeId as any,
                description: description.trim() || undefined,
                meetingDay: meetingDay.trim() || undefined,
                meetingTime: meetingTime.trim() || undefined,
                location: location.trim() || undefined,
                initialMembers: selectedMembers.map(m => ({
                    personId: m.id,
                    role: m.role
                })),
            });
            Alert.alert('Sucesso', 'Grupo criado com sucesso!');
            router.back();
        } catch (error) {
            console.error(error);
            Alert.alert('Erro', 'Não foi possível criar o grupo.');
        } finally {
            setLoading(false);
        }
    };

    const getRoleLabel = (role: MemberRole) => {
        switch (role) {
            case 'leader': return 'Líder';
            case 'co_leader': return 'Co-Líder';
            case 'member': return 'Membro';
            default: return role;
        }
    };

    const getRoleColor = (role: MemberRole) => {
        switch (role) {
            case 'leader': return 'text-primary';
            case 'co_leader': return 'text-blue-400';
            case 'member': return 'text-muted';
            default: return 'text-muted';
        }
    };

    return (
        <Screen safeArea>
            {/* Header */}
            <View className="px-6 py-4 flex-row items-center space-x-4 border-b border-border">
                <TouchableOpacity onPress={() => router.back()}>
                    <ArrowLeft color="white" size={24} />
                </TouchableOpacity>
                <Text className="text-white text-xl font-bold">Novo Grupo</Text>
            </View>

            <ScrollView className="flex-1 px-6 py-6 space-y-6">

                {/* Seleção de Tipo */}
                <View className="space-y-3">
                    <View className="flex-row justify-between items-center">
                        <Text className="text-white font-bold">Tipo de Grupo</Text>
                        <TouchableOpacity onPress={() => setIsCreatingType(!isCreatingType)}>
                            <Text className="text-primary font-bold text-xs">
                                {isCreatingType ? 'Cancelar' : '+ Novo Tipo'}
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {isCreatingType ? (
                        <View className="flex-row space-x-2">
                            <View className="flex-1">
                                <Input
                                    placeholder="Ex: Célula, Ministério..."
                                    value={newTypeName}
                                    onChangeText={setNewTypeName}
                                />
                            </View>
                            <TouchableOpacity
                                onPress={handleCreateType}
                                className="bg-primary justify-center px-4 rounded-xl h-12"
                            >
                                <Plus color="black" size={20} />
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row space-x-2">
                            {types.length === 0 && (
                                <Text className="text-muted text-sm italic">Nenhum tipo cadastrado. Crie um acima.</Text>
                            )}
                            {types.map((type) => (
                                <TouchableOpacity
                                    key={type._id}
                                    onPress={() => setSelectedTypeId(type._id)}
                                    className={`px-4 py-3 rounded-xl border ${selectedTypeId === type._id ? 'bg-primary/20 border-primary' : 'bg-surface border-border'}`}
                                >
                                    <Text className={`font-bold ${selectedTypeId === type._id ? 'text-primary' : 'text-white'}`}>
                                        {type.name}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    )}
                </View>

                {/* Dados do Grupo */}
                <View className="space-y-4">
                    <Input
                        label="Nome do Grupo"
                        placeholder="Ex: Célula Jovem Águias"
                        icon={<Users size={20} color="#A1A1AA" />}
                        value={name}
                        onChangeText={setName}
                    />

                    <Input
                        label="Descrição (Opcional)"
                        placeholder="Propósito ou detalhes do grupo..."
                        multiline
                        numberOfLines={3}
                        className="h-24 py-3 items-start"
                        value={description}
                        onChangeText={setDescription}
                    />

                    <View className="flex-row space-x-4">
                        <View className="flex-1">
                            <Input
                                label="Dia de Encontro"
                                placeholder="Ex: Terça-feira"
                                icon={<Clock size={20} color="#A1A1AA" />}
                                value={meetingDay}
                                onChangeText={setMeetingDay}
                            />
                        </View>
                        <View className="flex-1">
                            <Input
                                label="Horário"
                                placeholder="Ex: 19:30"
                                icon={<Clock size={20} color="#A1A1AA" />}
                                value={meetingTime}
                                onChangeText={setMeetingTime}
                            />
                        </View>
                    </View>

                    <Input
                        label="Local (Opcional)"
                        placeholder="Ex: Sala 3 ou Casa do João"
                        icon={<MapPin size={20} color="#A1A1AA" />}
                        value={location}
                        onChangeText={setLocation}
                    />
                </View>

                {/* Seleção de Membros */}
                <View className="space-y-4 pt-4 border-t border-border">
                    <View className="flex-row justify-between items-center">
                        <Text className="text-white font-bold text-lg">Participantes</Text>
                        <TouchableOpacity
                            onPress={() => setIsMemberModalVisible(true)}
                            className="flex-row items-center space-x-1 bg-surface border border-border px-3 py-1.5 rounded-lg"
                        >
                            <UserPlus size={16} color="#CCFF00" />
                            <Text className="text-primary text-xs font-bold">Adicionar</Text>
                        </TouchableOpacity>
                    </View>

                    {selectedMembers.length === 0 ? (
                        <Text className="text-muted text-sm italic text-center py-4">
                            Nenhum participante selecionado.
                        </Text>
                    ) : (
                        <View className="space-y-3">
                            {selectedMembers.map((member) => (
                                <View key={member.id} className="bg-surface border border-border rounded-xl p-3 flex-row justify-between items-center">
                                    <View className="flex-1">
                                        <Text className="text-white font-bold">{member.name}</Text>
                                        <View className="flex-row space-x-2 mt-1">
                                            {(['member', 'leader', 'co_leader'] as MemberRole[]).map((role) => (
                                                <TouchableOpacity
                                                    key={role}
                                                    onPress={() => handleUpdateRole(member.id, role)}
                                                    className={`px-2 py-0.5 rounded-md border ${member.role === role ? 'bg-white/10 border-white/20' : 'border-transparent'}`}
                                                >
                                                    <Text className={`text-[10px] font-bold ${member.role === role ? getRoleColor(role) : 'text-muted'}`}>
                                                        {getRoleLabel(role)}
                                                    </Text>
                                                </TouchableOpacity>
                                            ))}
                                        </View>
                                    </View>
                                    <TouchableOpacity
                                        onPress={() => handleRemoveMember(member.id)}
                                        className="p-2"
                                    >
                                        <Trash2 size={18} color="#ef4444" />
                                    </TouchableOpacity>
                                </View>
                            ))}
                        </View>
                    )}
                </View>

            </ScrollView>

            <View className="p-6 border-t border-border bg-background">
                <Button onPress={handleSave} isLoading={loading}>
                    Criar Grupo
                </Button>
            </View>

            {/* Modal de Seleção de Membros */}
            <Modal
                visible={isMemberModalVisible}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setIsMemberModalVisible(false)}
            >
                <View className="flex-1 bg-black/80 justify-end">
                    <View className="bg-background h-[80%] rounded-t-3xl border-t border-border p-6">
                        <View className="flex-row justify-between items-center mb-6">
                            <Text className="text-white text-xl font-bold">Selecionar Pessoa</Text>
                            <TouchableOpacity onPress={() => setIsMemberModalVisible(false)}>
                                <Text className="text-primary font-bold">Fechar</Text>
                            </TouchableOpacity>
                        </View>

                        <View className="bg-surface border border-border rounded-xl flex-row items-center px-4 py-3 mb-4">
                            <Search size={20} color="#A1A1AA" />
                            <TextInput
                                placeholder="Buscar por nome..."
                                placeholderTextColor="#A1A1AA"
                                className="flex-1 ml-3 text-white font-medium"
                                value={searchQuery}
                                onChangeText={setSearchQuery}
                                autoFocus
                            />
                        </View>

                        <FlatList
                            data={filteredPeople}
                            keyExtractor={(item) => item._id}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    onPress={() => handleAddMember(item)}
                                    className="py-4 border-b border-border flex-row items-center justify-between"
                                >
                                    <View>
                                        <Text className="text-white font-bold text-base">{item.fullName}</Text>
                                        <Text className="text-muted text-xs capitalize">{item.role}</Text>
                                    </View>
                                    <Plus size={20} color="#CCFF00" />
                                </TouchableOpacity>
                            )}
                            ListEmptyComponent={
                                <Text className="text-muted text-center mt-8">Nenhuma pessoa encontrada.</Text>
                            }
                        />
                    </View>
                </View>
            </Modal>
        </Screen>
    );
}

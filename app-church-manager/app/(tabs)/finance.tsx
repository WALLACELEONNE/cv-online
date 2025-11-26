import { Card } from '@/components/ui/Card';
import { Screen } from '@/components/ui/Screen';
import { api } from '@/convex/_generated/api';
import { useUser } from '@clerk/clerk-expo';
import { Ionicons } from '@expo/vector-icons';
import { useAction, useMutation, useQuery } from 'convex/react';
import { addDays, addMonths, addWeeks, addYears, endOfMonth, endOfWeek, endOfYear, format, parseISO, startOfMonth, startOfWeek, startOfYear, subDays, subMonths, subWeeks, subYears } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import * as DocumentPicker from 'expo-document-picker';
// @ts-ignore: Legacy import to fix deprecation error
import * as FileSystem from 'expo-file-system/legacy';
import * as ImagePicker from 'expo-image-picker';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Modal, RefreshControl, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function FinanceScreen() {
    const { user: clerkUser } = useUser();
    const currentUser = useQuery(api.users.getCurrentUser);
    const organizationId = currentUser?.organizationId;

    const [filterType, setFilterType] = useState<'day' | 'week' | 'month' | 'year'>('month');
    const [currentDate, setCurrentDate] = useState(new Date());
    const [isModalVisible, setModalVisible] = useState(false);
    const [isDetailsModalVisible, setDetailsModalVisible] = useState(false);
    const [selectedTransaction, setSelectedTransaction] = useState<any>(null);
    const [refreshing, setRefreshing] = useState(false);
    const [isScanning, setIsScanning] = useState(false);

    const getDateRange = () => {
        let start, end;
        switch (filterType) {
            case 'day':
                start = format(currentDate, 'yyyy-MM-dd');
                end = format(currentDate, 'yyyy-MM-dd');
                break;
            case 'week':
                start = format(startOfWeek(currentDate), 'yyyy-MM-dd');
                end = format(endOfWeek(currentDate), 'yyyy-MM-dd');
                break;
            case 'month':
                start = format(startOfMonth(currentDate), 'yyyy-MM-dd');
                end = format(endOfMonth(currentDate), 'yyyy-MM-dd');
                break;
            case 'year':
                start = format(startOfYear(currentDate), 'yyyy-MM-dd');
                end = format(endOfYear(currentDate), 'yyyy-MM-dd');
                break;
        }
        return { start, end };
    };

    const { start, end } = getDateRange();

    // DEBUG: Log query parameters
    console.log('[DEBUG] organizationId:', organizationId);
    console.log('[DEBUG] Date range:', start, 'to', end);
    console.log('[DEBUG] Current date:', currentDate);

    const transactions = useQuery(api.finance.getTransactions, organizationId ? {
        organizationId: organizationId,
        startDate: start,
        endDate: end
    } : "skip");

    // DEBUG: Log transactions result
    console.log('[DEBUG] Transactions count:', transactions?.length);

    const summary = useQuery(api.finance.getSummary, organizationId ? {
        organizationId: organizationId,
        startDate: start,
        endDate: end
    } : "skip");

    const monthlyStats = useQuery(api.finance.getMonthlyStats, organizationId ? {
        organizationId: organizationId,
        year: format(currentDate, 'yyyy')
    } : "skip");

    const createTransaction = useMutation(api.finance.createTransaction);
    const analyzeReceipt = useAction(api.ocr.analyzeReceipt);

    const [newTransaction, setNewTransaction] = useState({
        type: 'income' as 'income' | 'expense',
        amount: '',
        description: '',
        category: '',
        date: format(new Date(), 'yyyy-MM-dd'),
        // Campos OCR
        merchant: '',
        merchantCnpj: '',
        documentNumber: '',
        dueDate: '',
        processingDate: '',
    });

    const processOCR = async (base64: string, fileType: 'image' | 'pdf') => {
        setIsScanning(true);
        try {
            const data = await analyzeReceipt({ imageBase64: base64, fileType });

            if (data && data.amount > 0) {
                setNewTransaction({
                    ...newTransaction,
                    amount: data.amount.toString(),
                    description: data.description,
                    category: 'Despesa (OCR)',
                    type: 'expense',
                    date: data.date,
                    // Novos campos do OCR
                    merchant: data.merchant || '',
                    merchantCnpj: data.merchantCnpj || '',
                    documentNumber: data.documentNumber || '',
                    dueDate: data.dueDate || '',
                    processingDate: data.processingDate || '',
                });
                Alert.alert(
                    "✅ OCR Concluído!",
                    `Dados extraídos:\n\nValor: R$ ${data.amount.toFixed(2)}\nBeneficiário: ${data.merchant}\n${data.merchantCnpj ? `CNPJ: ${data.merchantCnpj}\n` : ''}Doc: ${data.documentNumber || 'N/A'}\nData: ${data.date}\nVencimento: ${data.dueDate || 'N/A'}`
                );
            } else {
                Alert.alert("Atenção", "Não foi possível extrair dados automaticamente. Por favor, preencha manualmente.");
            }
        } catch (error) {
            console.error("Erro no OCR:", error);
            Alert.alert("Erro", "Falha ao processar OCR. Tente novamente ou preencha manualmente.");
        } finally {
            setIsScanning(false);
        }
    };

    const pickImage = async () => {
        const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (permissionResult.granted === false) {
            Alert.alert("Permissão necessária", "É necessário permitir o acesso à galeria.");
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: false,
            base64: true,
            quality: 0.8,
        });

        if (!result.canceled && result.assets[0].base64) {
            await processOCR(result.assets[0].base64, 'image');
        }
    };

    const pickDocument = async () => {
        try {
            const result = await DocumentPicker.getDocumentAsync({
                type: 'application/pdf',
                copyToCacheDirectory: true
            });

            if (!result.canceled && result.assets && result.assets.length > 0) {
                const fileUri = result.assets[0].uri;
                const base64 = await FileSystem.readAsStringAsync(fileUri, { encoding: 'base64' });
                await processOCR(base64, 'pdf');
            }
        } catch (err) {
            console.log("Document picker cancelled or failed", err);
        }
    };

    const handleScanReceipt = () => {
        Alert.alert(
            "Escanear Recibo",
            "Escolha o formato do arquivo",
            [
                { text: "Imagem (Galeria)", onPress: pickImage },
                { text: "PDF (Documento)", onPress: pickDocument },
                { text: "Cancelar", style: "cancel" }
            ]
        );
    };

    const handleAddTransaction = async () => {
        if (!organizationId) {
            Alert.alert('Erro', 'Aguarde o carregamento dos dados do usuário.');
            return;
        }

        if (!newTransaction.amount || !newTransaction.description) {
            Alert.alert('Erro', 'Preencha valor e descrição');
            return;
        }

        try {
            await createTransaction({
                organizationId: organizationId,
                type: newTransaction.type,
                amount: parseFloat(newTransaction.amount),
                description: newTransaction.description,
                category: newTransaction.category || 'Geral',
                date: newTransaction.date,
                status: 'completed',
                // Campos OCR (se existirem)
                merchant: newTransaction.merchant || undefined,
                merchantCnpj: newTransaction.merchantCnpj || undefined,
                documentNumber: newTransaction.documentNumber || undefined,
                dueDate: newTransaction.dueDate || undefined,
                processingDate: newTransaction.processingDate || undefined,
            });
            setModalVisible(false);
            setNewTransaction({
                type: 'income',
                amount: '',
                description: '',
                category: '',
                date: format(new Date(), 'yyyy-MM-dd'),
                merchant: '',
                merchantCnpj: '',
                documentNumber: '',
                dueDate: '',
                processingDate: '',
            });
        } catch (e) {
            console.error("Erro ao criar transação:", e);
            Alert.alert('Erro', 'Falha ao criar transação. Verifique os dados.');
        }
    };

    const getInsights = () => {
        if (!monthlyStats) return null;
        let maxIncome = { month: 0, value: 0 };
        monthlyStats.forEach((m: any, index: number) => {
            if (m.income > maxIncome.value) maxIncome = { month: index, value: m.income };
        });
        return { maxIncome };
    };

    const insights = getInsights();

    const onRefresh = async () => {
        setRefreshing(true);
        setTimeout(() => setRefreshing(false), 1000);
    };

    const renderCard = (title: string, value: number, type: 'balance' | 'income' | 'expense') => {
        let colorClass = 'text-white';
        let iconColor = '#fff';
        let bgIcon = 'bg-zinc-800';

        if (type === 'income') {
            colorClass = 'text-green-400';
            iconColor = '#4ade80';
            bgIcon = 'bg-green-500/10';
        } else if (type === 'expense') {
            colorClass = 'text-red-400';
            iconColor = '#f87171';
            bgIcon = 'bg-red-500/10';
        } else {
            colorClass = value >= 0 ? 'text-primary' : 'text-red-400';
            iconColor = value >= 0 ? '#CCFF00' : '#f87171';
            bgIcon = value >= 0 ? 'bg-primary/10' : 'bg-red-500/10';
        }

        return (
            <Card className="bg-surface border-border p-4 rounded-2xl flex-1 mx-1 items-center justify-center">
                <View className={`w-8 h-8 rounded-full items-center justify-center mb-2 ${bgIcon}`}>
                    <Ionicons
                        name={type === 'balance' ? 'wallet' : type === 'income' ? 'arrow-up' : 'arrow-down'}
                        size={16}
                        color={iconColor}
                    />
                </View>
                <Text className="text-muted text-[10px] font-bold uppercase mb-1">{title}</Text>
                <Text className={`text-lg font-bold ${colorClass}`}>
                    R$ {value?.toFixed(2).replace('.', ',')}
                </Text>
            </Card>
        );
    };

    return (
        <Screen safeArea>
            <ScrollView
                className="flex-1"
                contentContainerStyle={{ paddingBottom: 100 }}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor="#CCFF00"
                        colors={['#CCFF00']}
                    />
                }
            >
                <View className="px-6 pt-4 pb-6 flex-row justify-between items-center">
                    <Text className="text-white text-2xl font-bold">Financeiro</Text>
                    <TouchableOpacity onPress={() => setModalVisible(true)} className="bg-primary w-10 h-10 rounded-full items-center justify-center shadow-lg">
                        <Ionicons name="add" size={24} color="black" />
                    </TouchableOpacity>
                </View>

                <View className="px-6 mb-6">
                    <View className="flex-row bg-surface p-1 rounded-xl border border-border">
                        {['day', 'week', 'month', 'year'].map((t) => (
                            <TouchableOpacity
                                key={t}
                                onPress={() => setFilterType(t as any)}
                                className={`flex-1 py-2 rounded-lg items-center ${filterType === t ? 'bg-zinc-700' : ''}`}
                            >
                                <Text className={`text-xs font-bold ${filterType === t ? 'text-white' : 'text-muted'}`}>
                                    {t === 'day' ? 'Dia' : t === 'week' ? 'Semana' : t === 'month' ? 'Mês' : 'Ano'}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    {/* Date Navigation */}
                    <View className="flex-row items-center justify-between mt-4 bg-surface px-4 py-3 rounded-xl border border-border">
                        <TouchableOpacity
                            onPress={() => {
                                if (filterType === 'day') setCurrentDate(subDays(currentDate, 1));
                                else if (filterType === 'week') setCurrentDate(subWeeks(currentDate, 1));
                                else if (filterType === 'month') setCurrentDate(subMonths(currentDate, 1));
                                else if (filterType === 'year') setCurrentDate(subYears(currentDate, 1));
                            }}
                            className="p-2"
                        >
                            <Ionicons name="chevron-back" size={20} color="#CCFF00" />
                        </TouchableOpacity>

                        <Text className="text-white font-bold text-base">
                            {filterType === 'year' && format(currentDate, 'yyyy')}
                            {filterType === 'month' && format(currentDate, 'MMMM yyyy', { locale: ptBR })}
                            {filterType === 'week' && `${format(startOfWeek(currentDate), 'dd/MM')} - ${format(endOfWeek(currentDate), 'dd/MM')}`}
                            {filterType === 'day' && format(currentDate, 'dd/MM/yyyy')}
                        </Text>

                        <TouchableOpacity
                            onPress={() => {
                                if (filterType === 'day') setCurrentDate(addDays(currentDate, 1));
                                else if (filterType === 'week') setCurrentDate(addWeeks(currentDate, 1));
                                else if (filterType === 'month') setCurrentDate(addMonths(currentDate, 1));
                                else if (filterType === 'year') setCurrentDate(addYears(currentDate, 1));
                            }}
                            className="p-2"
                        >
                            <Ionicons name="chevron-forward" size={20} color="#CCFF00" />
                        </TouchableOpacity>
                    </View>
                </View>

                <View className="flex-row px-5 mb-8">
                    {renderCard('Entradas', summary?.income || 0, 'income')}
                    {renderCard('Saídas', summary?.expense || 0, 'expense')}
                    {renderCard('Saldo', summary?.balance || 0, 'balance')}
                </View>

                {insights && insights.maxIncome.value > 0 && (
                    <View className="px-6 mb-8">
                        <Card className="bg-surface border-border p-4 rounded-xl flex-row items-center">
                            <View className="w-10 h-10 bg-blue-500/20 rounded-full items-center justify-center mr-4">
                                <Ionicons name="stats-chart" size={20} color="#3B82F6" />
                            </View>
                            <View>
                                <Text className="text-white font-bold text-sm">Melhor Mês</Text>
                                <Text className="text-muted text-xs">
                                    <Text className="text-blue-400 font-bold capitalize">{format(new Date(currentDate.getFullYear(), insights.maxIncome.month, 1), 'MMMM', { locale: ptBR })}</Text> teve a maior entrada (R$ {insights.maxIncome.value.toFixed(2)})
                                </Text>
                            </View>
                        </Card>
                    </View>
                )}

                <View className="px-6">
                    <Text className="text-white font-bold text-lg mb-4">Lançamentos</Text>
                    {transactions?.map((t: any) => (
                        <TouchableOpacity
                            key={t._id}
                            onPress={() => {
                                setSelectedTransaction(t);
                                setDetailsModalVisible(true);
                            }}
                        >
                            <Card className="bg-surface p-4 rounded-xl mb-3 border border-border flex-row justify-between items-center">
                                <View className="flex-row items-center">
                                    <View className={`w-10 h-10 rounded-full items-center justify-center mr-3 ${t.type === 'income' ? 'bg-green-500/20' : 'bg-red-500/20'}`}>
                                        <Ionicons name={t.type === 'income' ? 'arrow-up' : 'arrow-down'} size={20} color={t.type === 'income' ? '#4ade80' : '#f87171'} />
                                    </View>
                                    <View>
                                        <Text className="font-bold text-white text-base">{t.description}</Text>
                                        <Text className="text-muted text-xs">{t.category} • {format(parseISO(t.date), 'dd/MM')}</Text>
                                    </View>
                                </View>
                                <Text className={`font-bold ${t.type === 'income' ? 'text-green-400' : 'text-red-400'}`}>
                                    {t.type === 'income' ? '+' : '-'} R$ {t.amount.toFixed(2).replace('.', ',')}
                                </Text>
                            </Card>
                        </TouchableOpacity>
                    ))}
                    {transactions?.length === 0 && (
                        <View className="items-center justify-center py-8">
                            <Text className="text-muted">Nenhum lançamento neste período.</Text>
                        </View>
                    )}
                </View>
            </ScrollView>

            <Modal visible={isModalVisible} animationType="slide" presentationStyle="pageSheet">
                <View className="flex-1 bg-background p-6">
                    <View className="flex-row justify-between items-center mb-8">
                        <Text className="text-2xl font-bold text-white">Novo Lançamento</Text>
                        <TouchableOpacity onPress={() => setModalVisible(false)}>
                            <Text className="text-primary font-bold">Cancelar</Text>
                        </TouchableOpacity>
                    </View>

                    <View className="flex-row mb-6 bg-surface p-1 rounded-xl border border-border">
                        <TouchableOpacity
                            className={`flex-1 py-3 items-center rounded-lg ${newTransaction.type === 'income' ? 'bg-zinc-700' : ''}`}
                            onPress={() => setNewTransaction({ ...newTransaction, type: 'income' })}
                        >
                            <Text className={`font-bold ${newTransaction.type === 'income' ? 'text-green-400' : 'text-muted'}`}>Entrada</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            className={`flex-1 py-3 items-center rounded-lg ${newTransaction.type === 'expense' ? 'bg-zinc-700' : ''}`}
                            onPress={() => setNewTransaction({ ...newTransaction, type: 'expense' })}
                        >
                            <Text className={`font-bold ${newTransaction.type === 'expense' ? 'text-red-400' : 'text-muted'}`}>Saída</Text>
                        </TouchableOpacity>
                    </View>

                    <Text className="text-muted text-xs font-bold uppercase mb-2 ml-1">Valor (R$)</Text>
                    <TextInput
                        className="bg-surface p-4 rounded-xl text-xl font-bold mb-6 text-white border border-border"
                        keyboardType="numeric"
                        placeholder="0,00"
                        placeholderTextColor="#52525b"
                        value={newTransaction.amount}
                        onChangeText={(t) => setNewTransaction({ ...newTransaction, amount: t })}
                    />

                    <Text className="text-muted text-xs font-bold uppercase mb-2 ml-1">Descrição</Text>
                    <TextInput
                        className="bg-surface p-4 rounded-xl mb-6 text-white border border-border"
                        placeholder="Ex: Dízimo, Conta de Luz"
                        placeholderTextColor="#52525b"
                        value={newTransaction.description}
                        onChangeText={(t) => setNewTransaction({ ...newTransaction, description: t })}
                    />

                    <Text className="text-muted text-xs font-bold uppercase mb-2 ml-1">Categoria</Text>
                    <TextInput
                        className="bg-surface p-4 rounded-xl mb-4 text-white border border-border"
                        placeholder="Ex: Ofertas, Manutenção"
                        placeholderTextColor="#52525b"
                        value={newTransaction.category}
                        onChangeText={(t) => setNewTransaction({ ...newTransaction, category: t })}
                    />

                    {/* Campos OCR (opcionais) */}
                    <Text className="text-muted text-xs font-bold uppercase mb-2 ml-1">Beneficiário/Pagador (Opcional)</Text>
                    <TextInput
                        className="bg-surface p-4 rounded-xl mb-4 text-white border border-border"
                        placeholder="Ex: ZACKS INSTRUMENTOS MUSICAIS"
                        placeholderTextColor="#52525b"
                        value={newTransaction.merchant}
                        onChangeText={(t) => setNewTransaction({ ...newTransaction, merchant: t })}
                    />

                    <View className="flex-row gap-2 mb-4">
                        <View className="flex-1">
                            <Text className="text-muted text-xs font-bold uppercase mb-2 ml-1">CNPJ/CPF (Opcional)</Text>
                            <TextInput
                                className="bg-surface p-4 rounded-xl text-white border border-border"
                                placeholder="00.000.000/0000-00"
                                placeholderTextColor="#52525b"
                                value={newTransaction.merchantCnpj}
                                onChangeText={(t) => setNewTransaction({ ...newTransaction, merchantCnpj: t })}
                            />
                        </View>
                        <View className="flex-1">
                            <Text className="text-muted text-xs font-bold uppercase mb-2 ml-1">Nº Doc (Opcional)</Text>
                            <TextInput
                                className="bg-surface p-4 rounded-xl text-white border border-border"
                                placeholder="2280 001"
                                placeholderTextColor="#52525b"
                                value={newTransaction.documentNumber}
                                onChangeText={(t) => setNewTransaction({ ...newTransaction, documentNumber: t })}
                            />
                        </View>
                    </View>

                    <Text className="text-muted text-xs font-bold uppercase mb-2 ml-1">Vencimento (Opcional)</Text>
                    <TextInput
                        className="bg-surface p-4 rounded-xl mb-8 text-white border border-border"
                        placeholder="YYYY-MM-DD"
                        placeholderTextColor="#52525b"
                        value={newTransaction.dueDate}
                        onChangeText={(t) => setNewTransaction({ ...newTransaction, dueDate: t })}
                    />

                    <TouchableOpacity
                        className="bg-surface p-4 rounded-xl mb-8 flex-row items-center justify-center border border-dashed border-muted"
                        onPress={handleScanReceipt}
                        disabled={isScanning}
                    >
                        {isScanning ? (
                            <ActivityIndicator color="#CCFF00" />
                        ) : (
                            <>
                                <Ionicons name="camera" size={24} color="#71717a" style={{ marginRight: 8 }} />
                                <Text className="text-muted font-bold">Escanear Recibo (OCR)</Text>
                            </>
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity
                        className="bg-primary p-4 rounded-xl items-center shadow-lg shadow-primary/20"
                        onPress={handleAddTransaction}
                    >
                        <Text className="text-black font-bold text-lg">Salvar Lançamento</Text>
                    </TouchableOpacity>
                </View>
            </Modal>

            {/* Modal de Detalhes do Lançamento */}
            <Modal visible={isDetailsModalVisible} animationType="slide" presentationStyle="pageSheet">
                <View className="flex-1 bg-background p-6">
                    <View className="flex-row justify-between items-center mb-6">
                        <Text className="text-2xl font-bold text-white">Detalhes do Lançamento</Text>
                        <TouchableOpacity onPress={() => setDetailsModalVisible(false)}>
                            <Ionicons name="close" size={28} color="#CCFF00" />
                        </TouchableOpacity>
                    </View>

                    <ScrollView showsVerticalScrollIndicator={false}>
                        {selectedTransaction && (
                            <>
                                {/* Tipo e Valor */}
                                <View className="bg-surface p-6 rounded-xl mb-4 border border-border items-center">
                                    <View className={`w-16 h-16 rounded-full items-center justify-center mb-3 ${selectedTransaction.type === 'income' ? 'bg-green-500/20' : 'bg-red-500/20'}`}>
                                        <Ionicons
                                            name={selectedTransaction.type === 'income' ? 'arrow-up' : 'arrow-down'}
                                            size={32}
                                            color={selectedTransaction.type === 'income' ? '#4ade80' : '#f87171'}
                                        />
                                    </View>
                                    <Text className="text-muted text-xs font-bold uppercase mb-2">
                                        {selectedTransaction.type === 'income' ? 'Entrada' : 'Saída'}
                                    </Text>
                                    <Text className={`text-4xl font-bold ${selectedTransaction.type === 'income' ? 'text-green-400' : 'text-red-400'}`}>
                                        R$ {selectedTransaction.amount.toFixed(2).replace('.', ',')}
                                    </Text>
                                </View>

                                {/* Informações Principais */}
                                <View className="bg-surface p-4 rounded-xl mb-4 border border-border">
                                    <Text className="text-muted text-xs font-bold uppercase mb-3">Informações</Text>

                                    <View className="mb-3">
                                        <Text className="text-muted text-xs mb-1">Descrição</Text>
                                        <Text className="text-white font-bold">{selectedTransaction.description}</Text>
                                    </View>

                                    <View className="mb-3">
                                        <Text className="text-muted text-xs mb-1">Categoria</Text>
                                        <Text className="text-white">{selectedTransaction.category}</Text>
                                    </View>

                                    <View className="mb-3">
                                        <Text className="text-muted text-xs mb-1">Data do Documento</Text>
                                        <Text className="text-white">{format(parseISO(selectedTransaction.date), 'dd/MM/yyyy')}</Text>
                                    </View>

                                    {selectedTransaction.merchant && (
                                        <View className="mb-3">
                                            <Text className="text-muted text-xs mb-1">Beneficiário/Pagador</Text>
                                            <Text className="text-white font-bold">{selectedTransaction.merchant}</Text>
                                        </View>
                                    )}

                                    {selectedTransaction.merchantCnpj && (
                                        <View className="mb-3">
                                            <Text className="text-muted text-xs mb-1">CNPJ/CPF</Text>
                                            <Text className="text-white">{selectedTransaction.merchantCnpj}</Text>
                                        </View>
                                    )}
                                </View>

                                {/* Dados do Documento (se existirem) */}
                                {(selectedTransaction.documentNumber || selectedTransaction.dueDate || selectedTransaction.processingDate) && (
                                    <View className="bg-surface p-4 rounded-xl mb-4 border border-border">
                                        <Text className="text-muted text-xs font-bold uppercase mb-3">Documento</Text>

                                        {selectedTransaction.documentNumber && (
                                            <View className="mb-3">
                                                <Text className="text-muted text-xs mb-1">Número do Documento</Text>
                                                <Text className="text-white">{selectedTransaction.documentNumber}</Text>
                                            </View>
                                        )}

                                        {selectedTransaction.dueDate && (
                                            <View className="mb-3">
                                                <Text className="text-muted text-xs mb-1">Vencimento</Text>
                                                <Text className="text-white">{format(parseISO(selectedTransaction.dueDate), 'dd/MM/yyyy')}</Text>
                                            </View>
                                        )}

                                        {selectedTransaction.processingDate && (
                                            <View>
                                                <Text className="text-muted text-xs mb-1">Data de Processamento</Text>
                                                <Text className="text-white">{format(parseISO(selectedTransaction.processingDate), 'dd/MM/yyyy')}</Text>
                                            </View>
                                        )}
                                    </View>
                                )}

                                {/* Status */}
                                <View className="bg-surface p-4 rounded-xl border border-border">
                                    <View className="flex-row items-center">
                                        <View className={`w-3 h-3 rounded-full mr-2 ${selectedTransaction.status === 'completed' ? 'bg-green-500' : selectedTransaction.status === 'pending' ? 'bg-yellow-500' : 'bg-red-500'}`} />
                                        <Text className="text-white font-bold capitalize">{selectedTransaction.status === 'completed' ? 'Concluído' : selectedTransaction.status === 'pending' ? 'Pendente' : 'Cancelado'}</Text>
                                    </View>
                                </View>
                            </>
                        )}
                    </ScrollView>
                </View>
            </Modal>
        </Screen>
    );
}

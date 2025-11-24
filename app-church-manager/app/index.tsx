import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Screen } from '@/components/ui/Screen';
import { useAuth, useSignIn } from '@clerk/clerk-expo';
import { router } from 'expo-router';
import { Calendar, Church, Heart, Users } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';

export default function WelcomeScreen() {
    const { signIn, setActive, isLoaded } = useSignIn();
    const { signOut, isSignedIn } = useAuth();

    const [email, setEmail] = useState('');
    const [code, setCode] = useState('');
    const [pendingVerification, setPendingVerification] = useState(false);
    const [loading, setLoading] = useState(false);

    const features = [
        {
            icon: <Users size={24} color="#CCFF00" />,
            title: 'Gestão de Membros',
            description: 'Cadastre e gerencie membros e visitantes'
        },
        {
            icon: <Calendar size={24} color="#CCFF00" />,
            title: 'Eventos & Agenda',
            description: 'Organize cultos, reuniões e eventos especiais'
        },
        {
            icon: <Heart size={24} color="#CCFF00" />,
            title: 'Acompanhamento',
            description: 'Discipulado e aconselhamento pastoral'
        },
    ];

    const handleSendCode = async () => {
        if (!isLoaded) return;

        if (!email.trim()) {
            Alert.alert('Ops!', 'Digite seu email para continuar');
            return;
        }

        setLoading(true);
        try {
            await signIn.create({
                identifier: email.trim(),
            });

            const firstFactor = signIn.supportedFirstFactors?.find(
                (factor: any) => factor.strategy === 'email_code'
            ) as { emailAddressId: string } | undefined;

            if (!firstFactor) {
                throw new Error("Erro ao iniciar verificação por email");
            }

            const { emailAddressId } = firstFactor;

            await signIn.prepareFirstFactor({
                strategy: 'email_code',
                emailAddressId,
            });

            setPendingVerification(true);
        } catch (err: any) {
            console.error('Erro ao enviar código:', err);

            // Se já estiver logado ou com sessão pendente, limpar tudo para tentar de novo
            if (err.errors?.[0]?.code === 'session_exists' || err.message?.includes('already signed in')) {
                await signOut();
                Alert.alert(
                    'Sessão Limpa',
                    'Detectamos uma sessão anterior. Ela foi limpa. Por favor, clique em Continuar novamente.'
                );
            } else {
                Alert.alert(
                    'Erro',
                    err.errors?.[0]?.message || 'Não foi possível enviar o código. Tente novamente.'
                );
            }
        } finally {
            setLoading(false);
        }
    };


    const handleVerifyCode = async () => {
        if (!isLoaded) return;

        if (!code.trim() || code.length !== 6) {
            Alert.alert('Ops!', 'Digite o código de 6 dígitos');
            return;
        }

        setLoading(true);
        try {
            const completeSignIn = await signIn.attemptFirstFactor({
                strategy: 'email_code',
                code: code.trim(),
            });

            if (completeSignIn.status === 'complete') {
                await setActive({ session: completeSignIn.createdSessionId });
                // O AuthContext cuidará do redirecionamento
            }
        } catch (err: any) {
            console.error('Erro ao verificar código:', err);

            // Se der erro dizendo que já está logado, é porque a primeira tentativa funcionou!
            if (err.errors?.[0]?.code === 'session_exists' || err.message?.includes('already signed in')) {
                // O AuthContext cuidará do redirecionamento
                return;
            }

            Alert.alert(
                'Código Inválido',
                'O código digitado está incorreto ou expirou. Verifique e tente novamente.'
            );
        } finally {
            setLoading(false);
        }
    };

    // Tela de verificação de código
    if (pendingVerification) {
        return (
            <Screen safeArea className="justify-between">
                <ScrollView className="flex-1" contentContainerClassName="px-6 py-8">
                    <View className="items-center mb-12">
                        <View className="w-20 h-20 bg-primary rounded-3xl items-center justify-center mb-6 rotate-6 shadow-lg">
                            <Church color="black" size={40} />
                        </View>
                        <Text className="text-white text-3xl font-bold text-center mb-2">
                            Verifique seu Email
                        </Text>
                        <Text className="text-muted text-center mt-4 px-4 leading-6 text-base">
                            Enviamos um código de 6 dígitos para{'\n'}
                            <Text className="text-primary font-bold">{email}</Text>
                        </Text>
                    </View>

                    <View className="space-y-4 bg-surface/50 border border-border rounded-2xl p-6">
                        <Input
                            label="Código de Verificação"
                            placeholder="000000"
                            keyboardType="number-pad"
                            maxLength={6}
                            value={code}
                            onChangeText={setCode}
                            autoFocus
                        />

                        <Button
                            onPress={handleVerifyCode}
                            isLoading={loading}
                            disabled={code.length !== 6}
                            className="mt-2"
                        >
                            Verificar Código
                        </Button>

                        <Button
                            variant="ghost"
                            onPress={() => {
                                setPendingVerification(false);
                                setCode('');
                            }}
                        >
                            Voltar
                        </Button>
                    </View>

                    <View className="mt-6 bg-primary/10 border border-primary/20 rounded-xl p-4">
                        <Text className="text-muted text-sm text-center">
                            Não recebeu o código? Verifique sua caixa de spam ou clique em voltar para tentar novamente.
                        </Text>
                    </View>
                </ScrollView>
            </Screen>
        );
    }

    // Tela principal de login
    return (
        <Screen safeArea className="justify-between">
            <ScrollView className="flex-1" contentContainerClassName="px-6 py-8">
                {/* Header */}
                <View className="items-center mb-12">
                    <View className="w-20 h-20 bg-primary rounded-3xl items-center justify-center mb-6 rotate-6 shadow-lg">
                        <Church color="black" size={40} />
                    </View>
                    <View className="items-center">
                        <Text className="text-white text-4xl font-bold text-center mb-2">
                            Bem-vindo
                        </Text>
                        <Text className="text-primary text-2xl font-bold tracking-wider uppercase">
                            Church Manager
                        </Text>
                        <Text className="text-muted text-center mt-4 px-8 leading-6 text-base">
                            A plataforma completa para gestão inteligente da sua igreja
                        </Text>
                    </View>
                </View>

                {/* Features */}
                <View className="mb-8 space-y-4">
                    {features.map((feature, index) => (
                        <View
                            key={index}
                            className="bg-surface border border-border rounded-2xl p-5 flex-row items-start"
                        >
                            <View className="w-12 h-12 bg-primary/10 rounded-xl items-center justify-center mr-4">
                                {feature.icon}
                            </View>
                            <View className="flex-1">
                                <Text className="text-white font-bold text-base mb-1">
                                    {feature.title}
                                </Text>
                                <Text className="text-muted text-sm leading-5">
                                    {feature.description}
                                </Text>
                            </View>
                        </View>
                    ))}
                </View>

                {/* Login Form */}
                <View className="space-y-4 bg-surface/50 border border-border rounded-2xl p-6">
                    <Text className="text-white font-bold text-lg mb-2">Acessar Plataforma</Text>
                    <Input
                        placeholder="Seu e-mail"
                        keyboardType="email-address"
                        autoCapitalize="none"
                        value={email}
                        onChangeText={setEmail}
                    />
                    <Button
                        onPress={handleSendCode}
                        isLoading={loading}
                        className="mt-2"
                    >
                        Continuar
                    </Button>

                    <View className="flex-row justify-center mt-6 items-center">
                        <Text className="text-muted text-sm">Desenvolvido com </Text>
                        <Heart size={14} color="#CCFF00" fill="#CCFF00" />
                        <Text className="text-muted text-sm"> para sua igreja</Text>
                    </View>
                </View>

                <TouchableOpacity
                    onPress={() => router.push('/public/register')}
                    className="mt-4 items-center py-2"
                >
                    <Text className="text-primary font-bold">Novo na igreja? Cadastre-se aqui</Text>
                </TouchableOpacity>
            </ScrollView>

            {/* Footer */}
            <View className="px-6 py-4 border-t border-border/50">
                <Text className="text-muted text-xs text-center">
                    Versão 1.0.0 • © 2025 Church Manager
                </Text>
            </View>
        </Screen>
    );
}

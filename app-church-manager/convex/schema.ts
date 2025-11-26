import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
    // Organizações (Igrejas/Tenants)
    organizations: defineTable({
        name: v.string(),
        slug: v.string(), // URL-friendly
        plan: v.union(v.literal("free"), v.literal("pro"), v.literal("enterprise")),
        maxUsers: v.number(),
        createdAt: v.number(),
        ownerId: v.string(), // Clerk user ID do criador

        // Configurações de Pagamento PIX
        pixKey: v.optional(v.string()),
        pixKeyType: v.optional(v.union(
            v.literal("cpf"),
            v.literal("cnpj"),
            v.literal("email"),
            v.literal("phone"),
            v.literal("random")
        )),
        pixName: v.optional(v.string()), // Nome do recebedor
    }).index("by_slug", ["slug"]),

    // Usuários (admins, pastores, líderes)
    users: defineTable({
        clerkId: v.string(), // ID do Clerk
        organizationId: v.id("organizations"),
        role: v.union(
            v.literal("super_admin"), // Acesso global
            v.literal("org_admin"),   // Admin da igreja
            v.literal("pastor"),       // Pastor
            v.literal("lider")         // Líder
        ),
        name: v.string(),
        email: v.string(),
        pushToken: v.optional(v.string()),
    })
        .index("by_clerk_id", ["clerkId"])
        .index("by_organization", ["organizationId"]),

    // Membros e Visitantes
    people: defineTable({
        organizationId: v.id("organizations"),
        fullName: v.string(),
        email: v.optional(v.string()),

        // Tipo: Membro ou Visitante
        role: v.union(
            v.literal("membro"),
            v.literal("visitante")
        ),

        // Cargo/Posição na igreja (opcional)
        position: v.optional(v.union(
            v.literal("lider"),
            v.literal("pastor"),
            v.literal("diacono"),
            v.literal("presbitero"),
            v.literal("outro")
        )),

        birthDate: v.optional(v.number()),
        phone: v.optional(v.string()),
        photoStorageId: v.optional(v.id("_storage")), // Referência para foto no Convex Storage

        // Campos adicionais para visitantes/membros
        neighborhood: v.optional(v.string()),
        city: v.optional(v.string()),
        acceptedJesus: v.optional(v.boolean()),
        previousChurch: v.optional(v.string()),
        observation: v.optional(v.string()),
    })
        .index("by_name", ["fullName"])
        .index("by_organization", ["organizationId"])
        .index("by_position", ["position"]),

    // Eventos
    events: defineTable({
        organizationId: v.id("organizations"),
        title: v.string(),
        description: v.string(),
        storageId: v.optional(v.string()),
        startTime: v.number(),
        location: v.string(),
        type: v.string(),

        // Campos de Ticketagem
        ticketEnabled: v.optional(v.boolean()), // Se o evento tem venda de ingressos
        ticketPrice: v.optional(v.number()), // Preço do ingresso (0 = gratuito)
        ticketCapacity: v.optional(v.number()), // Capacidade total de ingressos
        ticketsSold: v.optional(v.number()), // Contador de ingressos vendidos
        ticketDescription: v.optional(v.string()), // Descrição do ingresso
    })
        .index("by_start_time", ["startTime"])
        .index("by_organization", ["organizationId"]),

    // Tickets/Inscrições  
    tickets: defineTable({
        organizationId: v.id("organizations"),
        eventId: v.id("events"),
        personId: v.optional(v.id("people")), // Pessoa cadastrada ou null

        // Dados do comprador (caso não seja pessoa cadastrada)
        buyerName: v.string(),
        buyerEmail: v.optional(v.string()),
        buyerPhone: v.optional(v.string()),

        // Status e pagamento
        status: v.union(
            v.literal("pending"),    // Aguardando pagamento
            v.literal("confirmed"),  // Confirmado/Pago
            v.literal("cancelled"),  // Cancelado
            v.literal("used")        // Já utilizado (check-in feito)
        ),
        paymentMethod: v.optional(v.string()), // pix, credit_card, cash
        amount: v.optional(v.number()), // Valor pago

        // Controle
        purchaseDate: v.number(),
        confirmationDate: v.optional(v.number()),
        checkInDate: v.optional(v.number()),
        qrCode: v.string(), // Código único para validação
        notes: v.optional(v.string()),
    })
        .index("by_event", ["eventId"])
        .index("by_person", ["personId"])
        .index("by_qr_code", ["qrCode"])
        .index("by_organization", ["organizationId"]),

    // Agendamentos
    appointments: defineTable({
        organizationId: v.id("organizations"),
        dateTime: v.number(),
        title: v.string(),
        details: v.optional(v.string()),
        type: v.union(v.literal("discipulado"), v.literal("aconselhamento")),
        status: v.union(v.literal("agendado"), v.literal("concluido"), v.literal("cancelado")),
        responsibleId: v.id("people"), // Alterado de 'users' para 'people'
        personId: v.optional(v.id("people")),
    })
        .index("by_date", ["dateTime"])
        .index("by_responsible", ["responsibleId"])
        .index("by_organization", ["organizationId"]),

    // --- MÓDULO DE GRUPOS/CÉLULAS ---

    // Tipos de Grupos (ex: Célula, Ministério, Departamento)
    group_types: defineTable({
        organizationId: v.id("organizations"), // 🔒 CORREÇÃO: Tipo correto para referência
        name: v.string(), // "Célula", "Ministério de Louvor", etc.
        description: v.optional(v.string()),
    }).index("by_organization", ["organizationId"]),

    // Grupos
    groups: defineTable({
        organizationId: v.id("organizations"), // 🔒 CORREÇÃO: Tipo correto para referência
        typeId: v.id("group_types"),
        name: v.string(), // "Célula Jovem", "Equipe de Som"
        description: v.optional(v.string()),
        leaderId: v.optional(v.id("people")), // Líder principal
        meetingDay: v.optional(v.string()), // "Segunda", "Terça"
        meetingTime: v.optional(v.string()), // "19:30"
        location: v.optional(v.string()),
    })
        .index("by_organization", ["organizationId"])
        .index("by_type", ["typeId"]),

    // Membros do Grupo
    group_members: defineTable({
        groupId: v.id("groups"),
        personId: v.id("people"),
        role: v.union(v.literal("member"), v.literal("leader"), v.literal("co_leader")),
        joinedAt: v.number(),
    })
        .index("by_group", ["groupId"])
        .index("by_person", ["personId"])
        .index("by_group_and_person", ["groupId", "personId"]),

    // Solicitações de Auto-Cadastro (Aguardando Aprovação)
    pending_members: defineTable({
        organizationId: v.id("organizations"), // ID da organização (_id do Convex)
        fullName: v.string(),
        email: v.optional(v.string()),
        phone: v.optional(v.string()),
        birthDate: v.optional(v.string()),
        address: v.optional(v.string()),
        gender: v.optional(v.string()),
        maritalStatus: v.optional(v.string()),
        photoStorageId: v.optional(v.id("_storage")), // Foto do auto-cadastro

        status: v.union(v.literal("pending"), v.literal("approved"), v.literal("rejected")),
        requestDate: v.number(),
    }).index("by_organization", ["organizationId"])
        .index("by_status", ["status"]),

    // Transações Financeiras
    transactions: defineTable({
        organizationId: v.id("organizations"),
        type: v.union(v.literal("income"), v.literal("expense")),
        amount: v.number(),
        description: v.string(),
        category: v.string(),
        date: v.string(), // ISO date string YYYY-MM-DD (Data do documento)

        // Campos adicionais do OCR
        merchant: v.optional(v.string()), // Nome do beneficiário/pagador
        merchantCnpj: v.optional(v.string()), // CPF/CNPJ
        documentNumber: v.optional(v.string()), // Número do documento
        dueDate: v.optional(v.string()), // Data de vencimento
        processingDate: v.optional(v.string()), // Data de processamento

        paymentMethod: v.optional(v.string()),
        status: v.union(v.literal("pending"), v.literal("completed"), v.literal("cancelled")),
        attachmentId: v.optional(v.id("_storage")),
        createdBy: v.optional(v.id("users")),
    })
        .index("by_organization", ["organizationId"])
        .index("by_org_date", ["organizationId", "date"])
        .index("by_org_type", ["organizationId", "type"]),
});

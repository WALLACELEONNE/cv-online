/*
 * Configuração de Autenticação do Convex
 * Substitua 'https://your-issuer-url.clerk.accounts.dev' pelo seu Issuer URL do Clerk.
 * Você pode encontrar essa URL no Dashboard do Clerk em:
 * Configure > JWT Templates > New Template > Convex > Issuer
 */

export default {
    providers: [
        {
            domain: "https://pleased-oryx-66.clerk.accounts.dev", // SUBSTITUA ISSO
            applicationID: "convex",
        },
    ],
};

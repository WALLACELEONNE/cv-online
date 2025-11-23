import { internalMutation } from "./_generated/server";

/**
 * Migração: Converter role "lider" e "pastor" para position
 * 
 * Antes: role = "lider" ou "pastor"
 * Depois: role = "membro", position = "lider" ou "pastor"
 */
export const migrateRoleToPosition = internalMutation({
    args: {},
    handler: async (ctx) => {
        const allPeople = await ctx.db.query("people").collect();

        let migratedCount = 0;

        for (const person of allPeople) {
            // @ts-ignore - Ignorar erro de tipo temporariamente para acessar valores antigos
            if (person.role === "lider" || person.role === "pastor") {
                // @ts-ignore
                const oldRole = person.role;

                await ctx.db.patch(person._id, {
                    role: "membro", // Todos viram membros
                    position: oldRole as "lider" | "pastor", // Cargo vai para position
                });

                migratedCount++;
                console.log(`Migrado: ${person.fullName} - ${oldRole} → membro + position: ${oldRole}`);
            }
        }

        return {
            success: true,
            migratedCount,
            message: `${migratedCount} pessoa(s) migrada(s) com sucesso!`
        };
    },
});

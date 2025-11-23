const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🔍 Iniciando verificação do ambiente...\n');

const checks = [
    {
        name: 'Node Modules',
        check: () => fs.existsSync(path.join(__dirname, '..', 'node_modules')),
        fix: 'Execute `npm install`'
    },
    {
        name: 'Convex Folder Structure',
        check: () => fs.existsSync(path.join(__dirname, '..', 'convex')),
        fix: 'A pasta `convex/` não foi encontrada. Execute `npx convex dev` para inicializar.'
    },
    {
        name: 'Convex Generated API',
        check: () => fs.existsSync(path.join(__dirname, '..', 'convex', '_generated', 'api.d.ts')),
        fix: 'Execute `npx convex codegen` ou `npx convex dev`'
    },
    {
        name: 'Convex Storage Logic',
        check: () => fs.existsSync(path.join(__dirname, '..', 'convex', 'storage.ts')),
        fix: 'Arquivo convex/storage.ts está faltando'
    },
];

let hasErrors = false;

checks.forEach(({ name, check, fix }) => {
    try {
        if (check()) {
            console.log(`✅ ${name}: OK`);
        } else {
            console.log(`❌ ${name}: FALHOU`);
            console.log(`   Solução: ${fix}`);
            hasErrors = true;
        }
    } catch (e) {
        console.log(`❌ ${name}: ERRO AO VERIFICAR (${e.message})`);
        hasErrors = true;
    }
});

// Verificar se api.d.ts contém 'storage'
try {
    const apiPath = path.join(__dirname, '..', 'convex', '_generated', 'api.d.ts');
    if (fs.existsSync(apiPath)) {
        const content = fs.readFileSync(apiPath, 'utf8');
        if (content.includes('storage')) {
            console.log('✅ Convex API Types (Storage): OK');
        } else {
            console.log('❌ Convex API Types (Storage): FALHOU');
            console.log('   O codegen não incluiu o módulo storage. Execute `npx convex codegen`.');
            hasErrors = true;
        }
    }
} catch (e) {
    console.error('Erro ao ler api.d.ts:', e);
}

console.log('\n🔍 Verificando TypeScript...');
try {
    execSync('npx tsc --noEmit', { stdio: 'inherit', cwd: path.join(__dirname, '..') });
    console.log('✅ TypeScript Check: OK');
} catch (e) {
    console.log('❌ TypeScript Check: FALHOU (Verifique os erros acima)');
    hasErrors = true;
}

console.log('\n-----------------------------------');
if (hasErrors) {
    console.log('⚠️  Foram encontrados problemas. Por favor, corrija-os antes de continuar.');
    process.exit(1);
} else {
    console.log('🎉 Tudo parece estar correto! O ambiente está pronto.');
    process.exit(0);
}

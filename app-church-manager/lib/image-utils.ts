/**
 * Utilitários para trabalhar com imagens e upload no Convex
 */

/**
 * Converte uma URI de imagem local para Base64
 * @param uri - URI local da imagem
 * @returns String Base64 da imagem
 */
export async function uriToBase64(uri: string): Promise<string> {
    const response = await fetch(uri);
    const blob = await response.blob();

    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = reject;
        reader.onload = () => {
            if (typeof reader.result === 'string') {
                resolve(reader.result);
            } else {
                reject(new Error('Failed to convert to base64'));
            }
        };
        reader.readAsDataURL(blob);
    });
}

/**
 * Obtém dimensões de uma imagem
 * @param uri - URI da imagem
 * @returns Objeto com width e height
 */
export async function getImageDimensions(uri: string): Promise<{ width: number; height: number }> {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
            resolve({ width: img.width, height: img.height });
        };
        img.onerror = reject;
        img.src = uri;
    });
}

/**
 * Valida se o formato da imagem é suportado
 * @param uri - URI da imagem
 * @returns true se o formato é suportado
 */
export function isValidImageFormat(uri: string): boolean {
    const validExtensions = ['.jpg', '.jpeg', '.png', '.webp'];
    const lowerUri = uri.toLowerCase();
    return validExtensions.some(ext => lowerUri.includes(ext));
}

/**
 * Calcula o tamanho de uma imagem em KB
 * @param base64 - String base64 da imagem
 * @returns Tamanho em KB
 */
export function getImageSizeInKB(base64: string): number {
    const sizeInBytes = (base64.length * 3) / 4;
    return Math.round(sizeInBytes / 1024);
}

/**
 * Gera uma URL de placeholder para eventos sem imagem
 * @param seed - Seed para gerar a imagem (ex: título do evento)
 * @returns URL do placeholder
 */
export function getEventPlaceholder(seed?: string): string {
    const placeholders = [
        'https://images.unsplash.com/photo-1511632765486-a01980e01a18?q=80&w=2070&auto=format&fit=crop', // Worship
        'https://images.unsplash.com/photo-1507692049790-de58290a4334?q=80&w=2070&auto=format&fit=crop', // Bible
        'https://images.unsplash.com/photo-1438232992991-995b7058bbb3?q=80&w=2073&auto=format&fit=crop', // Community
        'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?q=80&w=2070&auto=format&fit=crop', // Prayer
        'https://images.unsplash.com/photo-1533134486753-c833f0ed4866?q=80&w=2070&auto=format&fit=crop', // Music
    ];

    if (!seed) {
        return placeholders[0];
    }

    // Usa o seed para selecionar consistentemente um placeholder
    const index = seed.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % placeholders.length;
    return placeholders[index];
}

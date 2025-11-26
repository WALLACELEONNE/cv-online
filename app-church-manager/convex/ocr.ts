import { v } from "convex/values";
import { action } from "./_generated/server";

/**
 * OCR usando OCR.space API (Gratuito - 25k requests/mês)
 * Docs: https://ocr.space/OCRAPI
 */
export const analyzeReceipt = action({
    args: {
        imageBase64: v.string(),
        fileType: v.optional(v.union(v.literal("image"), v.literal("pdf"))),
    },
    handler: async (ctx, args) => {
        try {
            console.log("[LOG] Iniciando OCR com OCR.space...");

            const cleanBase64 = args.imageBase64.replace(/^data:image\/\w+;base64,/, '');

            const formData = new URLSearchParams();
            formData.append('base64Image', `data:image/jpeg;base64,${cleanBase64}`);
            formData.append('language', 'por');
            formData.append('isOverlayRequired', 'false');
            formData.append('detectOrientation', 'true');
            formData.append('scale', 'true');
            formData.append('OCREngine', '2');

            const response = await fetch("https://api.ocr.space/parse/image", {
                method: "POST",
                headers: {
                    "apikey": "helloworld",
                    "Content-Type": "application/x-www-form-urlencoded",
                },
                body: formData.toString(),
            });

            if (!response.ok) {
                throw new Error(`OCR API error: ${response.status}`);
            }

            const data = await response.json();

            if (data.IsErroredOnProcessing) {
                const errorMsg = Array.isArray(data.ErrorMessage)
                    ? data.ErrorMessage.join(', ')
                    : data.ErrorMessage || "Erro no OCR";
                throw new Error(errorMsg);
            }

            if (!data.ParsedResults || data.ParsedResults.length === 0) {
                throw new Error("Nenhum texto detectado");
            }

            const text = data.ParsedResults[0].ParsedText;
            const lines = text.split('\n').filter((line: string) => line.trim());

            // 1. VALOR
            const amountRegex = /(?:R\$\s?)?(\d{1,3}(?:\.\d{3})*,\d{2})/g;
            const amountMatches = text.match(amountRegex);
            let amount = 0;

            if (amountMatches && amountMatches.length > 0) {
                const valorDocMatch = text.match(/(?:Valor do documento)[^\d]*(?:R\$\s?)?(\d{1,3}(?:\.\d{3})*,\d{2})/i);

                if (valorDocMatch) {
                    amount = parseFloat(valorDocMatch[1].replace(/\./g, '').replace(',', '.'));
                } else {
                    const amounts = amountMatches.map((m: string) =>
                        parseFloat(m.replace(/R\$/g, '').trim().replace(/\./g, '').replace(',', '.'))
                    );
                    amount = Math.max(...amounts);
                }
            }

            // 2. DATA DO DOCUMENTO
            let date = new Date().toISOString().split('T')[0];
            const dataDocMatch = text.match(/(?:Data do Doc)[^\d]*(\d{2})\/(\d{2})\/(\d{4})/i);

            if (dataDocMatch) {
                const [, day, month, year] = dataDocMatch;
                date = `${year}-${month}-${day}`;
            }

            // 3. BENEFICIÁRIO (estratégias múltiplas)
            let merchant = "Não identificado";
            let merchantCnpj = "";

            // Estratégia 1: Linha com "Beneficiário" isolado, pega linha seguinte
            const beneficiarioLabelIndex = lines.findIndex((l: string) => /^Benefici[aá]rio\s*$/i.test(l.trim()));

            if (beneficiarioLabelIndex >= 0 && beneficiarioLabelIndex < lines.length - 1) {
                let nextLineIndex = beneficiarioLabelIndex + 1;
                const candidateLine = lines[nextLineIndex];

                // Verifica se não é código de barras
                if (!/^\d[\d\s.]{20,}/.test(candidateLine)) {
                    merchant = candidateLine.trim().substring(0, 50);

                    // Procura CNPJ nas próximas 3 linhas
                    for (let i = nextLineIndex; i < Math.min(nextLineIndex + 3, lines.length); i++) {
                        const cnpjMatch = lines[i].match(/(\d{2,3}\.\d{3}\.\d{3}\/\d{4}-\d{2}|\d{3}\.\d{3}\.\d{3}-\d{2})/);
                        if (cnpjMatch) {
                            merchantCnpj = cnpjMatch[1];
                            break;
                        }
                    }

                    console.log("[LOG] Beneficiário (após label):", merchant, "CNPJ:", merchantCnpj);
                }
            }

            // Estratégia 2: Padrão "NOME | CPF/CNPJ: XXXXX"
            if (merchant === "Não identificado") {
                const beneficiarioMatch = text.match(/([A-Z][A-Z\s]{10,50})\s*\|\s*(?:CPF\/CNPJ|CNPJ|CPF)[:\s]*(\d{2,3}\.\d{3}\.\d{3}[\/\-]\d{4}-\d{2}|\d{3}\.\d{3}\.\d{3}-\d{2})/i);

                if (beneficiarioMatch) {
                    merchant = beneficiarioMatch[1].trim().substring(0, 50);
                    merchantCnpj = beneficiarioMatch[2];
                    console.log("[LOG] Beneficiário (padrão NOME | CNPJ):", merchant, "CNPJ:", merchantCnpj);
                }
            }

            // Estratégia 3: Linhas em MAIÚSCULAS (mas evita código de barras)
            if (merchant === "Não identificado") {
                const upperLines = lines.filter((l: string) => {
                    if (/^\d[\d\s.]{20,}/.test(l)) return false;
                    if (l.length < 10) return false;

                    const words = l.split(' ');
                    const upperWords = words.filter(w => w === w.toUpperCase() && w.length > 2);
                    return upperWords.length >= 2;
                });

                if (upperLines.length > 0) {
                    merchant = upperLines[0].substring(0, 50).trim();
                    console.log("[LOG] Nome em maiúsculas:", merchant);
                }
            }

            // 4. NÚMERO DO DOCUMENTO (mais preciso)
            let documentNumber = "";
            const docNumMatch = text.match(/N[°º]\s*do\s*documento[\s:]*(\d{4,}\s*\d*)/i);
            if (docNumMatch) {
                documentNumber = docNumMatch[1].trim();
                console.log("[LOG] Número do documento:", documentNumber);
            } else {
                // Fallback: padrão "2280 001" ou "2280/001"
                const altDocMatch = text.match(/\b(\d{4}[\s\/]\d{3})\b/);
                if (altDocMatch) {
                    documentNumber = altDocMatch[1].trim();
                    console.log("[LOG] Número do documento (fallback):", documentNumber);
                }
            }

            // 5. VENCIMENTO
            let dueDate = "";
            const vencimentoMatch = text.match(/(?:Vencimento)[:\s]*(\d{2})\/(\d{2})\/(\d{4})/i);
            if (vencimentoMatch) {
                const [, day, month, year] = vencimentoMatch;
                dueDate = `${year}-${month}-${day}`;
            }

            // 6. DATA DE PROCESSAMENTO
            let processingDate = "";
            const processingMatch = text.match(/(?:Data Proces)[^\d]*(\d{2})\/(\d{2})\/(\d{4})/i);
            if (processingMatch) {
                const [, day, month, year] = processingMatch;
                processingDate = `${year}-${month}-${day}`;
            }

            return {
                amount: amount || 0,
                date: date,
                dueDate: dueDate,
                processingDate: processingDate || date,
                documentNumber: documentNumber,
                description: merchant || "Compra via OCR",
                merchant: merchant,
                merchantCnpj: merchantCnpj,
                rawText: text,
            };

        } catch (error: any) {
            console.error("[ERROR] Erro no OCR:", error);

            return {
                amount: 0,
                date: new Date().toISOString().split('T')[0],
                dueDate: "",
                processingDate: "",
                documentNumber: "",
                description: "Falha no OCR",
                merchant: "Erro: " + (error.message || "Desconhecido"),
                merchantCnpj: "",
                rawText: "",
                error: error.message,
            };
        }
    },
});

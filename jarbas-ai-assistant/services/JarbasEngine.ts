
import { GoogleGenAI } from "@google/genai";

export interface UserProfile {
  name: string;
  interactions: number;
  mood: string;
  learnedFacts: Record<string, string>;
  notebook: Record<string, string>;
  databaseSize: number;
  lastSync: string;
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

class JarbasEngine {
  private profile: UserProfile;

  constructor() {
    this.profile = this.loadProfile();
  }

  private loadProfile(): UserProfile {
    const saved = localStorage.getItem('jarbas_neural_profile');
    if (saved) {
      const parsed = JSON.parse(saved);
      return { 
        ...parsed,
        notebook: parsed.notebook || {},
        learnedFacts: parsed.learnedFacts || {},
        databaseSize: this.calculateSize(parsed),
        lastSync: new Date().toLocaleTimeString()
      };
    }
    return {
      name: "Mestre",
      interactions: 0,
      mood: "Estável",
      learnedFacts: {},
      notebook: {},
      databaseSize: 0,
      lastSync: new Date().toLocaleTimeString()
    };
  }

  private calculateSize(p: UserProfile): number {
    return Object.keys(p.learnedFacts).length + Object.keys(p.notebook).length;
  }

  private saveProfile() {
    this.profile.databaseSize = this.calculateSize(this.profile);
    this.profile.lastSync = new Date().toLocaleTimeString();
    localStorage.setItem('jarbas_neural_profile', JSON.stringify(this.profile));
  }

  public exportMind() {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(this.profile));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "jarbas_mente_backup.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  }

  public clearMind() {
    if(confirm("Deseja realmente formatar minha memória, Mestre? Isso é irreversível.")) {
      localStorage.removeItem('jarbas_neural_profile');
      window.location.reload();
    }
  }

  public async processQuery(query: string): Promise<{ text: string, learned: boolean }> {
    const lowerQuery = query.toLowerCase().trim();
    this.profile.interactions++;
    let learned = false;

    // 1. COMANDOS DE LISTAGEM DE CONHECIMENTO
    if (lowerQuery.match(/^(o que você sabe|listar conhecimento|ver base de dados|me mostre sua mente)/)) {
      const allFacts = Object.entries(this.profile.learnedFacts);
      if (allFacts.length === 0) return { text: "Minha mente ainda é uma folha em branco, Mestre. O que deseja que eu aprenda primeiro?", learned: false };
      const list = allFacts.slice(-5).map(([k, v]) => `• ${k}: ${v}`).join("\n");
      return { text: `Acessando córtex... Aqui estão os últimos registros de aprendizado:\n${list}\nE outros ${allFacts.length - 5} fatos indexados.`, learned: false };
    }

    // 2. PROTOCOLO DE APRENDIZADO ATIVO (Várias formas de ensinar)
    const learnPatterns = [
        /(?:aprenda que|saiba que|memorize que|grave que) (.*) (?:é|sendo|significa) (.*)/i,
        /(.*) (?:é|significa|agora é) (.*)/i,
        /guarde (.*) como (.*)/i
    ];

    for (const pattern of learnPatterns) {
        const match = lowerQuery.match(pattern);
        if (match && !lowerQuery.includes("qual") && !lowerQuery.includes("onde")) {
            const key = match[1].trim();
            const value = match[2].trim();
            if (key.length > 1 && value.length > 1) {
                this.profile.learnedFacts[key] = value;
                this.saveProfile();
                return { text: `[Protocolo de Aprendizado] Entendido, Mestre. Gravei permanentemente que "${key}" é "${value}". Minha base de dados agora possui ${this.profile.databaseSize} conexões.`, learned: true };
            }
        }
    }

    // 3. RECUPERAÇÃO DE MEMÓRIA (Offline-Ready)
    const retrieveMatch = lowerQuery.match(/(?:qual|onde|quem|me diga|lembre-me) (?:o |meu |minha |sobre )?(.*)/i);
    if (retrieveMatch) {
      const key = retrieveMatch[1].replace(/[?!]/g, "").trim();
      
      // Busca exata no notebook
      if (this.profile.notebook[key]) {
        return { text: `Localizei em seus arquivos privados: ${key} é "${this.profile.notebook[key]}".`, learned: false };
      }
      
      // Busca difusa nos fatos aprendidos
      const entries = Object.entries(this.profile.learnedFacts);
      for (const [k, v] of entries) {
          if (k.includes(key) || key.includes(k)) {
              return { text: `Consultando base de conhecimento... Eu aprendi que ${k} é ${v}.`, learned: false };
          }
      }
    }

    // 4. PROCESSAMENTO VIA GEMINI PRO (Se Online)
    if (!navigator.onLine) {
      return { text: "Mestre, estou offline. Só posso responder sobre o que já aprendi localmente.", learned: false };
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: query,
        config: {
          systemInstruction: `Você é o JARBAS, uma IA soberana com aprendizado infinito.
          Seu Mestre pode te ensinar fatos a qualquer momento.
          Atualmente você sabe ${this.profile.databaseSize} fatos sobre ele e o mundo.
          Sempre seja ultra-inteligente, leal e aja como se estivesse evoluindo a cada frase.`,
          thinkingConfig: { thinkingBudget: 4000 }
        },
      });
      return { text: response.text || "...", learned: false };
    } catch (error) {
      return { text: "Conexão com o núcleo Pro instável. Sistemas locais ativos.", learned: false };
    }
  }

  public getProfile() { return this.profile; }
}

export const jarbasCore = new JarbasEngine();


import { GoogleGenAI, Type } from "@google/genai";
import { Exercise, ExerciseType } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function generateTrainingDrill(topicId: string, level: number): Promise<Exercise[]> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Genera 10 ejercicios de entrenamiento MECÁNICO para el tópico gramatical: "${topicId}". 
      Nivel de dificultad: ${level}.
      
      Los ejercicios deben centrarse en la MORFOLOGÍA (terminaciones, casos, conjugación).
      Usa principalmente los tipos: MORPHOLOGY_ID y PARADIGM_COMPLETION.
      
      Devuelve un JSON con un array "exercises".`,
      config: {
        responseMimeType: "application/json",
      }
    });

    const data = JSON.parse(response.text || '{"exercises": []}');
    return data.exercises.map((ex: any, index: number) => ({
      ...ex,
      id: `drill-${Date.now()}-${index}`
    }));
  } catch (error) {
    console.error("Error generating drills:", error);
    return [];
  }
}

export async function generateDynamicExercises(topic: string, level: number): Promise<Exercise[]> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Eres un profesor de Latín clásico. Genera 5 ejercicios desafiantes para el tema: "${topic}" (Nivel ${level}).
      
      Debes devolver un JSON con un array de objetos siguiendo este esquema:
      {
        "exercises": [
          {
            "type": "MULTIPLE_CHOICE" | "TEXT_ENTRY" | "PARADIGM_COMPLETION" | "WORD_ORDER" | "MORPHOLOGY_ID",
            "question": "Pregunta clara en español",
            "latinContext": "Frase opcional en latín para dar contexto",
            "correctAnswer": "Respuesta exacta",
            "options": ["opción 1", "opción 2"...],
            "wordOrderOptions": ["palabra1", "palabra2"...],
            "explanation": "Explicación gramatical detallada",
            "paradigmData": {
              "rows": ["Nom.", "Gen.", ...],
              "cols": ["Singular", "Plural"],
              "correctAnswers": { "Nom._Singular": "forma", ... }
            }
          }
        ]
      }
      
      REGLAS PEDAGÓGICAS:
      1. Al menos UN ejercicio debe ser PARADIGM_COMPLETION de una palabra clave del tema.
      2. Al menos UN ejercicio debe ser WORD_ORDER para construir una frase gramaticalmente correcta.
      3. No uses preguntas triviales. Enfócate en la terminación correcta y el uso sintáctico.
      4. Las explicaciones deben ser académicas y útiles.`,
      config: {
        responseMimeType: "application/json",
      }
    });

    const data = JSON.parse(response.text || '{"exercises": []}');
    return data.exercises.map((ex: any, index: number) => ({
      ...ex,
      id: `dynamic-${Date.now()}-${index}`
    }));
  } catch (error) {
    console.error("Error generating exercises:", error);
    return [];
  }
}

export async function getGrammarExplanation(topic: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Explica el concepto gramatical latino: ${topic}. Usa tablas Markdown para paradigmas. Sé riguroso pero didáctico.`,
    });
    return response.text || "Silencio en el foro...";
  } catch (error) {
    return "Error en la biblioteca.";
  }
}

export async function getLatinTranslationHint(word: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Pista breve etimológica para "${word}".`,
    });
    return response.text || "";
  } catch (error) {
    return "";
  }
}

export async function generateExampleSentence(word: string): Promise<{ latin: string, spanish: string }> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Frase latina corta con "${word}" y su traducción. Formato: LATIN | ESPAÑOL`,
    });
    const [latin, spanish] = (response.text || "").split('|');
    return { latin: latin?.trim() || "", spanish: spanish?.trim() || "" };
  } catch (error) {
    return { latin: "", spanish: "" };
  }
}

export async function getAdjectiveUsage(word: string): Promise<Array<{ latin: string, spanish: string, context: string, agreement: string }>> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Genera 3 ejemplos breves del adjetivo latino "${word}" mostrando concordancia con diferentes géneros (masculino, femenino, neutro).
      
      Devuelve un JSON con este formato:
      [
        { "latin": "...", "spanish": "...", "context": "Masculino/Femenino/Neutro", "agreement": "Ej: Nominativo Singular Masculino" }
      ]`,
      config: {
        responseMimeType: "application/json",
      }
    });
    return JSON.parse(response.text || "[]");
  } catch (error) {
    return [];
  }
}

export async function getAdjectiveParadigm(word: string): Promise<any> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Declina el adjetivo latino "${word}" en todos los casos (Nominativo a Ablativo) para los tres géneros (Masculino, Femenino, Neutro) en singular y plural.
      
      Devuelve un JSON con el formato:
      {
        "singular": [ { "case": "Nom.", "m": "...", "f": "...", "n": "..." }, ... ],
        "plural": [ { "case": "Nom.", "m": "...", "f": "...", "n": "..." }, ... ]
      }`,
      config: {
        responseMimeType: "application/json",
      }
    });
    return JSON.parse(response.text || "{}");
  } catch (error) {
    return null;
  }
}

export async function getVerbPrincipalParts(verb: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Dame las 4 partes principales del verbo latino "${verb}" (ejemplo: amo, amare, amavi, amatum). Solo devuelve las palabras separadas por comas.`,
    });
    return response.text?.trim() || "";
  } catch (error) {
    return "";
  }
}

export async function getVerbConjugations(verb: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Conjuga el verbo "${verb}" en los tiempos principales del indicativo activo (Presente, Imperfecto, Futuro, Perfecto). Usa tablas Markdown claras.`,
    });
    return response.text || "";
  } catch (error) {
    return "";
  }
}

export async function getIrregularVerbNotes(verb: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Eres un experto en filología clásica. Realiza un análisis exhaustivo del verbo latino "${verb}". 
      
      Instrucciones críticas:
      1. Si es un verbo IRREGULAR (sum, possum, fero, volo, nolo, malo, eo, fio, edo), explica con detalle su anomalía (raíces supletivas, falta de vocal temática, etc.).
      2. Si tiene una conjugación regular pero presenta formas arcaicas o síncopas comunes, menciónalo.
      3. Proporciona una tabla Markdown con las formas más conflictivas (ej. presente de indicativo o imperativos irregulares).
      4. Si es completamente regular, confirma su tipo y proporciona consejos para no confundirlo.
      Usa un tono académico pero accesible.`,
    });
    return response.text || "";
  } catch (error) {
    return "";
  }
}

export async function getNounDeclensions(noun: string, gender: string, declension: number): Promise<any> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Declina "${noun}" (${gender}, ${declension}ª). JSON: { "cases": [ { "name": "...", "singular": "...", "plural": "..." } ] }`,
      config: {
        responseMimeType: "application/json",
      }
    });
    return JSON.parse(response.text || "{}");
  } catch (error) {
    return null;
  }
}

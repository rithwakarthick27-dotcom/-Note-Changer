import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

// ES module path resolution
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
// Port 3000 is required by the infrastructure
const PORT = 3000;

app.use(express.json({ limit: '15mb' }));

// Initialize Gemini client using GEMINI_API_KEY from environment secrets
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;
if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Check api health and API key presence
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    hasApiKey: !!apiKey,
  });
});

// Primary endpoint for converting notes into various educational assets
app.post('/api/transform', async (req, res) => {
  try {
    if (!ai) {
      return res.status(500).json({
        error: 'Gemini API is not configured. Please add GEMINI_API_KEY in Settings > Secrets.',
      });
    }

    const { text, image, format, characterCustomization, advancedStoryOptions } = req.body;

    if (!text && !image) {
      return res.status(400).json({
        error: 'Please provide either notes text or an image of the notes/book page.',
      });
    }

    let customizationPrompt = '';
    if (characterCustomization && characterCustomization.name) {
      customizationPrompt = `
      CRITICAL CHARACTER CUSTOMIZATION REQUIREMENT:
      You MUST feature a customized protagonist/character named "${characterCustomization.name}" who is central to the generated story, dialogue, or comic panels.
      The character's physical description: "${characterCustomization.physicalAttributes || 'Not specified'}"
      The character's clothing/attire: "${characterCustomization.clothing || 'Not specified'}"
      The character's personality/attitude: "${characterCustomization.personality || 'Not specified'}"
      Ensure that dialogue/panels/game text explicitly mentions or visually describes these traits.
      `;
    }

    let advancedOptionsPrompt = '';
    if (advancedStoryOptions) {
      advancedOptionsPrompt = `
      CRITICAL NARRATIVE STYLE REQUIREMENT:
      Please write the content adhering to the following story genre and narrative format:
      - Story Genre: "${advancedStoryOptions.genre || 'Adventure/Educational'}" (e.g., fantasy, sci-fi, mystery, horror)
      - Narrative Structure: "${advancedStoryOptions.narrativeStructure || 'linear'}" (e.g., linear, non-linear/flashbacks, choice-based branches)
      Reflect these thematic elements heavily in the tone, visual mood, and terminology used.
      `;
    }

    const promptText = `
      You are an expert study assistant. Your task is to transform the provided educational notes, book page, or storybook content into the requested study tool.
      
      We have provided you with:
      ${text ? `- Pinned text notes: "${text}"` : ''}
      ${image ? '- An attached image of the notes/book (already provided in the multimodal parts)' : ''}
      
      You must transform this content into the requested format: "${format}".
      Please analyze the key educational concepts, vocabulary, structures, and information from the source material and design a highly engaging learning experience.

      ${customizationPrompt}
      ${advancedOptionsPrompt}
    `;

    let responseSchema: any = null;
    let systemInstruction = '';

    if (format === 'comic') {
      systemInstruction = `
        Transform the notes into an action-packed, educational comic story or storyboard. 
        Create a storyline where characters interact, discuss, or experience the concepts from the notes (e.g., cell organelles as a bustling city, math concepts as secret puzzle codes, history events as time-travel adventures).
        Provide a list of 5-6 chronological comic panels. Each panel must have:
        1. panelNumber: integer (1, 2, 3...)
        2. sceneDescription: Clear instruction of what is visually happening (e.g. "Inside a cartoon nucleus with floating organelles looking like little factories.")
        3. narratorText: Captions summarizing the concept (e.g., "Meanwhile, the Golgi apparatus was busy sorting and packaging...")
        4. dialogue: Character dialogue bubbles (e.g., "Golgi: 'I need this protein shipped out to the cell membrane ASAP!'")
        5. visualMood: A description of the visual atmosphere (e.g., "Active, busy, fluorescent cyan and pink")
        6. accentColor: Hex color code representing the background color of this panel (use bright Neo-Brutalist colors like #FFD93D, #6BCB77, #4D96FF, #FF6B6B, #A29BFE, #4ECDC4)
      `;
      responseSchema = {
        type: Type.OBJECT,
        properties: {
          storyTitle: { type: Type.STRING, description: 'An exciting comic title combining the core study concept and a fun adventure theme' },
          overview: { type: Type.STRING, description: 'Brief overview of the story and characters' },
          panels: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                panelNumber: { type: Type.INTEGER },
                sceneDescription: { type: Type.STRING },
                narratorText: { type: Type.STRING },
                dialogue: { type: Type.STRING },
                visualMood: { type: Type.STRING },
                accentColor: { type: Type.STRING },
              },
              required: ['panelNumber', 'sceneDescription', 'narratorText', 'dialogue', 'visualMood', 'accentColor'],
            },
          },
        },
        required: ['storyTitle', 'overview', 'panels'],
      };
    } else if (format === 'audiobook') {
      systemInstruction = `
        Transform the notes into an engaging audiobook script formatted as an immersive story narrative. 
        Create 2-3 short chapters. The text must be conversational, captivating, and read-aloud friendly, using storytelling techniques (like suspense, analogies, or dialogues) to make educational concepts highly memorable.
        Each chapter must contain:
        1. chapterTitle: Clear, engaging title
        2. fullText: Extensive read-aloud narrative story (around 150-300 words per chapter) that breaks down the concepts step-by-step.
        3. keyLessons: 2-3 key bullet point takeaways from the chapter.
      `;
      responseSchema = {
        type: Type.OBJECT,
        properties: {
          audiobookTitle: { type: Type.STRING, description: 'Elegant title for the educational audiobook' },
          durationMinutes: { type: Type.INTEGER, description: 'Estimated audio duration in minutes' },
          narratorName: { type: Type.STRING, description: 'The persona/voice of the narrator (e.g., Professor Spark, Lady History, Eco Ranger)' },
          narrativeIntroduction: { type: Type.STRING, description: 'A welcoming, theatrical audio introduction setting the stage' },
          chapters: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                chapterTitle: { type: Type.STRING },
                fullText: { type: Type.STRING, description: 'Detailed story text to be read aloud' },
                keyLessons: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
              },
              required: ['chapterTitle', 'fullText', 'keyLessons'],
            },
          },
        },
        required: ['audiobookTitle', 'durationMinutes', 'narratorName', 'narrativeIntroduction', 'chapters'],
      };
    } else if (format === 'test') {
      systemInstruction = `
        Transform the notes into an interactive practice test paper containing 5 high-quality questions of various styles: multiple-choice, true-false, fill-in-the-blanks, or short-answer.
        Each question must be challenging but fair, based exactly on the concepts in the notes.
        For each question provide:
        1. id (1 to 5)
        2. type: must be exactly 'multiple-choice', 'true-false', 'fill-blank', or 'short-answer'
        3. questionText: Clear question prompt
        4. options: list of 4 options (only for multiple-choice, leave empty array for others)
        5. correctAnswer: exact string of the correct choice or correct keyword phrase
        6. explanation: clear, supportive explanation of the correct answer and why other choices are wrong.
      `;
      responseSchema = {
        type: Type.OBJECT,
        properties: {
          testTitle: { type: Type.STRING, description: 'Custom test title, e.g., "Ecosystems Mastery Challenge"' },
          timeLimitMinutes: { type: Type.INTEGER, description: 'Recommended testing time limit' },
          questions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.INTEGER },
                type: { type: Type.STRING, description: 'Must be multiple-choice, true-false, fill-blank, or short-answer' },
                questionText: { type: Type.STRING },
                options: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                correctAnswer: { type: Type.STRING },
                explanation: { type: Type.STRING },
              },
              required: ['id', 'type', 'questionText', 'options', 'correctAnswer', 'explanation'],
            },
          },
        },
        required: ['testTitle', 'timeLimitMinutes', 'questions'],
      };
    } else if (format === 'flashcards') {
      systemInstruction = `
        Transform the notes into a highly effective deck of 6-8 double-sided flashcards.
        Focus on key terms, definitions, critical processes, equations, or important facts.
        Each card must have:
        1. id (1, 2, 3...)
        2. front: Prompt, term, or question (e.g., "Mitochondria")
        3. back: Answer, explanation, or visual description (e.g., "Known as the powerhouse of the cell. Double-membraned organelle where cellular respiration occurs to produce ATP energy.")
        4. category: Topic category for organizing (e.g., "Organelles")
        5. hint: A short memory aid, mnemonic, or tip (e.g., "Think energy and power generator!")
      `;
      responseSchema = {
        type: Type.OBJECT,
        properties: {
          setName: { type: Type.STRING, description: 'Creative name for the flashcard deck' },
          cards: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.INTEGER },
                front: { type: Type.STRING },
                back: { type: Type.STRING },
                category: { type: Type.STRING },
                hint: { type: Type.STRING },
              },
              required: ['id', 'front', 'back', 'category', 'hint'],
            },
          },
        },
        required: ['setName', 'cards'],
      };
    } else if (format === 'game') {
      systemInstruction = `
        Transform the notes into an educational RPG text adventure game! 
        Design a quest with 3 stages. In each stage, the player faces a Boss representing a major concept or misconception (e.g., "The Mitochondrion Sentinel" or "Entropy Overlord").
        To defeat each boss, the player must answer an educational question correctly.
        For each stage provide:
        1. stageNumber (1, 2, 3)
        2. stageName: (e.g., "The Cellular Generator Room")
        3. bossName: (e.g., "Adenosine Guardian")
        4. bossIntro: An epic, stylized dramatic greeting from the boss introducing the challenge
        5. questions: A list of 2 multiple choice questions for this stage. Each question must have:
           - id (number)
           - questionText: Question content
           - options: list of 4 options
           - correctAnswer: correct choice string
           - damageDealt: positive integer (e.g., 50)
           - victoryMessage: short text showing what happens to the boss when correctly answered
      `;
      responseSchema = {
        type: Type.OBJECT,
        properties: {
          gameTitle: { type: Type.STRING, description: 'Creative epic title of the educational quest' },
          questDescription: { type: Type.STRING, description: 'Narrative setting the player\'s objective and the world context' },
          characterClasses: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING, description: 'e.g., Bio-Mage, Robo-Mechanic, Chrono-Scholar' },
                ability: { type: Type.STRING, description: 'A fun class-specific super move description' },
              },
              required: ['name', 'ability'],
            },
          },
          stages: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                stageNumber: { type: Type.INTEGER },
                stageName: { type: Type.STRING },
                bossName: { type: Type.STRING },
                bossIntro: { type: Type.STRING },
                questions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.INTEGER },
                      questionText: { type: Type.STRING },
                      options: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      correctAnswer: { type: Type.STRING },
                      damageDealt: { type: Type.INTEGER },
                      victoryMessage: { type: Type.STRING },
                    },
                    required: ['id', 'questionText', 'options', 'correctAnswer', 'damageDealt', 'victoryMessage'],
                  },
                },
              },
              required: ['stageNumber', 'stageName', 'bossName', 'bossIntro', 'questions'],
            },
          },
        },
        required: ['gameTitle', 'questDescription', 'characterClasses', 'stages'],
      };
    }

    const contents: any[] = [];

    if (image) {
      const match = image.match(/^data:([^;]+);base64,(.+)$/);
      if (match) {
        const mimeType = match[1];
        const data = match[2];
        contents.push({
          inlineData: { mimeType, data },
        });
      } else {
        contents.push({
          inlineData: { mimeType: 'image/jpeg', data: image },
        });
      }
    }

    contents.push({ text: promptText });

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema,
        temperature: 0.9,
      },
    });

    const parsedData = JSON.parse(response.text || '{}');
    res.json(parsedData);

  } catch (error: any) {
    console.error('Error in /api/transform:', error);
    res.status(500).json({ error: error.message || 'An error occurred during transformation.' });
  }
});

// Configure Vite middleware in development, serve static files in production
const isProd = process.env.NODE_ENV === 'production';
if (!isProd) {
  import('vite').then((vite) => {
    vite.createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    }).then((viteServer) => {
      app.use(viteServer.middlewares);
      app.listen(PORT, '0.0.0.0', () => {
        console.log(`Development full-stack server running on http://0.0.0.0:${PORT}`);
      });
    });
  }).catch((err) => {
    console.error('Failed to import Vite in development:', err);
  });
} else {
  const distPath = path.resolve(__dirname, 'dist');
  app.use(express.static(distPath));
  app.get('*', (req, res) => {
    res.sendFile(path.resolve(distPath, 'index.html'));
  });
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Production full-stack server running on http://0.0.0.0:${PORT}`);
  });
}

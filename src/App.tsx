import React, { useState, useEffect, useRef } from 'react';
import { 
  Upload, 
  Camera, 
  Sparkles, 
  BookOpen, 
  FileText, 
  Volume2, 
  Play, 
  Pause, 
  Square, 
  Gamepad2, 
  Check, 
  X, 
  Award, 
  HelpCircle, 
  Trophy, 
  RefreshCw, 
  Heart, 
  Swords, 
  Flame,
  ChevronRight,
  Info,
  Layers,
  ArrowRight,
  Download,
  Share2
} from 'lucide-react';

// Preset sample options so students can test the app instantly
const SAMPLES = [
  {
    title: "Ecosystems & Food Webs (Biology)",
    text: "An ecosystem is a community of living organisms (biotic factors) interacting with their non-living environment (abiotic factors like sunlight, temperature, and soil). In any ecosystem, energy flows from producers (plants) to consumers (herbivores and carnivores) through food chains. Food webs are networks of interconnected food chains. Decomposers, like fungi and bacteria, break down dead organic matter, recycling nutrients back into the soil. Energy is lost at each level of the food chain, with only about 10% transferred to the next level.",
    imageName: "biology_ecosystems.png",
    accentColor: "#FFD93D"
  },
  {
    title: "Kinetic & Potential Energy (Physics)",
    text: "Energy is the capacity to do work. Potential Energy (PE) is stored energy based on an object's position or state, calculated as PE = m * g * h (mass * gravity * height). Kinetic Energy (KE) is the energy of motion, calculated as KE = 0.5 * m * v² (0.5 * mass * velocity squared). According to the Law of Conservation of Energy, energy cannot be created or destroyed, only transformed from one form to another. A roller coaster at the top of a peak has high potential energy which converts into kinetic energy as it descends.",
    imageName: "physics_energy.png",
    accentColor: "#4D96FF"
  },
  {
    title: "The French Revolution (History)",
    text: "The French Revolution began in 1789 due to heavy taxation on the third estate (commoners), widespread starvation, and a massive debt crisis under King Louis XVI. On July 14, 1789, angry citizens stormed the Bastille, a medieval prison and symbol of royal oppression. The National Assembly declared the 'Declaration of the Rights of Man', promoting liberty, equality, and fraternity. The revolution ended the monarchy, introduced the Reign of Terror under Maximilien Robespierre, and eventually paved the way for Napoleon Bonaparte.",
    imageName: "history_french_rev.png",
    accentColor: "#FF6B6B"
  },
  {
    title: "Bolt the Electric Spark (Storybook)",
    text: "In a quiet circuit board, a tiny electric spark named Bolt dreamed of reaching the Great Battery. But the evil Resistors blocked his path, draining his current. 'You shall not pass!' crackled the Giant Resistor. Bolt remembered his lessons on Ohm's Law: by increasing voltage, he could push through any resistance! With a courageous surge, Bolt boosted his potential, zipped past the resistors, and safely powered the LED, lighting up the entire room.",
    imageName: "storybook_bolt.png",
    accentColor: "#A29BFE"
  }
];

export default function App() {
  // Input states
  const [inputText, setInputText] = useState(SAMPLES[0].text);
  const [inputImage, setInputImage] = useState<string | null>(null);
  const [imageName, setImageName] = useState<string | null>("biology_ecosystems.png");
  const [cameraActive, setCameraActive] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  // Camera stream refs
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Transformation states
  const [currentFormat, setCurrentFormat] = useState<'comic' | 'audiobook' | 'test' | 'flashcards' | 'game'>('comic');
  const [isTransforming, setIsTransforming] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressStage, setProgressStage] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Generated contents cache
  const [generatedComic, setGeneratedComic] = useState<any>(null);
  const [generatedAudiobook, setGeneratedAudiobook] = useState<any>(null);
  const [generatedTest, setGeneratedTest] = useState<any>(null);
  const [generatedFlashcards, setGeneratedFlashcards] = useState<any>(null);
  const [generatedGame, setGeneratedGame] = useState<any>(null);

  // Interactive audiobook states (Speech Synthesis)
  const [speechActive, setSpeechActive] = useState(false);
  const [speechPaused, setSpeechPaused] = useState(false);
  const [speechRate, setSpeechRate] = useState(1.0);
  const [speechPitch, setSpeechPitch] = useState(1.0);
  const [speechSentenceIndex, setSpeechSentenceIndex] = useState(0);
  const [audiobookChapterIndex, setAudiobookChapterIndex] = useState(0);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceName, setSelectedVoiceName] = useState<string>('');
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Interactive practice test states
  const [quizAnswers, setQuizAnswers] = useState<{ [key: number]: string }>({});
  const [quizGraded, setQuizGraded] = useState(false);
  const [shortAnswers, setShortAnswers] = useState<{ [key: number]: string }>({});
  const [shortFeedback, setShortFeedback] = useState<{ [key: number]: { isCorrect: boolean; message: string } }>({});

  // Character Customization states
  const [charName, setCharName] = useState('Bolt');
  const [charAttributes, setCharAttributes] = useState('Bright yellow electrical spark with glowing aura');
  const [charClothing, setCharClothing] = useState('Copper sandals and protective safety goggles');
  const [charPersonality, setCharPersonality] = useState('Curious, brave, loves physics puns');
  const [showCharacterEditor, setShowCharacterEditor] = useState(false);

  // Advanced Story Options states
  const [storyGenre, setStoryGenre] = useState('Sci-Fi');
  const [storyStructure, setStoryStructure] = useState('linear');
  const [showAdvancedOptions, setShowAdvancedOptions] = useState(false);

  // Interactive flashcards states
  const [flashcardIndex, setFlashcardIndex] = useState(0);
  const [flashcardFlipped, setFlashcardFlipped] = useState(false);
  const [flashcardKnowledge, setFlashcardKnowledge] = useState<{ [key: number]: 'know' | 'review' }>({});
  
  // Interactive flashcards self-test states
  const [flashcardMode, setFlashcardMode] = useState<'study' | 'test'>('study');
  const [testAnswerGuess, setTestAnswerGuess] = useState('');
  const [testSubmitted, setTestSubmitted] = useState(false);
  const [testScore, setTestScore] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [testHistory, setTestHistory] = useState<{ date: string; score: number; total: number; deckName: string }[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('notechanger_flashcard_history');
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });

  // Persist flashcard self-test history
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('notechanger_flashcard_history', JSON.stringify(testHistory));
    }
  }, [testHistory]);

  // Interactive Game states
  const [playerClass, setPlayerClass] = useState<'Bio-Mage' | 'Robo-Mechanic' | 'Chrono-Scholar'>('Bio-Mage');
  const [gameStageIndex, setGameStageIndex] = useState(0);
  const [gameHP, setGameHP] = useState({ player: 100, boss: 100 });
  const [gameLog, setGameLog] = useState<string[]>([]);
  const [selectedGameOption, setSelectedGameOption] = useState<string | null>(null);
  const [gameStageState, setGameStageState] = useState<'intro' | 'combat' | 'stage_cleared' | 'victory' | 'defeat'>('intro');
  const [gameQuestionIndex, setGameQuestionIndex] = useState(0);

  // Initialize Speech synthesis voices
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const loadVoices = () => {
        const available = window.speechSynthesis.getVoices();
        setVoices(available);
        // Default to first English voice
        const engVoice = available.find(v => v.lang.startsWith('en'));
        if (engVoice) {
          setSelectedVoiceName(engVoice.name);
        }
      };
      loadVoices();
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
    return () => {
      if (typeof window !== 'undefined') {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Preset loading helper
  const handleLoadSample = (sample: typeof SAMPLES[0]) => {
    setInputText(sample.text);
    setInputImage(null);
    setImageName(sample.imageName);
    setErrorMsg(null);
  };

  // Drag-and-drop helpers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFile = (file: File) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setInputImage(event.target.result as string);
          setImageName(file.name);
          setErrorMsg(null);
        }
      };
      reader.readAsDataURL(file);
    } else {
      setErrorMsg("Please upload a valid image file (PNG, JPG, JPEG).");
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  // Camera controllers
  const startCamera = async () => {
    try {
      setCameraActive(true);
      setErrorMsg(null);
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      streamRef.current = mediaStream;
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Camera access failed", err);
      setErrorMsg("Unable to access camera. Frame permission may be restricted or camera not found.");
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setInputImage(dataUrl);
        setImageName("camera_capture.jpg");
        stopCamera();
      }
    }
  };

  // Primary API transformation trigger
  const handleTransform = async (targetFormat = currentFormat) => {
    if (!inputText && !inputImage) {
      setErrorMsg("Please provide either study notes or take a photo first.");
      return;
    }

    setIsTransforming(true);
    setProgress(5);
    setProgressStage("Contacting Note Changer Core...");
    setErrorMsg(null);

    // Simulated progress tick to feel magic
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev < 90) {
          const increment = Math.floor(Math.random() * 8) + 3;
          const next = prev + increment;
          if (next >= 25 && next < 50) setProgressStage("Analyzing document layouts...");
          if (next >= 50 && next < 75) setProgressStage("Extracting essential study insights...");
          if (next >= 75 && next < 90) setProgressStage("Synthesizing learning materials...");
          return next;
        }
        return prev;
      });
    }, 250);

    try {
      const response = await fetch('/api/transform', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: inputText,
          image: inputImage,
          format: targetFormat,
          characterCustomization: {
            name: charName,
            physicalAttributes: charAttributes,
            clothing: charClothing,
            personality: charPersonality
          },
          advancedStoryOptions: {
            genre: storyGenre,
            narrativeStructure: storyStructure
          }
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Server failed to transform notes.");
      }

      const transformedData = await response.json();
      clearInterval(progressInterval);
      setProgress(100);
      setProgressStage("Complete! Loading study environment...");

      setTimeout(() => {
        setIsTransforming(false);
        // Cache the transformed format output
        if (targetFormat === 'comic') setGeneratedComic(transformedData);
        if (targetFormat === 'audiobook') {
          setGeneratedAudiobook(transformedData);
          setAudiobookChapterIndex(0);
          stopSpeech();
        }
        if (targetFormat === 'test') {
          setGeneratedTest(transformedData);
          setQuizAnswers({});
          setShortAnswers({});
          setShortFeedback({});
          setQuizGraded(false);
        }
        if (targetFormat === 'flashcards') {
          setGeneratedFlashcards(transformedData);
          setFlashcardIndex(0);
          setFlashcardFlipped(false);
          setFlashcardKnowledge({});
        }
        if (targetFormat === 'game') {
          setGeneratedGame(transformedData);
          initGame(transformedData);
        }
      }, 500);

    } catch (err: any) {
      clearInterval(progressInterval);
      console.error(err);
      setErrorMsg(err.message || "An unexpected error occurred during transformation.");
      setIsTransforming(false);
    }
  };

  // Automatically trigger transformation if format changes and we don't have cached data yet
  const selectFormat = (formatName: typeof currentFormat) => {
    setCurrentFormat(formatName);
    
    // Stop speech synthesis if switching formats
    stopSpeech();

    const hasData = 
      (formatName === 'comic' && generatedComic) ||
      (formatName === 'audiobook' && generatedAudiobook) ||
      (formatName === 'test' && generatedTest) ||
      (formatName === 'flashcards' && generatedFlashcards) ||
      (formatName === 'game' && generatedGame);

    if (!hasData && (inputText || inputImage)) {
      handleTransform(formatName);
    }
  };

  // AUDIOBOOK: Speech Synthesis Engine
  const getChapterSentences = () => {
    if (!generatedAudiobook) return [];
    const fullText = generatedAudiobook.chapters[audiobookChapterIndex].fullText;
    // split into sentences beautifully
    return fullText.match(/[^.!?]+[.!?]+/g) || [fullText];
  };

  const playSpeech = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    if (speechPaused) {
      window.speechSynthesis.resume();
      setSpeechPaused(false);
      setSpeechActive(true);
      return;
    }

    window.speechSynthesis.cancel();
    const sentences = getChapterSentences();
    if (sentences.length === 0) return;

    setSpeechActive(true);
    setSpeechPaused(false);

    // Speak sentence by sentence so we can track and highlight sentence index
    const speakSentence = (index: number) => {
      if (index >= sentences.length) {
        setSpeechActive(false);
        setSpeechSentenceIndex(0);
        return;
      }

      setSpeechSentenceIndex(index);
      const utterance = new SpeechSynthesisUtterance(sentences[index]);
      utteranceRef.current = utterance;

      // Pitch & Rate
      utterance.rate = speechRate;
      utterance.pitch = speechPitch;

      // Voice
      if (selectedVoiceName) {
        const foundVoice = voices.find(v => v.name === selectedVoiceName);
        if (foundVoice) utterance.voice = foundVoice;
      }

      utterance.onend = () => {
        speakSentence(index + 1);
      };

      utterance.onerror = (e) => {
        console.error("Speech error", e);
        setSpeechActive(false);
      };

      window.speechSynthesis.speak(utterance);
    };

    speakSentence(speechSentenceIndex);
  };

  const pauseSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.pause();
      setSpeechPaused(true);
    }
  };

  const stopSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setSpeechActive(false);
      setSpeechPaused(false);
      setSpeechSentenceIndex(0);
    }
  };

  useEffect(() => {
    if (speechActive && !speechPaused) {
      // Re-trigger speech if pitch/rate changes during play
      stopSpeech();
    }
  }, [speechRate, speechPitch, selectedVoiceName]);

  // TEST PAPER: Grading helper
  const handleGrading = () => {
    if (!generatedTest) return;
    setQuizGraded(true);

    // Grade any short answer questions based on semantic match word list
    const feedback: typeof shortFeedback = {};
    generatedTest.questions.forEach((q: any) => {
      if (q.type === 'short-answer') {
        const answerText = (shortAnswers[q.id] || '').toLowerCase().trim();
        const keywords = q.correctAnswer.toLowerCase().split(/[\s,]+/);
        // Check if student's answer contains at least 1-2 major key concepts/terms from the correct answer
        const matchCount = keywords.filter((word: string) => word.length > 3 && answerText.includes(word)).length;
        const isCorrect = matchCount > 0 || answerText.includes(q.correctAnswer.toLowerCase().trim());
        
        feedback[q.id] = {
          isCorrect,
          message: isCorrect 
            ? "Great explanation! You covered the core components accurately." 
            : `Needs revision. Make sure to reference the correct terms: ${q.correctAnswer}`
        };
      }
    });
    setShortFeedback(feedback);
  };

  // THE GAME: RPG Battle Loop
  const initGame = (data = generatedGame) => {
    if (!data) return;
    setGameStageIndex(0);
    setGameQuestionIndex(0);
    setGameHP({ player: 100, boss: 100 });
    setSelectedGameOption(null);
    setGameStageState('intro');
    setGameLog([`🎒 Commencing quest: ${data.gameTitle}`, `⚔️ Stage 1: Facing ${data.stages[0].bossName}`]);
  };

  const handleGameAnswer = (selectedOption: string) => {
    if (!generatedGame || gameStageState !== 'combat') return;
    setSelectedGameOption(selectedOption);

    const currentStage = generatedGame.stages[gameStageIndex];
    const currentQuestion = currentStage.questions[gameQuestionIndex];
    const isCorrect = selectedOption === currentQuestion.correctAnswer;

    setTimeout(() => {
      if (isCorrect) {
        const damage = currentQuestion.damageDealt;
        const remainingBossHP = Math.max(0, gameHP.boss - damage);
        setGameHP(prev => ({ ...prev, boss: remainingBossHP }));
        
        setGameLog(prev => [
          ...prev, 
          `✨ CORRECT! You executed your Class Ultimate move!`,
          `💥 Dealt ${damage} damage to ${currentStage.bossName}!`,
          `🏆 ${currentQuestion.victoryMessage}`
        ]);

        if (remainingBossHP <= 0) {
          // Boss Defeated!
          setTimeout(() => {
            if (gameStageIndex + 1 < generatedGame.stages.length) {
              setGameStageState('stage_cleared');
              setGameLog(prev => [...prev, `🎉 Defeated ${currentStage.bossName}! The path forward is open!`]);
            } else {
              setGameStageState('victory');
              setGameLog(prev => [...prev, `👑 CONGRATULATIONS! You defeated the final boss and completed the quest!`]);
            }
          }, 1000);
        } else {
          // Move to next question if boss still alive
          setGameQuestionIndex(prev => (prev + 1) % currentStage.questions.length);
        }
      } else {
        // Incorrect answer -> Boss counter attacks
        const damage = 25;
        const remainingPlayerHP = Math.max(0, gameHP.player - damage);
        setGameHP(prev => ({ ...prev, player: remainingPlayerHP }));
        
        setGameLog(prev => [
          ...prev,
          `❌ INCORRECT! ${currentStage.bossName} blocked your spell and retaliated!`,
          `💔 Took ${damage} damage!`,
          `💡 Concept Hint: The correct answer was "${currentQuestion.correctAnswer}". ${currentQuestion.explanation || ''}`
        ]);

        if (remainingPlayerHP <= 0) {
          setTimeout(() => {
            setGameStageState('defeat');
            setGameLog(prev => [...prev, `💀 DEFEAT! You ran out of HP. Re-study the notes and try again!`]);
          }, 1000);
        } else {
          // Keep same question or move to the next to keep flowing
          setGameQuestionIndex(prev => (prev + 1) % currentStage.questions.length);
        }
      }
      setSelectedGameOption(null);
    }, 1500);
  };

  const startStageCombat = () => {
    setGameHP(prev => ({ ...prev, boss: 100 }));
    setGameQuestionIndex(0);
    setGameStageState('combat');
    const currentStage = generatedGame.stages[gameStageIndex];
    setGameLog(prev => [...prev, `🔥 Combat started with ${currentStage.bossName}! Answer accurately to attack!`]);
  };

  const nextStage = () => {
    const nextIdx = gameStageIndex + 1;
    setGameStageIndex(nextIdx);
    setGameHP({ player: 100, boss: 100 });
    setGameQuestionIndex(0);
    setGameStageState('intro');
    const nextStageData = generatedGame.stages[nextIdx];
    setGameLog(prev => [...prev, `⚔️ Advancing to Stage ${nextIdx + 1}: ${nextStageData.stageName}`, `👾 Facing ${nextStageData.bossName}`]);
  };

  // Self-Test Keyword Evaluator
  const evaluateGuess = (guess: string, answer: string) => {
    const cleanGuess = guess.toLowerCase().trim();
    const cleanAnswer = answer.toLowerCase().trim();
    
    if (!cleanGuess) return 0;
    
    // Extract important words from answer (length > 3, not common stop words)
    const stopWords = new Set(['with', 'this', 'that', 'they', 'then', 'there', 'their', 'some', 'from', 'have', 'your', 'about', 'known', 'where', 'occurs', 'produce', 'energy', 'called', 'which', 'other', 'another', 'through', 'what', 'when', 'does', 'into', 'each', 'under', 'upon', 'been']);
    const answerWords = cleanAnswer.split(/[\s,.:;!?()""'']+/);
    
    const uniqueKeywords = Array.from(new Set(
      answerWords.filter(word => word.length > 3 && !stopWords.has(word))
    ));
    
    if (uniqueKeywords.length === 0) {
      // Fallback: simple text includes check
      return cleanAnswer.includes(cleanGuess) || cleanGuess.includes(cleanAnswer) ? 100 : 0;
    }
    
    let matchCount = 0;
    uniqueKeywords.forEach(word => {
      if (cleanGuess.includes(word)) {
        matchCount++;
      }
    });
    
    const matchedPercent = Math.round((matchCount / uniqueKeywords.length) * 100);
    return Math.min(100, Math.max(0, matchedPercent));
  };

  // Preset quick load
  const loadPreset = (index: number) => {
    handleLoadSample(SAMPLES[index]);
  };

  return (
    <div id="app-root" className="min-h-screen flex flex-col bg-[#FFFCF0] font-sans text-[#1A1A1A] overflow-x-hidden">
      
      {/* Visual Header */}
      <header id="header" className="h-20 flex items-center justify-between px-6 md:px-10 bg-white border-b-4 border-black shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#FF6B6B] rounded-xl border-2 border-black flex items-center justify-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tighter uppercase">Note Changer</h1>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-2 border-2 border-black px-3 py-1 bg-[#4ECDC4] rounded-full text-xs font-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <Flame className="w-4 h-4" />
            <span>STUDY XP: 1,420</span>
          </div>
          <div className="flex items-center gap-1 text-xs font-bold border-2 border-black px-3 py-1 rounded-full bg-white">
            <span className="w-2.5 h-2.5 rounded-full bg-green-500 inline-block animate-pulse"></span>
            <span>API READY</span>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 flex flex-col lg:flex-row overflow-y-auto">
        
        {/* Sidebar: Source Input */}
        <aside id="sidebar" className="w-full lg:w-[400px] border-b-4 lg:border-b-0 lg:border-r-4 border-black bg-white p-6 md:p-8 flex flex-col gap-6 shrink-0">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#FF6B6B]">STEP 1: PROVIDE NOTES</span>
            <h2 className="text-2xl font-black tracking-tight">STUDY SOURCE</h2>
          </div>

          {/* Quick presets list */}
          <div className="flex flex-col gap-2">
            <span className="text-xs font-bold text-gray-500">Pick a sample to try instantly:</span>
            <div className="grid grid-cols-2 gap-2">
              {SAMPLES.map((sample, idx) => (
                <button
                  key={idx}
                  onClick={() => loadPreset(idx)}
                  className="px-2 py-1.5 text-left text-[11px] font-black border-2 border-black bg-[#FFFCF0] hover:bg-[#FFDE59] rounded-lg shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all truncate"
                >
                  ⚡ {sample.title.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>

          {/* Upload panel (Neo-Brutalist design) */}
          <div 
            className={`relative border-4 border-dashed border-black rounded-2xl p-6 text-center transition-all ${
              dragActive ? 'bg-[#FFDE59]/20 scale-95' : 'bg-[#FFFCF0] hover:bg-gray-50'
            }`}
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
          >
            {inputImage ? (
              <div className="flex flex-col items-center gap-3">
                <div className="relative w-full h-32 bg-gray-100 rounded-xl border-2 border-black overflow-hidden shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                  <img src={inputImage} alt="Document upload preview" className="w-full h-full object-cover" />
                  <button 
                    onClick={() => { setInputImage(null); setImageName(null); }}
                    className="absolute top-2 right-2 p-1.5 bg-red-400 text-white border-2 border-black rounded-full font-black text-xs hover:bg-red-500 shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
                <div className="text-xs font-black truncate max-w-full">
                  📸 {imageName || "Custom_Upload.jpg"}
                </div>
              </div>
            ) : cameraActive ? (
              <div className="flex flex-col items-center gap-3">
                <div className="relative w-full h-44 bg-black border-2 border-black rounded-xl overflow-hidden shadow-inner">
                  <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                  <div className="absolute inset-0 border-2 border-dashed border-red-500/50 pointer-events-none animate-pulse"></div>
                </div>
                <div className="flex gap-2 w-full">
                  <button 
                    onClick={capturePhoto}
                    className="flex-1 py-2 bg-[#6BCB77] text-white border-2 border-black rounded-xl font-black text-xs shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-none"
                  >
                    Capture Snap
                  </button>
                  <button 
                    onClick={stopCamera}
                    className="px-3 py-2 bg-gray-200 border-2 border-black rounded-xl font-black text-xs shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 bg-[#4D96FF]/10 rounded-full flex items-center justify-center border-2 border-black text-[#4D96FF] mb-1">
                  <Upload className="w-6 h-6" />
                </div>
                <p className="text-xs font-bold leading-tight">
                  Drag & drop book page or snap photos of your notebook notes
                </p>
                <div className="flex gap-2 mt-2 w-full">
                  <label className="flex-1 py-2 bg-[#FFDE59] border-2 border-black rounded-xl font-black text-xs shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] cursor-pointer hover:-translate-y-0.5 transition-transform flex items-center justify-center gap-1">
                    <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                    Upload Image
                  </label>
                  <button 
                    onClick={startCamera}
                    className="flex-1 py-2 bg-[#4ECDC4] border-2 border-black rounded-xl font-black text-xs shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-0.5 transition-transform flex items-center justify-center gap-1"
                  >
                    <Camera className="w-4 h-4" />
                    Take Photo
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Raw Text Box */}
          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-center">
              <span className="text-xs font-black text-gray-500">Pinned Document Text:</span>
              {(inputText || inputImage) && (
                <button 
                  onClick={() => { setInputText(''); setInputImage(null); setImageName(null); }}
                  className="text-xs font-bold text-red-500 hover:underline flex items-center gap-0.5"
                >
                  <X className="w-3 h-3" /> Clear All
                </button>
              )}
            </div>
            <textarea
              className="w-full h-36 bg-[#FFFCF0] border-2 border-black rounded-2xl p-3 font-semibold text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-black shadow-inner"
              placeholder="Paste study text, copy story plots, or write book chapters..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
            />
          </div>

          {/* Character Designer Section */}
          <div className="border-4 border-black rounded-2xl bg-white overflow-hidden shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition-all">
            <button 
              type="button"
              onClick={() => {
                setShowCharacterEditor(!showCharacterEditor);
                setShowAdvancedOptions(false);
              }}
              className="w-full px-4 py-3 bg-[#FFFCF0] hover:bg-[#FFDE59] text-left font-black text-xs uppercase flex justify-between items-center transition-colors"
            >
              <span className="flex items-center gap-1.5">👤 Character Designer</span>
              <span className="font-mono text-[10px]">{showCharacterEditor ? '▲ Close' : '▼ Expand'}</span>
            </button>
            {showCharacterEditor && (
              <div className="p-4 flex flex-col gap-3 bg-[#FFFCF0] text-xs border-t-2 border-black">
                <p className="font-bold text-[11px] text-gray-500 leading-snug">Customize characters that will star in your generated educational story, comic, or RPG game:</p>
                
                <div className="flex flex-col gap-1">
                  <label className="font-extrabold text-gray-700">Hero Name:</label>
                  <input 
                    type="text" 
                    value={charName} 
                    onChange={(e) => setCharName(e.target.value)}
                    placeholder="e.g. Bolt, Marie Curie, Eco Ranger"
                    className="p-2 border-2 border-black rounded-lg bg-white font-bold focus:outline-none text-xs"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="font-extrabold text-gray-700">Physical Appearance:</label>
                  <input 
                    type="text" 
                    value={charAttributes} 
                    onChange={(e) => setCharAttributes(e.target.value)}
                    placeholder="e.g. glowing hair, carrying an electric stick"
                    className="p-2 border-2 border-black rounded-lg bg-white font-semibold focus:outline-none text-[11px]"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="font-extrabold text-gray-700">Clothing / Attire:</label>
                  <input 
                    type="text" 
                    value={charClothing} 
                    onChange={(e) => setCharClothing(e.target.value)}
                    placeholder="e.g. futuristic flight jacket, red boots"
                    className="p-2 border-2 border-black rounded-lg bg-white font-semibold focus:outline-none text-[11px]"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="font-extrabold text-gray-700">Personality Traits:</label>
                  <input 
                    type="text" 
                    value={charPersonality} 
                    onChange={(e) => setCharPersonality(e.target.value)}
                    placeholder="e.g. brave, witty, loves science jokes"
                    className="p-2 border-2 border-black rounded-lg bg-white font-semibold focus:outline-none text-[11px]"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Advanced Story Options Section */}
          <div className="border-4 border-black rounded-2xl bg-white overflow-hidden shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition-all">
            <button 
              type="button"
              onClick={() => {
                setShowAdvancedOptions(!showAdvancedOptions);
                setShowCharacterEditor(false);
              }}
              className="w-full px-4 py-3 bg-[#FFFCF0] hover:bg-[#4D96FF]/20 text-left font-black text-xs uppercase flex justify-between items-center transition-colors"
            >
              <span className="flex items-center gap-1.5">⚙️ Narrative Config</span>
              <span className="font-mono text-[10px]">{showAdvancedOptions ? '▲ Close' : '▼ Expand'}</span>
            </button>
            {showAdvancedOptions && (
              <div className="p-4 flex flex-col gap-3 bg-[#FFFCF0] text-xs border-t-2 border-black">
                <p className="font-bold text-[11px] text-gray-500 leading-snug">Adjust narrative parameters to mold the generated tone, genre, and timeline:</p>
                
                <div className="flex flex-col gap-1">
                  <label className="font-extrabold text-gray-700">AI Story Genre:</label>
                  <select 
                    value={storyGenre} 
                    onChange={(e) => setStoryGenre(e.target.value)}
                    className="p-2 border-2 border-black rounded-lg bg-white font-bold focus:outline-none"
                  >
                    <option value="Sci-Fi">🚀 Sci-Fi Space Opera</option>
                    <option value="Fantasy">✨ Fantasy Magic Quest</option>
                    <option value="Mystery">🔍 Detective Whodunit Mystery</option>
                    <option value="Adventure">🗺️ Wild Jungle Expedition</option>
                    <option value="Historical">📜 Historical Retrospective</option>
                    <option value="Comedy">🎭 Absurdist Comedy / Satire</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="font-extrabold text-gray-700">Narrative Structure:</label>
                  <select 
                    value={storyStructure} 
                    onChange={(e) => setStoryStructure(e.target.value)}
                    className="p-2 border-2 border-black rounded-lg bg-white font-bold focus:outline-none"
                  >
                    <option value="linear">➡️ Linear Timeline (Step-by-step)</option>
                    <option value="non-linear">🔁 Non-Linear (Flashbacks & Clues)</option>
                    <option value="choice-based">🔀 RPG / Branching Quest</option>
                    <option value="three-act">🎭 Classic Three-Act (Drama & Resolution)</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* Action Trigger Block */}
          <div className="mt-auto">
            <button
              onClick={() => handleTransform()}
              disabled={isTransforming || (!inputText && !inputImage)}
              className="w-full py-4 bg-[#FF6B6B] disabled:bg-gray-200 disabled:text-gray-400 border-4 border-black rounded-2xl font-black uppercase tracking-tight flex items-center justify-center gap-2 hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] cursor-pointer transition-all text-sm"
            >
              <Sparkles className="w-5 h-5 animate-pulse" />
              Transform Current Note ✦
            </button>

            {errorMsg && (
              <div className="mt-3 p-3 bg-red-100 border-2 border-red-500 rounded-xl text-xs font-semibold text-red-700">
                ⚠️ {errorMsg}
              </div>
            )}
          </div>
        </aside>

        {/* Right workspace: Options & Transformed view */}
        <section id="workspace-section" className="flex-1 p-6 md:p-8 flex flex-col gap-8 min-w-0">
          
          <div className="flex flex-col gap-2">
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#4D96FF]">STEP 2: CHOOSE LEARNING TOOL</span>
            <h3 className="text-3xl md:text-4xl font-black">MAGIC TRANSFORMATION</h3>
            <p className="text-sm md:text-base text-gray-600">Select how you want to experience and learn from your study material today.</p>
          </div>

          {/* Neo-Brutalist Selection Tabs */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 shrink-0">
            
            {/* Comic */}
            <div 
              onClick={() => selectFormat('comic')}
              className={`p-4 rounded-2xl border-4 border-black flex flex-col items-center justify-center text-center gap-2 hover:-translate-y-1 transition-all cursor-pointer ${
                currentFormat === 'comic' 
                  ? 'bg-[#FFD93D] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]' 
                  : 'bg-white hover:bg-gray-50 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
              }`}
            >
              <div className="text-2xl">🗯️</div>
              <h4 className="text-xs font-black uppercase tracking-tight">Comic Story</h4>
            </div>

            {/* Audiobook */}
            <div 
              onClick={() => selectFormat('audiobook')}
              className={`p-4 rounded-2xl border-4 border-black flex flex-col items-center justify-center text-center gap-2 hover:-translate-y-1 transition-all cursor-pointer ${
                currentFormat === 'audiobook' 
                  ? 'bg-[#6BCB77] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]' 
                  : 'bg-white hover:bg-gray-50 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
              }`}
            >
              <div className="text-2xl">🎧</div>
              <h4 className="text-xs font-black uppercase tracking-tight">Audiobook</h4>
            </div>

            {/* Test Paper */}
            <div 
              onClick={() => selectFormat('test')}
              className={`p-4 rounded-2xl border-4 border-black flex flex-col items-center justify-center text-center gap-2 hover:-translate-y-1 transition-all cursor-pointer ${
                currentFormat === 'test' 
                  ? 'bg-[#4D96FF] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]' 
                  : 'bg-white hover:bg-gray-50 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
              }`}
            >
              <div className="text-2xl">📝</div>
              <h4 className="text-xs font-black uppercase tracking-tight">Test Paper</h4>
            </div>

            {/* Flashcards */}
            <div 
              onClick={() => selectFormat('flashcards')}
              className={`p-4 rounded-2xl border-4 border-black flex flex-col items-center justify-center text-center gap-2 hover:-translate-y-1 transition-all cursor-pointer ${
                currentFormat === 'flashcards' 
                  ? 'bg-[#FF6B6B] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]' 
                  : 'bg-white hover:bg-gray-50 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
              }`}
            >
              <div className="text-2xl">🎴</div>
              <h4 className="text-xs font-black uppercase tracking-tight">Flashcards</h4>
            </div>

            {/* Game */}
            <div 
              onClick={() => selectFormat('game')}
              className={`p-4 rounded-2xl border-4 border-black flex flex-col items-center justify-center text-center gap-2 hover:-translate-y-1 transition-all cursor-pointer col-span-2 md:col-span-1 ${
                currentFormat === 'game' 
                  ? 'bg-[#A29BFE] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]' 
                  : 'bg-white hover:bg-gray-50 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
              }`}
            >
              <div className="text-2xl">👾</div>
              <h4 className="text-xs font-black uppercase tracking-tight">The Game</h4>
            </div>

          </div>

          {/* Interactive Workspace Panel */}
          <div id="learning-workspace" className="flex-1 flex flex-col min-h-[400px]">
            
            {/* 1. Loading Overlay */}
            {isTransforming ? (
              <div className="flex-1 flex flex-col items-center justify-center bg-white border-4 border-black rounded-[2.5rem] p-10 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] gap-6">
                <div className="w-20 h-20 bg-[#FFD93D] rounded-3xl border-4 border-black flex items-center justify-center animate-bounce shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                  <Sparkles className="w-10 h-10 animate-spin text-black" />
                </div>
                
                <div className="text-center flex flex-col gap-1 max-w-md">
                  <h4 className="text-2xl font-black uppercase">Weaving study magic...</h4>
                  <p className="text-sm font-bold text-gray-500 animate-pulse">{progressStage}</p>
                </div>

                <div className="w-full max-w-sm h-6 bg-gray-100 border-3 border-black rounded-full overflow-hidden shadow-inner p-0.5">
                  <div 
                    className="h-full bg-[#6BCB77] rounded-full border-r-2 border-black transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
                <span className="text-xs font-black uppercase">{progress}% Processing</span>
              </div>
            ) : (
              /* Actual Content Areas */
              <div className="flex-1 flex flex-col">
                
                {/* 2. No Data Welcome Screen */}
                {((currentFormat === 'comic' && !generatedComic) ||
                  (currentFormat === 'audiobook' && !generatedAudiobook) ||
                  (currentFormat === 'test' && !generatedTest) ||
                  (currentFormat === 'flashcards' && !generatedFlashcards) ||
                  (currentFormat === 'game' && !generatedGame)) ? (
                  <div className="flex-1 flex flex-col items-center justify-center bg-white border-4 border-black rounded-[2.5rem] p-8 md:p-12 text-center gap-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
                    <div className="w-16 h-16 bg-[#4ECDC4] rounded-2xl border-2 border-black flex items-center justify-center text-3xl shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                      📚
                    </div>
                    <div className="flex flex-col gap-2 max-w-md">
                      <h4 className="text-2xl font-black uppercase tracking-tight">Ready to Transform!</h4>
                      <p className="text-sm font-bold text-gray-500 leading-relaxed">
                        To build a custom study tool, load your book notes or photograph a chapter in the sidebar, and press the "Transform" button below!
                      </p>
                    </div>
                    <button 
                      onClick={() => handleTransform(currentFormat)}
                      className="px-8 py-3 bg-[#FFDE59] border-3 border-black rounded-2xl font-black uppercase tracking-wide text-xs shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
                    >
                      Generate {currentFormat.toUpperCase()} Now ✦
                    </button>
                  </div>
                ) : (
                  
                  /* Workspaces */
                  <div className="flex-1 flex flex-col gap-6">

                    {/* COMIC STORY WORKSPACE */}
                    {currentFormat === 'comic' && generatedComic && (
                      <div className="flex flex-col gap-6">
                        <div className="bg-white border-4 border-black rounded-3xl p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col gap-2">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <span className="px-3 py-1 bg-[#FFD93D] border-2 border-black rounded-full text-xs font-black shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)]">
                              🗯️ EDUCATIONAL GRAPHIC STORY
                            </span>
                            <span className="text-xs font-bold text-gray-400">Note Changer Creative Studio</span>
                          </div>
                          <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight">{generatedComic.storyTitle}</h2>
                          <p className="text-sm font-semibold text-gray-600 leading-relaxed">{generatedComic.overview}</p>
                        </div>

                        {/* Comic Grid Panels */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                          {generatedComic.panels.map((panel: any, idx: number) => {
                            // Map fun study-appropriate emojis based on text triggers
                            let panelEmoji = "🔬";
                            const txt = (panel.sceneDescription + " " + panel.narratorText).toLowerCase();
                            if (txt.includes("king") || txt.includes("french") || txt.includes("revolution")) panelEmoji = "👑";
                            else if (txt.includes("bolt") || txt.includes("spark") || txt.includes("energy")) panelEmoji = "⚡";
                            else if (txt.includes("mitochondria") || txt.includes("cell") || txt.includes("nucleus")) panelEmoji = "🦠";
                            else if (txt.includes("ecology") || txt.includes("ecosystem") || txt.includes("food")) panelEmoji = "🌲";
                            else if (txt.includes("book") || txt.includes("read") || txt.includes("lessons")) panelEmoji = "📚";

                            return (
                              <div 
                                key={idx} 
                                className="flex flex-col border-4 border-black rounded-[2rem] overflow-hidden shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] bg-white hover:-translate-y-1 transition-all"
                              >
                                {/* Header badge */}
                                <div className="px-4 py-2 bg-black text-white text-xs font-black tracking-widest flex justify-between">
                                  <span>PANEL {panel.panelNumber}</span>
                                  <span className="text-[#FFDE59]">{panel.visualMood || 'Active'}</span>
                                </div>

                                {/* Main Comic Cell Rendering */}
                                <div 
                                  className="h-44 border-b-4 border-black relative flex items-center justify-center p-4 overflow-hidden"
                                  style={{ backgroundColor: panel.accentColor || '#FFFCF0' }}
                                >
                                  {/* Background abstract graphic elements */}
                                  <div className="absolute top-2 left-2 text-6xl opacity-20 font-black italic select-none">POW!</div>
                                  <div className="absolute bottom-2 right-2 text-6xl opacity-20 font-black italic select-none">ZAP!</div>

                                  {/* Central graphic character */}
                                  <div className="w-16 h-16 bg-white border-2 border-black rounded-2xl flex items-center justify-center text-4xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] z-10">
                                    {panelEmoji}
                                  </div>

                                  {/* Speech Bubble */}
                                  <div className="absolute top-4 right-4 left-4 max-h-[70px] bg-white border-2 border-black rounded-xl p-2 text-[10px] font-bold leading-tight shadow-md overflow-y-auto z-10">
                                    <div className="font-extrabold text-[#FF6B6B] uppercase mb-0.5">Dialogue:</div>
                                    "{panel.dialogue}"
                                    <div className="absolute -bottom-1.5 left-1/2 w-3 h-3 bg-white border-b-2 border-r-2 border-black rotate-45 transform -translate-x-1/2"></div>
                                  </div>
                                </div>

                                {/* Comic narration footer */}
                                <div className="p-4 flex-1 flex flex-col gap-2 bg-[#FFFCF0]">
                                  <div className="text-[10px] uppercase font-extrabold tracking-wider text-gray-400">Scene description:</div>
                                  <p className="text-xs font-bold leading-tight text-gray-500 italic mb-2">"{panel.sceneDescription}"</p>
                                  <div className="h-0.5 bg-gray-200"></div>
                                  <p className="text-xs font-black leading-snug">{panel.narratorText}</p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}


                    {/* AUDIOBOOK WORKSPACE */}
                    {currentFormat === 'audiobook' && generatedAudiobook && (
                      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                        
                        {/* Audio Controller Player Column */}
                        <div className="xl:col-span-2 flex flex-col gap-6">
                          
                          {/* Cassette deck card */}
                          <div className="bg-white border-4 border-black rounded-[2.5rem] p-6 md:p-8 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] flex flex-col gap-6">
                            
                            <div className="flex justify-between items-center flex-wrap gap-2">
                              <span className="px-3 py-1 bg-[#6BCB77] border-2 border-black rounded-full text-xs font-black shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)]">
                                🎧 THEATRICAL AUDIOBOOK
                              </span>
                              <div className="text-xs font-extrabold text-gray-500">
                                Voice: <span className="text-[#6BCB77]">{generatedAudiobook.narratorName}</span>
                              </div>
                            </div>

                            {/* Retro Cassette Widget */}
                            <div className="h-44 bg-[#1A1A1A] border-4 border-black rounded-2xl p-4 flex flex-col justify-between shadow-inner relative overflow-hidden">
                              {/* Tape windows details */}
                              <div className="flex justify-between text-[9px] font-mono text-gray-500 uppercase tracking-widest">
                                <span>A-SIDE // DIGITAL NARRATOR</span>
                                <span>Note Changer Recs</span>
                              </div>

                              <div className="flex items-center justify-center gap-12 my-2">
                                {/* Left Reel */}
                                <div className={`w-16 h-16 rounded-full border-4 border-dashed border-gray-600 bg-black flex items-center justify-center ${speechActive && !speechPaused ? 'animate-spin' : ''}`}>
                                  <div className="w-6 h-6 rounded-full bg-[#FFDE59] border-2 border-black"></div>
                                </div>
                                <div className="w-16 h-4 bg-[#FFD93D] border-2 border-black rounded flex items-center justify-center text-[10px] font-black tracking-tighter">
                                  TAPE ACTIVE
                                </div>
                                {/* Right Reel */}
                                <div className={`w-16 h-16 rounded-full border-4 border-dashed border-gray-600 bg-black flex items-center justify-center ${speechActive && !speechPaused ? 'animate-spin' : ''}`}>
                                  <div className="w-6 h-6 rounded-full bg-[#FFDE59] border-2 border-black"></div>
                                </div>
                              </div>

                              <div className="flex justify-between items-center text-[10px] font-mono text-gray-400">
                                <span>Est. Duration: {generatedAudiobook.durationMinutes || '3'} mins</span>
                                <span>Chapter {audiobookChapterIndex + 1} of {generatedAudiobook.chapters.length}</span>
                              </div>
                            </div>

                            {/* Player Control Bar */}
                            <div className="flex items-center justify-center gap-4 flex-wrap">
                              <button 
                                onClick={playSpeech}
                                className={`px-6 py-3 border-3 border-black rounded-2xl font-black uppercase text-xs flex items-center gap-1.5 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-none transition-all ${
                                  speechActive && !speechPaused ? 'bg-[#FFD93D]' : 'bg-[#6BCB77] text-white'
                                }`}
                              >
                                {speechActive && !speechPaused ? (
                                  <>
                                    <RefreshCw className="w-4 h-4 animate-spin" />
                                    Reading...
                                  </>
                                ) : (
                                  <>
                                    <Play className="w-4 h-4" />
                                    Play Narration
                                  </>
                                )}
                              </button>

                              <button 
                                onClick={pauseSpeech}
                                disabled={!speechActive || speechPaused}
                                className="px-5 py-3 bg-white border-3 border-black rounded-2xl font-black uppercase text-xs flex items-center gap-1.5 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] disabled:opacity-40 active:translate-y-0.5 active:shadow-none"
                              >
                                <Pause className="w-4 h-4" />
                                Pause
                              </button>

                              <button 
                                onClick={stopSpeech}
                                disabled={!speechActive && !speechPaused}
                                className="px-5 py-3 bg-red-400 text-white border-3 border-black rounded-2xl font-black uppercase text-xs flex items-center gap-1.5 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] disabled:opacity-40 active:translate-y-0.5 active:shadow-none"
                              >
                                <Square className="w-4 h-4" />
                                Stop
                              </button>
                            </div>

                            {/* Pitch and Speed sliders */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t-2 border-black pt-4">
                              <div className="flex flex-col gap-1">
                                <label className="text-xs font-black flex justify-between">
                                  <span>Reading Speed:</span>
                                  <span className="text-[#6BCB77]">{speechRate}x</span>
                                </label>
                                <input 
                                  type="range" min="0.5" max="2" step="0.1" 
                                  value={speechRate} 
                                  onChange={(e) => setSpeechRate(parseFloat(e.target.value))}
                                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#6BCB77]"
                                />
                              </div>

                              <div className="flex flex-col gap-1">
                                <label className="text-xs font-black flex justify-between">
                                  <span>Vocal Pitch:</span>
                                  <span className="text-[#6BCB77]">{speechPitch}</span>
                                </label>
                                <input 
                                  type="range" min="0.5" max="1.5" step="0.1" 
                                  value={speechPitch} 
                                  onChange={(e) => setSpeechPitch(parseFloat(e.target.value))}
                                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#6BCB77]"
                                />
                              </div>
                            </div>

                            {/* Voice selector */}
                            {voices.length > 0 && (
                              <div className="flex flex-col gap-1">
                                <label className="text-xs font-black">Choose Narrator Voice Style:</label>
                                <select 
                                  value={selectedVoiceName}
                                  onChange={(e) => setSelectedVoiceName(e.target.value)}
                                  className="w-full p-2.5 bg-[#FFFCF0] border-2 border-black rounded-xl text-xs font-semibold"
                                >
                                  {voices.map((voice, index) => (
                                    <option key={index} value={voice.name}>
                                      🔊 {voice.name} ({voice.lang})
                                    </option>
                                  ))}
                                </select>
                              </div>
                            )}

                          </div>

                          {/* Story Narrative Box with Karaoke sentence highlighting! */}
                          <div className="bg-white border-4 border-black rounded-[2.5rem] p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col gap-4">
                            <div className="flex justify-between items-center">
                              <h3 className="text-lg font-black uppercase text-gray-500">Narrator Script</h3>
                              <div className="flex gap-1">
                                {generatedAudiobook.chapters.map((ch: any, idx: number) => (
                                  <button
                                    key={idx}
                                    onClick={() => { setAudiobookChapterIndex(idx); stopSpeech(); }}
                                    className={`px-3 py-1 border-2 border-black rounded-lg text-xs font-black ${
                                      audiobookChapterIndex === idx ? 'bg-[#6BCB77] text-white shadow-md' : 'bg-[#FFFCF0]'
                                    }`}
                                  >
                                    Ch {idx + 1}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div className="border-t-2 border-black pt-4">
                              <h4 className="text-xl font-black mb-3 text-[#6BCB77] uppercase">
                                {generatedAudiobook.chapters[audiobookChapterIndex].chapterTitle}
                              </h4>
                              
                              <p className="text-sm font-semibold leading-relaxed text-gray-700 bg-[#FFFCF0] p-4 rounded-2xl border-2 border-black shadow-inner">
                                {getChapterSentences().map((sentence, idx) => (
                                  <span 
                                    key={idx}
                                    className={`transition-all duration-300 rounded px-1 inline-block ${
                                      speechActive && speechSentenceIndex === idx 
                                        ? 'bg-[#FFDE59] text-black font-black border-b-2 border-black py-0.5' 
                                        : ''
                                    }`}
                                  >
                                    {sentence}{' '}
                                  </span>
                                ))}
                              </p>
                            </div>
                          </div>

                        </div>

                        {/* Sidebar Column: Key Lessons */}
                        <div className="flex flex-col gap-6">
                          <div className="bg-[#6BCB77]/10 border-4 border-black rounded-[2.5rem] p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col gap-4">
                            <h3 className="text-xl font-black uppercase text-center flex items-center gap-2 justify-center border-b-2 border-black pb-2">
                              💡 Lesson Highlights
                            </h3>
                            <div className="flex flex-col gap-4">
                              {generatedAudiobook.chapters[audiobookChapterIndex].keyLessons.map((lesson: string, idx: number) => (
                                <div key={idx} className="bg-white border-2 border-black rounded-2xl p-4 shadow-[2.5px_2.5px_0px_0px_rgba(0,0,0,1)] flex gap-2">
                                  <span className="text-lg">✅</span>
                                  <p className="text-xs font-black leading-snug">{lesson}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                      </div>
                    )}


                    {/* TEST PAPER WORKSPACE */}
                    {currentFormat === 'test' && generatedTest && (
                      <div className="flex flex-col gap-6">
                        
                        {/* Clip board paper wrapping */}
                        <div className="bg-white border-4 border-black rounded-[2.5rem] p-6 md:p-8 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] flex flex-col gap-6">
                          
                          <div className="flex flex-wrap items-center justify-between gap-3 border-b-4 border-black pb-4">
                            <div className="flex flex-col gap-1">
                              <span className="px-3 py-1 bg-[#4D96FF]/20 border-2 border-black rounded-full text-[10px] font-black w-fit">
                                📝 ACTIVE EXAM SHEET
                              </span>
                              <h2 className="text-2xl font-black uppercase tracking-tight">{generatedTest.testTitle}</h2>
                            </div>
                            <div className="text-right flex flex-col items-end gap-1">
                              <span className="text-xs font-black">Time limit: {generatedTest.timeLimitMinutes || '15'} mins</span>
                              <span className="text-xs font-bold text-gray-400">Total questions: 5</span>
                            </div>
                          </div>

                          {/* Render questions list */}
                          <div className="flex flex-col gap-6 pt-4">
                            {generatedTest.questions.map((q: any, qIdx: number) => (
                              <div key={q.id} className="border-2 border-black bg-[#FFFCF0] p-6 rounded-2xl shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] flex flex-col gap-4">
                                
                                <div className="flex items-center justify-between flex-wrap gap-2">
                                  <span className="text-sm font-black text-[#4D96FF] uppercase">
                                    Question {qIdx + 1} • <span className="text-gray-400 text-xs lowercase">({q.type})</span>
                                  </span>
                                  {quizGraded && (
                                    q.type === 'short-answer' ? (
                                      <span className={`px-3 py-0.5 border-2 border-black rounded-full text-[10px] font-black ${
                                        shortFeedback[q.id]?.isCorrect ? 'bg-[#6BCB77] text-white' : 'bg-red-200 text-red-800'
                                      }`}>
                                        {shortFeedback[q.id]?.isCorrect ? '✓ Semantically Correct' : '✗ Needs Revision'}
                                      </span>
                                    ) : (
                                      <span className={`px-3 py-0.5 border-2 border-black rounded-full text-[10px] font-black ${
                                        quizAnswers[q.id] === q.correctAnswer ? 'bg-[#6BCB77] text-white' : 'bg-red-200 text-red-800'
                                      }`}>
                                        {quizAnswers[q.id] === q.correctAnswer ? '✓ Correct' : '✗ Incorrect'}
                                      </span>
                                    )
                                  )}
                                </div>

                                <p className="text-sm md:text-base font-bold leading-relaxed">{q.questionText}</p>

                                {/* 1. Multiple choice renderer */}
                                {q.type === 'multiple-choice' && (
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {q.options.map((option: string, oIdx: number) => {
                                      const isSelected = quizAnswers[q.id] === option;
                                      const isCorrect = option === q.correctAnswer;
                                      let btnStyle = 'bg-white hover:bg-gray-100';
                                      
                                      if (isSelected) {
                                        btnStyle = 'bg-[#4D96FF] text-white border-black';
                                      }
                                      if (quizGraded) {
                                        if (isCorrect) btnStyle = 'bg-[#6BCB77] text-white border-green-700 font-black';
                                        else if (isSelected && !isCorrect) btnStyle = 'bg-red-400 text-white border-red-700';
                                      }

                                      return (
                                        <button
                                          key={oIdx}
                                          onClick={() => !quizGraded && setQuizAnswers(prev => ({ ...prev, [q.id]: option }))}
                                          disabled={quizGraded}
                                          className={`p-3 border-2 border-black rounded-xl text-xs font-bold text-left transition-all flex items-center gap-2 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] ${btnStyle}`}
                                        >
                                          <span className="w-5 h-5 bg-black/10 border border-black rounded-full flex items-center justify-center text-[10px]">
                                            {String.fromCharCode(65 + oIdx)}
                                          </span>
                                          {option}
                                        </button>
                                      );
                                    })}
                                  </div>
                                )}

                                {/* 2. True-False renderer */}
                                {q.type === 'true-false' && (
                                  <div className="flex gap-4">
                                    {['True', 'False'].map((option) => {
                                      const isSelected = quizAnswers[q.id] === option;
                                      const isCorrect = option === q.correctAnswer;
                                      let btnStyle = 'bg-white hover:bg-gray-100';

                                      if (isSelected) btnStyle = 'bg-[#4D96FF] text-white';
                                      if (quizGraded) {
                                        if (isCorrect) btnStyle = 'bg-[#6BCB77] text-white';
                                        else if (isSelected && !isCorrect) btnStyle = 'bg-red-400 text-white';
                                      }

                                      return (
                                        <button
                                          key={option}
                                          onClick={() => !quizGraded && setQuizAnswers(prev => ({ ...prev, [q.id]: option }))}
                                          disabled={quizGraded}
                                          className={`px-6 py-2.5 border-2 border-black rounded-xl text-xs font-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all ${btnStyle}`}
                                        >
                                          {option}
                                        </button>
                                      );
                                    })}
                                  </div>
                                )}

                                {/* 3. Fill-in-the-blank renderer */}
                                {q.type === 'fill-blank' && (
                                  <div className="flex flex-col gap-2 max-w-sm">
                                    <input
                                      type="text"
                                      disabled={quizGraded}
                                      value={quizAnswers[q.id] || ''}
                                      onChange={(e) => setQuizAnswers(prev => ({ ...prev, [q.id]: e.target.value }))}
                                      placeholder="Type correct word or value..."
                                      className="p-2.5 bg-white border-2 border-black rounded-xl text-xs font-bold focus:outline-none"
                                    />
                                  </div>
                                )}

                                {/* 4. Short Answer renderer */}
                                {q.type === 'short-answer' && (
                                  <div className="flex flex-col gap-2">
                                    <textarea
                                      disabled={quizGraded}
                                      value={shortAnswers[q.id] || ''}
                                      onChange={(e) => setShortAnswers(prev => ({ ...prev, [q.id]: e.target.value }))}
                                      placeholder="Explain in 1-2 complete sentences..."
                                      className="w-full h-24 bg-white border-2 border-black rounded-xl p-3 text-xs font-semibold focus:outline-none"
                                    />
                                    {quizGraded && shortFeedback[q.id] && (
                                      <p className="text-xs font-bold text-[#4D96FF]">{shortFeedback[q.id].message}</p>
                                    )}
                                  </div>
                                )}

                                {/* Question Feedback Explanations */}
                                {quizGraded && (
                                  <div className="p-3 bg-white border-2 border-black rounded-xl text-xs font-semibold leading-relaxed shadow-sm">
                                    <div className="font-extrabold text-[#6BCB77] uppercase mb-1">Answer explanation:</div>
                                    <p className="text-gray-600">
                                      <strong className="text-black">Correct Answer:</strong> {q.correctAnswer}
                                    </p>
                                    <p className="text-gray-500 mt-1">{q.explanation}</p>
                                  </div>
                                )}

                              </div>
                            ))}
                          </div>

                          {/* Submit Actions */}
                          <div className="border-t-4 border-black pt-6 flex justify-between items-center flex-wrap gap-4">
                            {!quizGraded ? (
                              <button
                                onClick={handleGrading}
                                className="px-8 py-3 bg-[#4D96FF] text-white border-3 border-black rounded-2xl font-black uppercase tracking-wide text-xs shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
                              >
                                Submit Exam Sheet ✓
                              </button>
                            ) : (
                              <div className="flex items-center gap-4 flex-wrap w-full justify-between">
                                <div className="p-4 bg-[#6BCB77]/20 border-3 border-black rounded-2xl flex items-center gap-3">
                                  <div className="w-10 h-10 bg-[#6BCB77] rounded-full flex items-center justify-center border-2 border-black text-white">
                                    <Award className="w-5 h-5" />
                                  </div>
                                  <div>
                                    <div className="text-xs font-black uppercase">Grading Summary:</div>
                                    <div className="text-lg font-black">
                                      Score:{' '}
                                      {
                                        generatedTest.questions.filter((q: any) => {
                                          if (q.type === 'short-answer') return shortFeedback[q.id]?.isCorrect;
                                          return quizAnswers[q.id] === q.correctAnswer;
                                        }).length
                                      }{' '}
                                      / 5 Correct
                                    </div>
                                  </div>
                                </div>

                                <button
                                  onClick={() => {
                                    setQuizAnswers({});
                                    setShortAnswers({});
                                    setShortFeedback({});
                                    setQuizGraded(false);
                                  }}
                                  className="px-6 py-2.5 bg-white border-2 border-black rounded-xl font-black text-xs shadow-[2.5px_2.5px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-0.5 transition-transform"
                                >
                                  Retake Exam ↻
                                </button>
                              </div>
                            )}
                          </div>

                        </div>
                      </div>
                    )}


                    {/* FLASHCARDS WORKSPACE */}
                    {currentFormat === 'flashcards' && generatedFlashcards && (
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        
                        {/* Interactive Flashcard Board */}
                        <div className="md:col-span-2 flex flex-col items-center gap-6">
                          
                          {/* Mode Switcher Tabs */}
                          <div className="w-full bg-white border-4 border-black rounded-2xl p-2 flex gap-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                            <button
                              type="button"
                              onClick={() => {
                                setFlashcardMode('study');
                                setFlashcardFlipped(false);
                                setTestSubmitted(false);
                                setTestAnswerGuess('');
                                setTestScore(null);
                                setShowHint(false);
                              }}
                              className={`flex-1 py-3 rounded-xl text-xs font-black uppercase transition-all border-2 cursor-pointer ${
                                flashcardMode === 'study' 
                                  ? 'bg-[#FF6B6B] text-white border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' 
                                  : 'bg-transparent border-transparent text-gray-500 hover:bg-gray-100'
                              }`}
                            >
                              💡 Study & Flip Mode
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setFlashcardMode('test');
                                setFlashcardFlipped(false);
                                setTestSubmitted(false);
                                setTestAnswerGuess('');
                                setTestScore(null);
                                setShowHint(false);
                              }}
                              className={`flex-1 py-3 rounded-xl text-xs font-black uppercase transition-all border-2 cursor-pointer ${
                                flashcardMode === 'test' 
                                  ? 'bg-[#4D96FF] text-white border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' 
                                  : 'bg-transparent border-transparent text-gray-500 hover:bg-gray-100'
                              }`}
                            >
                              ✍️ Active Self-Test Mode
                            </button>
                          </div>

                          {/* Deck Progress Indicator bar */}
                          <div className="w-full bg-gray-200 border-2 border-black h-4 rounded-full overflow-hidden shadow-inner">
                            <div 
                              className="bg-[#6BCB77] h-full border-r-2 border-black transition-all duration-300" 
                              style={{ width: `${((flashcardIndex) / generatedFlashcards.cards.length) * 100}%` }}
                            ></div>
                          </div>

                          {/* STUDY & FLIP MODE */}
                          {flashcardMode === 'study' && (
                            <div className="w-full flex flex-col items-center gap-6">
                              {/* Perspective wrapper for 3D flip card */}
                              <div 
                                className="w-full h-80 cursor-pointer group"
                                style={{ perspective: '1000px' }}
                                onClick={() => setFlashcardFlipped(!flashcardFlipped)}
                              >
                                <div 
                                  className="relative w-full h-full duration-500 transition-all transform"
                                  style={{ 
                                    transformStyle: 'preserve-3d',
                                    transform: flashcardFlipped ? 'rotateY(180deg)' : 'none'
                                  }}
                                >
                                  {/* CARD FRONT SIDE */}
                                  <div 
                                    className="absolute inset-0 bg-white border-4 border-black rounded-[2.5rem] p-8 flex flex-col justify-between shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] backface-hidden"
                                    style={{ backfaceVisibility: 'hidden' }}
                                  >
                                    <div className="flex justify-between items-center w-full">
                                      <span className="px-3 py-1 bg-[#FF6B6B]/20 border-2 border-black rounded-full text-[10px] font-black text-[#FF6B6B]">
                                        📂 {generatedFlashcards.cards[flashcardIndex]?.category || 'Study Term'}
                                      </span>
                                      <span className="text-xs font-black text-gray-400">Card {flashcardIndex + 1} of {generatedFlashcards.cards.length}</span>
                                    </div>

                                    <div className="text-center my-auto flex flex-col gap-2">
                                      <h3 className="text-2xl md:text-3xl font-black uppercase tracking-tight leading-tight">
                                        {generatedFlashcards.cards[flashcardIndex]?.front}
                                      </h3>
                                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-2 animate-pulse">Click to flip card 🎴</p>
                                    </div>

                                    <div className="w-full flex justify-between items-center text-xs font-extrabold text-gray-500 border-t-2 border-dashed border-black/10 pt-4">
                                      <span>Hint: Available Below</span>
                                      <span className="text-red-400">Flip for Solution ⤾</span>
                                    </div>
                                  </div>

                                  {/* CARD BACK SIDE */}
                                  <div 
                                    className="absolute inset-0 bg-[#FF6B6B] text-white border-4 border-black rounded-[2.5rem] p-8 flex flex-col justify-between shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]"
                                    style={{ 
                                      backfaceVisibility: 'hidden',
                                      transform: 'rotateY(180deg)'
                                    }}
                                  >
                                    <div className="flex justify-between items-center w-full">
                                      <span className="px-3 py-1 bg-white border-2 border-black rounded-full text-[10px] font-black text-[#FF6B6B]">
                                        ✓ SOLUTION REVEALED
                                      </span>
                                      <span className="text-xs font-black text-white/75">Back Side</span>
                                    </div>

                                    <div className="my-auto flex flex-col gap-3">
                                      <p className="text-sm md:text-base font-black leading-relaxed">
                                        {generatedFlashcards.cards[flashcardIndex]?.back}
                                      </p>
                                      {generatedFlashcards.cards[flashcardIndex]?.hint && (
                                        <div className="p-3 bg-white text-black border-2 border-black rounded-xl text-xs font-semibold">
                                          💡 <strong className="font-black text-[#FF6B6B]">Mnemonic Aid:</strong> {generatedFlashcards.cards[flashcardIndex].hint}
                                        </div>
                                      )}
                                    </div>

                                    <div className="w-full flex justify-between items-center text-xs font-extrabold text-white/80 border-t-2 border-dashed border-white/20 pt-4">
                                      <span>Got it correct?</span>
                                      <span className="underline">Click to flip back</span>
                                    </div>
                                  </div>

                                </div>
                              </div>

                              {/* Study Mode Help Actions */}
                              {generatedFlashcards.cards[flashcardIndex]?.hint && (
                                <div className="w-full bg-amber-50 border-3 border-black rounded-2xl p-4 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] text-xs">
                                  <span className="font-black text-amber-600 block mb-1">💡 Memory Cue Tip:</span>
                                  <p className="font-semibold text-gray-700">{generatedFlashcards.cards[flashcardIndex].hint}</p>
                                </div>
                              )}

                              {/* Flip controls & knowledge trackers */}
                              <div className="flex gap-4 items-center justify-center flex-wrap w-full">
                                <button 
                                  type="button"
                                  onClick={() => {
                                    setFlashcardKnowledge(prev => ({ ...prev, [flashcardIndex]: 'know' }));
                                    if (flashcardIndex + 1 < generatedFlashcards.cards.length) {
                                      setFlashcardIndex(prev => prev + 1);
                                      setFlashcardFlipped(false);
                                    }
                                  }}
                                  className="px-6 py-3 bg-[#6BCB77] text-white border-3 border-black rounded-2xl font-black uppercase text-xs shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-none transition-all flex items-center gap-1.5 cursor-pointer"
                                >
                                  <Check className="w-4 h-4" /> I Mastered This!
                                </button>

                                <button 
                                  type="button"
                                  onClick={() => {
                                    setFlashcardKnowledge(prev => ({ ...prev, [flashcardIndex]: 'review' }));
                                    if (flashcardIndex + 1 < generatedFlashcards.cards.length) {
                                      setFlashcardIndex(prev => prev + 1);
                                      setFlashcardFlipped(false);
                                    }
                                  }}
                                  className="px-6 py-3 bg-red-400 text-white border-3 border-black rounded-2xl font-black uppercase text-xs shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-none transition-all flex items-center gap-1.5 cursor-pointer"
                                >
                                  <X className="w-4 h-4" /> Need More Study
                                </button>
                              </div>
                            </div>
                          )}

                          {/* ACTIVE SELF-TEST MODE */}
                          {flashcardMode === 'test' && (
                            <div className="w-full flex flex-col gap-6">
                              {!testSubmitted ? (
                                <div className="w-full bg-white border-4 border-black rounded-[2.5rem] p-6 md:p-8 flex flex-col gap-5 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
                                  <div className="flex justify-between items-center border-b-2 border-black pb-3">
                                    <span className="px-3 py-1 bg-[#4D96FF]/10 border-2 border-black rounded-full text-[10px] font-black text-[#4D96FF]">
                                      📝 Active Exam Board
                                    </span>
                                    <span className="text-xs font-black text-gray-500">Concept {flashcardIndex + 1} of {generatedFlashcards.cards.length}</span>
                                  </div>

                                  <div className="py-4 text-center">
                                    <span className="text-xs font-extrabold text-gray-400 uppercase tracking-wider block mb-1">PROMPT / CONCEPT:</span>
                                    <h3 className="text-2xl md:text-3xl font-black text-[#1A1A1A] leading-tight">
                                      {generatedFlashcards.cards[flashcardIndex]?.front}
                                    </h3>
                                  </div>

                                  <div className="flex flex-col gap-2">
                                    <div className="flex justify-between items-center">
                                      <label className="text-xs font-black text-gray-700">Write Your Definition or Answer:</label>
                                      {generatedFlashcards.cards[flashcardIndex]?.hint && (
                                        <button 
                                          type="button"
                                          onClick={() => setShowHint(!showHint)}
                                          className="text-[10px] font-black uppercase text-amber-600 hover:underline"
                                        >
                                          {showHint ? 'Hide Mnemonic ✖' : 'Show Mnemonic Cue 💡'}
                                        </button>
                                      )}
                                    </div>
                                    
                                    {showHint && generatedFlashcards.cards[flashcardIndex]?.hint && (
                                      <div className="p-3 bg-amber-50 border-2 border-dashed border-amber-400 rounded-xl text-xs font-bold text-amber-800">
                                        💡 {generatedFlashcards.cards[flashcardIndex].hint}
                                      </div>
                                    )}

                                    <textarea
                                      value={testAnswerGuess}
                                      onChange={(e) => setTestAnswerGuess(e.target.value)}
                                      placeholder="Explain this concept in your own words. We will evaluate key conceptual terms!"
                                      className="w-full h-28 p-4 bg-[#FFFCF0] border-3 border-black rounded-2xl text-xs font-bold focus:outline-none leading-relaxed"
                                    />
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (!testAnswerGuess.trim()) return;
                                      const score = evaluateGuess(testAnswerGuess, generatedFlashcards.cards[flashcardIndex].back);
                                      setTestScore(score);
                                      setTestSubmitted(true);
                                    }}
                                    disabled={!testAnswerGuess.trim()}
                                    className="w-full py-3.5 bg-[#4D96FF] disabled:bg-gray-200 disabled:text-gray-400 text-white border-3 border-black rounded-2xl font-black uppercase text-xs shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
                                  >
                                    Submit Answer & Auto-Grade ✓
                                  </button>
                                </div>
                              ) : (
                                <div className="w-full bg-white border-4 border-black rounded-[2.5rem] p-6 md:p-8 flex flex-col gap-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
                                  <div className="flex justify-between items-center border-b-2 border-black pb-3">
                                    <span className="px-3 py-1 bg-[#6BCB77]/20 border-2 border-black rounded-full text-[10px] font-black text-[#6BCB77]">
                                      🎯 Concept Grading Results
                                    </span>
                                    <span className="text-xs font-black text-gray-500">Graded</span>
                                  </div>

                                  {/* Dynamic Score Indicator */}
                                  <div className="flex items-center gap-4 bg-gray-50 border-3 border-black p-4 rounded-2xl">
                                    <div className={`w-16 h-16 rounded-full border-3 border-black flex items-center justify-center font-black text-lg text-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] ${
                                      testScore! >= 80 ? 'bg-[#6BCB77]' : testScore! >= 50 ? 'bg-[#FFDE59] text-black' : 'bg-red-400'
                                    }`}>
                                      {testScore}%
                                    </div>
                                    <div>
                                      <h4 className="font-black text-sm uppercase">
                                        {testScore! >= 80 ? 'Excellent Match! 🏆' : testScore! >= 50 ? 'Good Coverage! 👍' : 'Review Suggested! 📚'}
                                      </h4>
                                      <p className="text-xs font-medium text-gray-500">
                                        Your response captured {testScore}% of the essential key vocabularies and concepts.
                                      </p>
                                    </div>
                                  </div>

                                  {/* Side-by-side Response Comparison */}
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                                    <div className="p-4 bg-gray-50 border-2 border-black rounded-2xl flex flex-col gap-2">
                                      <span className="font-extrabold text-gray-400 uppercase tracking-wider text-[10px]">Your Answer:</span>
                                      <p className="font-bold text-gray-700 italic">"{testAnswerGuess}"</p>
                                    </div>
                                    <div className="p-4 bg-[#FF6B6B]/10 border-2 border-black rounded-2xl flex flex-col gap-2">
                                      <span className="font-extrabold text-[#FF6B6B] uppercase tracking-wider text-[10px]">Correct Definition:</span>
                                      <p className="font-black text-gray-800">"{generatedFlashcards.cards[flashcardIndex]?.back}"</p>
                                    </div>
                                  </div>

                                  {/* Memory tip in solution */}
                                  {generatedFlashcards.cards[flashcardIndex]?.hint && (
                                    <div className="p-3 bg-amber-50 border-2 border-black rounded-xl text-xs font-semibold">
                                      💡 <strong className="font-black text-amber-600">Memory Aid Tip:</strong> {generatedFlashcards.cards[flashcardIndex].hint}
                                    </div>
                                  )}

                                  {/* User Verification Choice */}
                                  <div className="border-t-2 border-dashed border-black pt-4">
                                    <p className="text-xs font-black text-gray-700 mb-3 text-center">Self-verify this concept score. How do you rate your response?</p>
                                    <div className="flex gap-3 justify-center flex-wrap">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setFlashcardKnowledge(prev => ({ ...prev, [flashcardIndex]: 'know' }));
                                          setTestSubmitted(false);
                                          setTestAnswerGuess('');
                                          setTestScore(null);
                                          setShowHint(false);
                                          if (flashcardIndex + 1 < generatedFlashcards.cards.length) {
                                            setFlashcardIndex(prev => prev + 1);
                                          }
                                        }}
                                        className="px-5 py-2.5 bg-[#6BCB77] text-white border-2 border-black rounded-xl font-black text-xs shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
                                      >
                                        ✓ Mark Mastered
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setFlashcardKnowledge(prev => ({ ...prev, [flashcardIndex]: 'review' }));
                                          setTestSubmitted(false);
                                          setTestAnswerGuess('');
                                          setTestScore(null);
                                          setShowHint(false);
                                          if (flashcardIndex + 1 < generatedFlashcards.cards.length) {
                                            setFlashcardIndex(prev => prev + 1);
                                          }
                                        }}
                                        className="px-5 py-2.5 bg-red-400 text-white border-2 border-black rounded-xl font-black text-xs shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
                                      >
                                        ✗ Needs Review
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Navigation indicator */}
                          <div className="flex items-center gap-4">
                            <button
                              type="button"
                              disabled={flashcardIndex === 0}
                              onClick={() => { 
                                setFlashcardIndex(prev => prev - 1); 
                                setFlashcardFlipped(false);
                                setTestSubmitted(false);
                                setTestAnswerGuess('');
                              }}
                              className="px-4 py-2 bg-white border-2 border-black rounded-xl disabled:opacity-40 text-xs font-extrabold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 cursor-pointer"
                            >
                              ◀ Prev Card
                            </button>

                            <span className="text-xs font-black">Concept {flashcardIndex + 1} / {generatedFlashcards.cards.length}</span>

                            <button
                              type="button"
                              disabled={flashcardIndex === generatedFlashcards.cards.length - 1}
                              onClick={() => { 
                                setFlashcardIndex(prev => prev + 1); 
                                setFlashcardFlipped(false);
                                setTestSubmitted(false);
                                setTestAnswerGuess('');
                              }}
                              className="px-4 py-2 bg-white border-2 border-black rounded-xl disabled:opacity-40 text-xs font-extrabold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 cursor-pointer"
                            >
                              Next Card ▶
                            </button>
                          </div>

                        </div>

                        {/* Flashcards Status and Review Counter Column */}
                        <div className="flex flex-col gap-6">
                          <div className="bg-[#FF6B6B]/10 border-4 border-black rounded-[2.5rem] p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col gap-4">
                            <h3 className="text-sm font-black uppercase border-b-2 border-black pb-2 text-center">
                              📊 Recall Performance
                            </h3>

                            <div className="flex flex-col gap-3">
                              <div className="bg-white border-2 border-black p-3 rounded-xl flex justify-between items-center">
                                <span className="text-xs font-black">✔️ Mastered Cards:</span>
                                <span className="px-2.5 py-0.5 bg-[#6BCB77] border border-black rounded-full text-xs font-black text-white">
                                  {Object.values(flashcardKnowledge).filter(v => v === 'know').length}
                                </span>
                              </div>

                              <div className="bg-white border-2 border-black p-3 rounded-xl flex justify-between items-center">
                                <span className="text-xs font-black">🎒 Cards To Study:</span>
                                <span className="px-2.5 py-0.5 bg-red-400 border border-black rounded-full text-xs font-black text-white">
                                  {Object.values(flashcardKnowledge).filter(v => v === 'review').length}
                                </span>
                              </div>

                              <div className="bg-white border-2 border-black p-3 rounded-xl flex justify-between items-center">
                                <span className="text-xs font-black">📖 Total Deck Size:</span>
                                <span className="px-2.5 py-0.5 bg-[#4D96FF] border border-black rounded-full text-xs font-black text-white">
                                  {generatedFlashcards.cards.length}
                                </span>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                // Add to history before resetting
                                const mastered = Object.values(flashcardKnowledge).filter(v => v === 'know').length;
                                const newHistory = {
                                  date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' ' + new Date().toLocaleDateString([], { month: 'short', day: 'numeric' }),
                                  score: mastered,
                                  total: generatedFlashcards.cards.length,
                                  deckName: generatedFlashcards.topic || "Study Deck"
                                };
                                setTestHistory(prev => [newHistory, ...prev]);
                                
                                setFlashcardIndex(0);
                                setFlashcardFlipped(false);
                                setFlashcardKnowledge({});
                                setTestAnswerGuess('');
                                setTestSubmitted(false);
                              }}
                              className="w-full py-2.5 bg-white border-2 border-black rounded-xl font-black text-xs shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-0.5 transition-transform cursor-pointer"
                            >
                              📁 Log & Save Progress 💾
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setFlashcardIndex(0);
                                setFlashcardFlipped(false);
                                setFlashcardKnowledge({});
                                setTestAnswerGuess('');
                                setTestSubmitted(false);
                              }}
                              className="w-full py-2 bg-gray-100 hover:bg-gray-200 border-2 border-black rounded-xl font-extrabold text-[11px] transition-colors cursor-pointer"
                            >
                              Reset Deck Session ↺
                            </button>
                          </div>

                          {/* STUDY PROGRESS HISTORY PANEL */}
                          <div className="bg-white border-4 border-black rounded-[2.5rem] p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col gap-3">
                            <div className="flex justify-between items-center border-b-2 border-black pb-2">
                              <h4 className="text-xs font-black uppercase flex items-center gap-1">
                                📅 Performance History
                              </h4>
                              {testHistory.length > 0 && (
                                <button 
                                  type="button"
                                  onClick={() => {
                                    if (confirm("Clear study log history?")) {
                                      setTestHistory([]);
                                    }
                                  }}
                                  className="text-[10px] text-red-500 font-extrabold uppercase hover:underline"
                                >
                                  Clear
                                </button>
                              )}
                            </div>

                            {testHistory.length === 0 ? (
                              <div className="text-center py-6 text-gray-400 text-xs font-medium">
                                <p>No completed self-test logs yet.</p>
                                <p className="mt-1">Log a session to track your learning curve!</p>
                              </div>
                            ) : (
                              <div className="flex flex-col gap-2 max-h-48 overflow-y-auto pr-1">
                                {testHistory.map((h, i) => {
                                  const pct = Math.round((h.score / h.total) * 100);
                                  return (
                                    <div key={i} className="border-2 border-black rounded-xl p-2.5 bg-[#FFFCF0] text-[11px] flex flex-col gap-1.5 shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)]">
                                      <div className="flex justify-between font-extrabold">
                                        <span className="truncate max-w-[100px] text-gray-700">{h.deckName}</span>
                                        <span className="text-gray-400 text-[10px]">{h.date}</span>
                                      </div>
                                      <div className="flex justify-between items-center font-black">
                                        <span className="text-[10px] text-gray-500">Score: {h.score}/{h.total}</span>
                                        <span className={`px-1.5 py-0.5 rounded text-[10px] border ${
                                          pct >= 80 ? 'bg-green-100 text-green-700 border-green-300' : pct >= 50 ? 'bg-yellow-100 text-yellow-700 border-yellow-300' : 'bg-red-100 text-red-700 border-red-300'
                                        }`}>
                                          {pct}% Accuracy
                                        </span>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        </div>

                      </div>
                    )}


                    {/* THE GAME WORKSPACE */}
                    {currentFormat === 'game' && generatedGame && (
                      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                        
                        {/* RPG Battle Console Column */}
                        <div className="xl:col-span-2 bg-[#1A1A1A] border-4 border-black rounded-[2.5rem] p-6 md:p-8 flex flex-col gap-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] text-white">
                          
                          {/* Game header */}
                          <div className="flex justify-between items-center border-b-2 border-gray-700 pb-3">
                            <span className="px-3 py-1 bg-[#A29BFE] border border-black text-black rounded-full text-xs font-black">
                              🎮 EDUCATIONAL RPG BATTLE
                            </span>
                            <span className="text-xs font-mono">Stage {gameStageIndex + 1} / {generatedGame.stages.length}</span>
                          </div>

                          {/* Character choice or stats bar */}
                          {gameStageState === 'intro' ? (
                            <div className="flex flex-col gap-4 text-center my-auto p-4 bg-gray-800 border-2 border-black rounded-2xl">
                              <h3 className="text-xl font-black text-[#A29BFE] uppercase">Choose Your Class Avatar!</h3>
                              <p className="text-xs text-gray-400">Your selection unlocks a unique combat special ability!</p>
                              <div className="grid grid-cols-3 gap-3">
                                {generatedGame.characterClasses?.map((cls: any, cIdx: number) => (
                                  <button
                                    key={cIdx}
                                    onClick={() => setPlayerClass(cls.name)}
                                    className={`p-3 border-2 border-black rounded-xl text-left flex flex-col gap-1 transition-all ${
                                      playerClass === cls.name ? 'bg-[#A29BFE] text-black font-black' : 'bg-gray-700 text-white'
                                    }`}
                                  >
                                    <span className="text-sm font-black">{cls.name}</span>
                                    <span className="text-[10px] opacity-75">{cls.ability}</span>
                                  </button>
                                )) || (
                                  ['Bio-Mage', 'Robo-Mechanic', 'Chrono-Scholar'].map((cls) => (
                                    <button
                                      key={cls}
                                      onClick={() => setPlayerClass(cls as any)}
                                      className={`p-3 border-2 border-black rounded-xl text-xs font-black ${
                                        playerClass === cls ? 'bg-[#A29BFE] text-black' : 'bg-gray-700 text-white'
                                      }`}
                                    >
                                      {cls}
                                    </button>
                                  ))
                                )}
                              </div>

                              <div className="mt-4 p-4 border border-dashed border-gray-600 rounded-xl bg-gray-900/50">
                                <h4 className="text-sm font-black text-[#FFD93D] uppercase">
                                  👾 BOSS INTRUSION: {generatedGame.stages[gameStageIndex].bossName}
                                </h4>
                                <p className="text-xs font-semibold leading-relaxed italic text-gray-300 mt-1">
                                  "{generatedGame.stages[gameStageIndex].bossIntro}"
                                </p>
                              </div>

                              <button
                                onClick={startStageCombat}
                                className="mt-2 py-3 bg-[#6BCB77] text-black border-2 border-black rounded-xl font-black text-sm hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-1"
                              >
                                <Swords className="w-5 h-5 animate-pulse" />
                                Battle Boss!
                              </button>
                            </div>
                          ) : gameStageState === 'combat' ? (
                            <div className="flex flex-col gap-6">
                              
                              {/* HP Bars Combat visual layout */}
                              <div className="grid grid-cols-2 gap-4">
                                {/* Player HP Block */}
                                <div className="bg-gray-800 p-3.5 border-2 border-black rounded-xl flex flex-col gap-1">
                                  <div className="flex justify-between text-xs font-black uppercase">
                                    <span>🛡️ {playerClass} (You)</span>
                                    <span>{gameHP.player} HP</span>
                                  </div>
                                  <div className="w-full h-3 bg-gray-900 border border-black rounded-full overflow-hidden">
                                    <div 
                                      className="h-full bg-[#6BCB77] transition-all duration-300"
                                      style={{ width: `${gameHP.player}%` }}
                                    ></div>
                                  </div>
                                </div>

                                {/* Boss HP Block */}
                                <div className="bg-gray-800 p-3.5 border-2 border-black rounded-xl flex flex-col gap-1">
                                  <div className="flex justify-between text-xs font-black uppercase">
                                    <span>👿 {generatedGame.stages[gameStageIndex].bossName}</span>
                                    <span>{gameHP.boss} HP</span>
                                  </div>
                                  <div className="w-full h-3 bg-gray-900 border border-black rounded-full overflow-hidden">
                                    <div 
                                      className="h-full bg-red-500 transition-all duration-300"
                                      style={{ width: `${gameHP.boss}%` }}
                                    ></div>
                                  </div>
                                </div>
                              </div>

                              {/* Question card */}
                              <div className="bg-gray-900 border-2 border-gray-700 p-5 rounded-2xl flex flex-col gap-4">
                                <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">
                                  CRITICAL STRIKE DECISION:
                                </span>
                                <h4 className="text-base font-bold leading-relaxed">
                                  {generatedGame.stages[gameStageIndex].questions[gameQuestionIndex].questionText}
                                </h4>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
                                  {generatedGame.stages[gameStageIndex].questions[gameQuestionIndex].options.map((option: string, idx: number) => {
                                    const isSelected = selectedGameOption === option;
                                    const isCorrect = option === generatedGame.stages[gameStageIndex].questions[gameQuestionIndex].correctAnswer;
                                    let btnStyle = 'bg-gray-800 border-gray-700 hover:bg-gray-700';
                                    
                                    if (selectedGameOption) {
                                      if (isCorrect) btnStyle = 'bg-[#6BCB77] text-black font-black border-black';
                                      else if (isSelected && !isCorrect) btnStyle = 'bg-red-500 text-white border-black';
                                    }

                                    return (
                                      <button
                                        key={idx}
                                        disabled={selectedGameOption !== null}
                                        onClick={() => handleGameAnswer(option)}
                                        className={`p-3 border-2 rounded-xl text-xs font-bold text-left transition-all ${btnStyle}`}
                                      >
                                        {option}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                            </div>
                          ) : gameStageState === 'stage_cleared' ? (
                            <div className="text-center my-auto p-6 bg-gray-800 border-2 border-black rounded-2xl flex flex-col gap-4 items-center">
                              <span className="text-4xl animate-bounce">🏆</span>
                              <h3 className="text-2xl font-black text-[#6BCB77] uppercase">STAGE {gameStageIndex + 1} COMPLETE!</h3>
                              <p className="text-xs text-gray-400 max-w-sm">
                                You successfully defeated {generatedGame.stages[gameStageIndex].bossName} using your study wisdom. Level up and advance to the next zone!
                              </p>
                              <button
                                onClick={nextStage}
                                className="px-6 py-2.5 bg-[#FFDE59] text-black border-2 border-black rounded-xl font-black text-xs shadow-[2.5px_2.5px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 transition-all flex items-center gap-1.5"
                              >
                                Advance to Next Stage <ChevronRight className="w-4 h-4" />
                              </button>
                            </div>
                          ) : gameStageState === 'victory' ? (
                            <div className="text-center my-auto p-6 bg-gray-800 border-2 border-black rounded-2xl flex flex-col gap-4 items-center">
                              <span className="text-5xl animate-spin">👑</span>
                              <h3 className="text-2xl md:text-3xl font-black text-[#FFD93D] uppercase">QUEST COMPLETED!</h3>
                              <p className="text-sm text-gray-300 max-w-md">
                                Amazing job! You vanquished all conceptual anomalies and mastered this entire chapter. Your study efficiency score has increased!
                              </p>
                              <div className="p-3 bg-black/40 rounded-xl border border-gray-700 text-xs text-left w-full max-w-xs">
                                🎖️ Class: <strong className="text-[#A29BFE]">{playerClass}</strong><br/>
                                ⭐ Earned: <strong>+350 XP</strong><br/>
                                🏆 Quest Code: <strong>N-CHANGER-GOLD</strong>
                              </div>
                              <button
                                onClick={() => initGame()}
                                className="px-6 py-2.5 bg-[#6BCB77] text-black border-2 border-black rounded-xl font-black text-xs shadow-[2.5px_2.5px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 transition-all"
                              >
                                Replay Adventure ↺
                              </button>
                            </div>
                          ) : (
                            // Game Defeat State
                            <div className="text-center my-auto p-6 bg-gray-800 border-2 border-black rounded-2xl flex flex-col gap-4 items-center animate-pulse">
                              <span className="text-5xl">💀</span>
                              <h3 className="text-2xl font-black text-red-500 uppercase">QUEST FAILED</h3>
                              <p className="text-xs text-gray-400 max-w-sm">
                                You ran out of energy. The boss proved too powerful. Re-read the chapters or try the audiobook to strengthen your understanding!
                              </p>
                              <button
                                onClick={() => initGame()}
                                className="px-6 py-2.5 bg-red-400 text-white border-2 border-black rounded-xl font-black text-xs shadow-[2.5px_2.5px_0px_0px_rgba(0,0,0,1)]"
                              >
                                Try Quest Again ↻
                              </button>
                            </div>
                          )}

                        </div>

                        {/* Sidebar Column: Quest log */}
                        <div className="flex flex-col gap-6">
                          <div className="bg-[#1A1A1A] text-[#6BCB77] border-4 border-black rounded-[2.5rem] p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col gap-4">
                            <h3 className="text-sm font-black uppercase text-white border-b border-gray-800 pb-2 flex items-center gap-1.5 font-mono">
                              📂 Combat Adventure Log
                            </h3>
                            
                            <div className="h-64 overflow-y-auto flex flex-col gap-2 font-mono text-[11px] leading-relaxed pr-1">
                              {gameLog.map((log, idx) => (
                                <div key={idx} className="border-b border-gray-900 pb-1.5">
                                  {log.startsWith('✨') || log.startsWith('✓') ? (
                                    <span className="text-[#6BCB77]">{log}</span>
                                  ) : log.startsWith('❌') || log.startsWith('💔') || log.startsWith('💀') ? (
                                    <span className="text-red-400">{log}</span>
                                  ) : (
                                    <span className="text-gray-300">{log}</span>
                                  )}
                                </div>
                              ))}
                            </div>

                            <div className="border-t border-gray-800 pt-3">
                              <h4 className="text-[10px] font-mono text-gray-500 uppercase">Interactive Quest Mode</h4>
                              <p className="text-[11px] font-semibold text-gray-400 leading-snug mt-1">
                                Gain study levels by responding correctly. Every correct answer inflicts damage to the lesson obstacle!
                              </p>
                            </div>
                          </div>
                        </div>

                      </div>
                    )}

                  </div>
                )}

              </div>
            )}

          </div>

        </section>

      </main>

    </div>
  );
}

import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Loader2 } from 'lucide-react';

interface VoiceInputButtonProps {
  onTranscript: (text: string) => void;
  className?: string;
  size?: 'sm' | 'md' | 'xs';
  title?: string;
  mode?: 'append' | 'replace';
  currentValue?: string;
  lang?: string;
}

// Window declaration for Web Speech API
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

export const VoiceInputButton: React.FC<VoiceInputButtonProps> = ({
  onTranscript,
  className = '',
  size = 'sm',
  title = 'Bicara untuk ketik (Voice to Text)',
  mode = 'append',
  currentValue = '',
  lang = 'id-ID',
}) => {
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(true);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setIsSupported(false);
    }
  }, []);

  const toggleListening = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert(
        'Fitur Voice to Text (Perekam Suara) memerlukan browser yang mendukung Web Speech API seperti Google Chrome, Microsoft Edge, atau Safari.'
      );
      return;
    }

    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = lang;
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          if (mode === 'append' && currentValue && currentValue.trim()) {
            const separator = currentValue.endsWith(' ') || currentValue.endsWith('\n') ? '' : ' ';
            onTranscript(`${currentValue}${separator}${transcript}`);
          } else {
            onTranscript(transcript);
          }
        }
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        setIsListening(false);
        if (event.error === 'not-allowed') {
          alert(
            'Izin mikrofon ditolak. Silakan izinkan akses mikrofon di pengaturan peramban browser Anda.'
          );
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error('Failed to start speech recognition:', err);
      setIsListening(false);
    }
  };

  const sizeClasses = {
    xs: 'p-1 text-[10px]',
    sm: 'p-1.5 text-xs',
    md: 'p-2 text-sm',
  };

  const iconSizes = {
    xs: 'w-3 h-3',
    sm: 'w-3.5 h-3.5',
    md: 'w-4 h-4',
  };

  return (
    <button
      type="button"
      onClick={toggleListening}
      className={`inline-flex items-center justify-center rounded-lg transition-all cursor-pointer relative shrink-0 ${
        isListening
          ? 'bg-rose-500 text-white animate-pulse shadow-md shadow-rose-500/30 ring-2 ring-rose-300'
          : 'bg-[#F0F4ED] hover:bg-[#E5ECE0] text-[#5D6D56] hover:text-[#4A6741] border border-[#D9E3CC]'
      } ${sizeClasses[size]} ${className}`}
      title={
        isListening
          ? 'Sedang mendengarkan suara... Klik untuk berhenti'
          : isSupported
          ? `${title} (Bahasa Indonesia)`
          : 'Voice to Text tidak didukung di browser ini'
      }
      aria-label="Voice to Text"
    >
      {isListening ? (
        <>
          <Mic className={`${iconSizes[size]} text-white animate-bounce`} />
          <span className="sr-only">Merekam...</span>
        </>
      ) : (
        <Mic className={iconSizes[size]} />
      )}
    </button>
  );
};

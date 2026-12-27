export interface PublicRuntimeConfig {
  supabaseUrl: string;
  supabasePublishableKey: string;
  isLiveConfigured: boolean;
}

declare global {
  interface Window {
    __VIETDISA_PUBLIC_CONFIG__?: {
      VITE_SUPABASE_URL?: string;
      VITE_SUPABASE_PUBLISHABLE_KEY?: string;
    };
  }
}

function readPublicVar(key: 'VITE_SUPABASE_URL' | 'VITE_SUPABASE_PUBLISHABLE_KEY'): string {
  const fromVite = import.meta.env?.[key];
  if (typeof fromVite === 'string' && fromVite.trim().length > 0) {
    return fromVite.trim();
  }
  if (typeof window !== 'undefined' && window.__VIETDISA_PUBLIC_CONFIG__?.[key]) {
    return String(window.__VIETDISA_PUBLIC_CONFIG__[key]).trim();
  }
  return '';
}

export function getPublicConfig(): PublicRuntimeConfig {
  const supabaseUrl = readPublicVar('VITE_SUPABASE_URL');
  const supabasePublishableKey = readPublicVar('VITE_SUPABASE_PUBLISHABLE_KEY');

  const hasValidUrl =
    supabaseUrl.startsWith('https://') || supabaseUrl.startsWith('http://localhost');
  const hasKey = supabasePublishableKey.length > 20;

  return {
    supabaseUrl,
    supabasePublishableKey,
    isLiveConfigured: hasValidUrl && hasKey,
  };
}

export const APP_TIMEZONE = 'Asia/Ho_Chi_Minh';
export const MAX_SUBMISSION_BYTES = 50 * 1024 * 1024; // 50MB
export const ALLOWED_SUBMISSION_EXTENSIONS = ['mp3', 'wav', 'm4a', 'pdf', 'jpg', 'jpeg', 'png'];
export const ALLOWED_SUBMISSION_MIMES = [
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/x-wav',
  'audio/mp4',
  'audio/m4a',
  'audio/x-m4a',
  'application/pdf',
  'image/jpeg',
  'image/png',
];

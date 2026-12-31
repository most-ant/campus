import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface GoogleSignInModalProps {
  onClose: () => void;
}

export const GoogleSignInModal: React.FC<GoogleSignInModalProps> = ({ onClose }) => {
  const { cloudMode, signInWithGoogle, authError, clearAuthError } = useAuth();
  const [isStartingSignIn, setIsStartingSignIn] = useState(false);

  const handleGoogleSignIn = async () => {
    clearAuthError();
    setIsStartingSignIn(true);
    await signInWithGoogle();
    setIsStartingSignIn(false);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="google-sign-in-title"
        className="w-full max-w-sm rounded-3xl bg-slate-900 border border-slate-700 p-6 text-slate-100 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="google-sign-in-title" className="text-lg font-bold text-white">Sign in or create your account</h2>
            <p className="mt-1 text-xs text-slate-400">Use your Google account to save items and publish listings.</p>
          </div>
          <button onClick={onClose} aria-label="Close" className="rounded-lg p-1 text-slate-400 hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {authError && <p role="alert" className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">{authError}</p>}

        {cloudMode ? (
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isStartingSignIn}
            className="mt-5 w-full rounded-xl bg-white px-4 py-3 text-sm font-bold text-slate-900 hover:bg-slate-100 disabled:opacity-60"
          >
            {isStartingSignIn ? 'Opening Google…' : 'Continue with Google'}
          </button>
        ) : (
          <p className="mt-5 rounded-xl border border-amber-400/30 bg-amber-400/10 p-3 text-xs text-amber-200">
            Google sign-in is not configured. Add your Supabase project URL and anon key, then enable Google in Supabase Auth.
          </p>
        )}
      </section>
    </div>
  );
};

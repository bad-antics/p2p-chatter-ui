import React, { useState, useEffect } from 'react';
import { Lock, User, AlertCircle, CheckCircle, Loader } from 'lucide-react';
import useAppStore from '../store/appStore';

interface AuthPageProps {
  onAuthenticated?: () => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({ onAuthenticated }) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [captchaId, setCaptchaId] = useState<string | null>(null);
  const [captchaChallenge, setCaptchaChallenge] = useState<string>('');
  const [captchaResponse, setCaptchaResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const { setCurrentUser } = useAppStore();

  // Load CAPTCHA when mode or page loads
  useEffect(() => {
    loadCaptcha();
  }, [mode]);

  const loadCaptcha = async () => {
    try {
      const endpoint = mode === 'login' ? '/api/auth/captcha/login' : '/api/auth/captcha/signup';
      const response = await fetch(endpoint, { method: 'POST' });
      const data = await response.json();

      if (data.captchaId) {
        setCaptchaId(data.captchaId);
        setCaptchaChallenge(data.challenge);
        setCaptchaResponse('');
      }
    } catch (err) {
      setError('Failed to load CAPTCHA');
    }
  };

  const validatePassword = (pwd: string): string | null => {
    if (pwd.length < 8) return 'Password must be at least 8 characters';
    if (!/[a-z]/.test(pwd)) return 'Password must contain lowercase letters';
    if (!/[A-Z]/.test(pwd)) return 'Password must contain uppercase letters';
    if (!/\d/.test(pwd)) return 'Password must contain numbers';
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    // Validate inputs
    if (!username.trim()) {
      setError('Username is required');
      return;
    }

    if (username.length < 3 || username.length > 32 || !/^[a-zA-Z0-9_-]+$/.test(username)) {
      setError('Username must be 3-32 characters (alphanumeric, _, -)');
      return;
    }

    if (!password) {
      setError('Password is required');
      return;
    }

    const pwdError = validatePassword(password);
    if (pwdError) {
      setError(pwdError);
      return;
    }

    if (mode === 'signup' && password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (!captchaId || !captchaResponse) {
      setError('Please complete the CAPTCHA');
      return;
    }

    setLoading(true);

    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/signup';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username,
          password,
          captchaId,
          captchaResponse,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || `${mode === 'login' ? 'Login' : 'Signup'} failed`);
        // Reload CAPTCHA on failure
        setTimeout(loadCaptcha, 500);
        return;
      }

      setSuccess(`${mode === 'login' ? 'Login' : 'Signup'} successful!`);

      if (data.user) {
        setCurrentUser({
          id: data.user.id,
          username: data.user.username,
          status: 'online',
          publicKey: '',
        });

        // Store session token
        if (data.session?.token) {
          localStorage.setItem('sessionToken', data.session.token);
        }

        setTimeout(() => {
          onAuthenticated?.();
        }, 1000);
      }
    } catch (err) {
      setError(`An error occurred. Please try again.`);
      setTimeout(loadCaptcha, 500);
    } finally {
      setLoading(false);
    }
  };

  const getPasswordStrength = (pwd: string): { strength: number; color: string } => {
    let strength = 0;
    if (pwd.length >= 8) strength++;
    if (pwd.length >= 12) strength++;
    if (/[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) strength++;
    if (/\d/.test(pwd)) strength++;
    if (/[^a-zA-Z0-9]/.test(pwd)) strength++;

    const colors = ['red', 'orange', 'yellow', 'lime', 'green'];
    return { strength, color: colors[strength] };
  };

  const pwdStrength = mode === 'signup' ? getPasswordStrength(password) : { strength: 0, color: 'gray' };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo/Title */}
        <div className="text-center mb-8">
          <div className="text-5xl mb-4">🔐</div>
          <h1 className="text-4xl font-bold text-white mb-2">P2P Chatter</h1>
          <p className="text-blue-100">End-to-End Encrypted Messaging</p>
        </div>

        {/* Auth Card */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl p-8">
          {/* Mode Tabs */}
          <div className="flex gap-4 mb-8 border-b border-gray-200 dark:border-gray-700">
            <button
              onClick={() => setMode('login')}
              className={`flex-1 py-3 font-semibold text-center border-b-2 transition ${
                mode === 'login'
                  ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-600 dark:text-gray-400'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => setMode('signup')}
              className={`flex-1 py-3 font-semibold text-center border-b-2 transition ${
                mode === 'signup'
                  ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-600 dark:text-gray-400'
              }`}
            >
              Sign Up
            </button>
          </div>

          {/* Alerts */}
          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 flex gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
            </div>
          )}

          {success && (
            <div className="mb-4 p-3 rounded-lg bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 flex gap-3">
              <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-green-700 dark:text-green-300">{success}</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Username */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                Username
              </label>
              <div className="relative">
                <User className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value.toLowerCase())}
                  placeholder="3-32 characters (letters, numbers, _, -)"
                  disabled={loading}
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg
                           bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100
                           placeholder-gray-400 dark:placeholder-gray-500
                           focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                           disabled:opacity-50"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 8 chars: uppercase, lowercase, numbers"
                  disabled={loading}
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg
                           bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100
                           placeholder-gray-400 dark:placeholder-gray-500
                           focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                           disabled:opacity-50"
                />
              </div>

              {/* Password Strength Indicator */}
              {mode === 'signup' && password && (
                <div className="mt-2">
                  <div className="flex gap-1 mb-1">
                    {[...Array(5)].map((_, i) => (
                      <div
                        key={i}
                        className={`h-1 flex-1 rounded-full transition ${
                          i < pwdStrength.strength ? `bg-${pwdStrength.color}-500` : 'bg-gray-200 dark:bg-gray-700'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Strength: {['Very Weak', 'Weak', 'Fair', 'Good', 'Strong'][pwdStrength.strength - 1] || 'Very Weak'}
                  </p>
                </div>
              )}
            </div>

            {/* Confirm Password (Signup only) */}
            {mode === 'signup' && (
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm your password"
                    disabled={loading}
                    className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg
                             bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100
                             placeholder-gray-400 dark:placeholder-gray-500
                             focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                             disabled:opacity-50"
                  />
                </div>
              </div>
            )}

            {/* CAPTCHA */}
            {captchaChallenge && (
              <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800">
                <div className="mb-3">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white mb-2">
                    Bot Protection
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">{captchaChallenge}</p>
                  <input
                    type="text"
                    value={captchaResponse}
                    onChange={(e) => setCaptchaResponse(e.target.value)}
                    placeholder="Your answer..."
                    disabled={loading}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded text-sm
                             bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100
                             placeholder-gray-400 dark:placeholder-gray-500
                             focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <button
                  type="button"
                  onClick={loadCaptcha}
                  disabled={loading}
                  className="text-xs text-blue-600 dark:text-blue-400 hover:underline disabled:opacity-50"
                >
                  Reload CAPTCHA
                </button>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700
                       disabled:opacity-50 text-white font-semibold rounded-lg transition flex items-center justify-center gap-2"
            >
              {loading && <Loader className="w-4 h-4 animate-spin" />}
              {loading ? 'Processing...' : mode === 'login' ? 'Sign In' : 'Sign Up'}
            </button>
          </form>

          {/* Footer */}
          <p className="text-xs text-center text-gray-500 dark:text-gray-400 mt-6">
            {mode === 'login'
              ? 'No account? Create one using the Sign Up tab above.'
              : 'Already have an account? Use the Sign In tab above.'}
          </p>
        </div>

        {/* Info Box */}
        <div className="mt-6 p-4 bg-white/10 rounded-lg backdrop-blur-sm border border-white/20">
          <p className="text-sm text-white">
            ✨ <strong>No email required</strong> - Just username and password protected by CAPTCHA
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;

import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';

function OAuth2Callback() {
    
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { completeGoogleLogin } = useAuth();

  const [error, setError] = useState('');
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const code = searchParams.get('code');

    if (!code) {
      setError('Code de connexion manquant.');
      return;
    }

    const completeLogin = async () => {
      try {
        await completeGoogleLogin(code);
        navigate('/dashboard', { replace: true });
      } catch (err) {
        setError(
          'La connexion Google a échoué. Veuillez réessayer.'
        );
      }
    };

    completeLogin();
  }, [searchParams, completeGoogleLogin, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4">
      <div className="text-center">
        {error ? (
          <>
            <p className="text-red-400 mb-4">{error}</p>
            <button
              onClick={() => navigate('/login', { replace: true })}
              className="text-blue-400 hover:text-blue-300"
            >
              Retour à la connexion
            </button>
          </>
        ) : (
          <p className="text-white">
            Connexion avec Google en cours...
          </p>
        )}
      </div>
    </div>
  );
}

export default OAuth2Callback;

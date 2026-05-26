import React, { useState } from 'react';
import authService from '../services/authService';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  const validateEmail = (e) => /^[\w\-.]+@[\w\-]+(\.[\w\-]+)+$/.test(e);

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    setError(null);
    setMessage(null);

    if (!email || !/^[\w\-.]+@[\w\-]+(\.[\w\-]+)+$/.test(email)) {
      setError('Veuillez saisir une adresse e-mail valide.');
      return;
    }

    setLoading(true);
    try {
      await authService.forgotPassword(email);
      setMessage("Si l'adresse e-mail existe, un lien de réinitialisation a été envoyé.");
    } catch (err) {
      setError(err?.response?.data?.message || 'Erreur lors de la demande.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-12">
      <h2 className="text-2xl font-semibold mb-4">Mot de passe oublié</h2>
      {message && <div className="p-3 bg-green-100 text-green-800 mb-4">{message}</div>}
      {error && <div className="p-3 bg-red-100 text-red-800 mb-4">{error}</div>}

      <form onSubmit={handleSubmit}>
        <label className="block mb-2">Adresse e-mail</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full p-2 border rounded mb-4"
          required
        />

        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded"
          disabled={loading}
        >
          {loading ? 'Envoi...' : 'Envoyer le lien'}
        </button>
      </form>
    </div>
  );
}

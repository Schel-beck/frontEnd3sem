import { useState } from 'react';
import { Navigate } from 'react-router';
import { useAuth } from '../auth/useAuth';

export default function LoginPage() {
    const { login, isAuthenticated } = useAuth();

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();

        setError('');
        setBusy(true);

        try {
            await login(username.trim(), password);
        } catch (error) {
            setError(error.message);
        } finally {
            setBusy(false);
        }
    }

    if (isAuthenticated) {
        return <Navigate to="/subjects" replace />;
    }

    return (
        <div>
            <h2>Log ind</h2>

            <form onSubmit={handleSubmit}>
                <div>
                    <label htmlFor="username">
                        Brugernavn
                    </label>

                    <input
                        id="username"
                        value={username}
                        onChange={e => setUsername(e.target.value)}
                        autoComplete="username"
                        required
                        disabled={busy}
                    />
                </div>

                <div>
                    <label htmlFor="password">
                        Adgangskode
                    </label>

                    <input
                        id="password"
                        type="password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        autoComplete="current-password"
                        required
                        disabled={busy}
                    />
                </div>

                {error && <p role="alert">{error}</p>}

                <button type="submit" disabled={busy}>
                    {busy ? 'Logger ind...' : 'Log ind'}
                </button>
            </form>
        </div>
    );
}
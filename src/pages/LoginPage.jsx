import { useState } from 'react';
import { Link, Navigate } from 'react-router';
import { useAuth } from '../auth/useAuth';
import styles from './LoginPage.module.css';

const passwordHint = 'Brug mindst 8 tegn, herunder et tal og et specialtegn.';

export default function LoginPage({ registering = false }) {
    const { login, register, isAuthenticated } = useAuth();
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const title = registering ? 'Opret bruger' : 'Log ind';

    async function handleSubmit(event) {
        event.preventDefault();
        if (busy) return;

        const form = new FormData(event.currentTarget);
        const username = form.get('username').trim();
        const password = form.get('password');

        if (!username) return setError('Skriv dit brugernavn.');
        if (registering) {
            if (password.length < 8 || !/\d/.test(password) || !/[^a-zA-Z0-9]/.test(password)) {
                return setError(passwordHint);
            }
            if (password !== form.get('confirmPassword')) {
                return setError('Adgangskoderne er ikke ens.');
            }
        }

        setError('');
        setBusy(true);
        try {
            if (registering) {
                await register(username, form.get('email').trim(), password);
            } else {
                await login(username, password);
            }
        } catch (err) {
            if (err.status === 409) {
                setError('Brugernavnet er allerede i brug. Vælg et andet.');
            } else if (err.status === 401) {
                setError('Forkert brugernavn eller adgangskode.');
            } else if (err.status === 400) {
                setError('Kontrollér felterne, og prøv igen.');
            } else {
                setError('Der opstod en fejl. Prøv igen om lidt.');
            }
        } finally {
            setBusy(false);
        }
    }

    if (isAuthenticated) return <Navigate to="/subjects" replace />;

    return (
        <section className={styles.panel}>
            <h2>{title}</h2>
            <form onSubmit={handleSubmit} aria-busy={busy}>
                <label>
                    Brugernavn
                    <input
                        name="username"
                        autoComplete="username"
                        required
                        maxLength={255}
                    />
                </label>
                {registering && (
                    <label>
                        E-mail
                        <input
                            name="email"
                            type="email"
                            autoComplete="email"
                            required
                            maxLength={100}
                        />
                    </label>
                )}
                <label>
                    Adgangskode
                    <input
                        name="password"
                        type="password"
                        required
                        autoComplete={registering ? 'new-password' : 'current-password'}
                        aria-describedby={registering ? 'password-hint' : undefined}
                    />
                    {registering && <small id="password-hint">{passwordHint}</small>}
                </label>
                {registering && (
                    <label>
                        Gentag adgangskode
                        <input
                            name="confirmPassword"
                            type="password"
                            autoComplete="new-password"
                            required
                        />
                    </label>
                )}
                {error && <p role="alert">{error}</p>}
                <button type="submit" disabled={busy}>
                    {busy ? (registering ? 'Opretter bruger…' : 'Logger ind…') : title}
                </button>
            </form>
            <p>
                {registering ? 'Har du allerede en konto? ' : 'Ny her? '}
                <Link to={registering ? '/login' : '/register'}>
                    {registering ? 'Log ind' : 'Opret bruger'}
                </Link>
            </p>
        </section>
    );
}

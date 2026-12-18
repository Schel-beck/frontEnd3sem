import { useAuth } from '../auth/useAuth';

export default function HomePage() {
    const { user, isAuthenticated } = useAuth();

    return (
        <div>
            <h2>Velkommen til forsiden</h2>

            <p>
                Loginstatus: {isAuthenticated
                    ? 'Logget ind'
                    : 'Ikke logget ind'}
            </p>

            {user && <p>Bruger: {user.username}</p>}
        </div>
    );
}

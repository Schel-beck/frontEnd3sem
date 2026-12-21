import { Routes, Route, NavLink } from 'react-router';
import styles from './App.module.css';
import ThemeToggle from './ThemeToggle';

import ChatPage from './pages/ChatPage';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import SubjectsLayout from './pages/SubjectsLayout';
import SubjectsPage from './pages/SubjectsPage';
import { useAuth } from './auth/useAuth';

function App() {
    const { user, logout, isAuthenticated } = useAuth();

    return (
        <>
            <header className={styles.header}>
                <div className={styles.bar}>
                    <NavLink className={styles.brand} to="/">
                        <img src="/mark.svg" width="38" height="38" alt="" />
                        Javaøvelser
                    </NavLink>
                    <nav aria-label="Hovedmenu">
                        <NavLink to="/">Forside</NavLink>
                        <NavLink to="/subjects">Emner</NavLink>
                    </nav>
                    <div className={styles.actions}>
                        <ThemeToggle />
                        {isAuthenticated ? (
                            <>
                                <span title={user.username}>{user.username}</span>
                                <button onClick={logout}>Log ud</button>
                            </>
                        ) : (
                            <>
                                <NavLink to="/login">Log ind</NavLink>
                                <NavLink className="primary" to="/register">Opret bruger</NavLink>
                            </>
                        )}
                    </div>
                </div>
            </header>
            <main>
                <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/subjects" element={<SubjectsLayout />}>
                        <Route index element={<SubjectsPage />} />
                        <Route path="chat/:questionId" element={<ChatPage />} />
                    </Route>
                    {/* Bevar direkte links fra den tidligere version. */}
                    <Route path="/chat/:questionId" element={<ChatPage />} />
                    <Route path="/login" element={<LoginPage key="login" />} />
                    <Route path="/register" element={<LoginPage key="register" registering />} />
                </Routes>
            </main>
        </>
    );
}

export default App;

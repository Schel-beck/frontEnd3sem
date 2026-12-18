import { Routes, Route, NavLink } from 'react-router';
import styles from './App.module.css';
import ThemeToggle from './ThemeToggle';

import ChatPage from './pages/ChatPage';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import SubjectsPage from './pages/SubjectsPage';
import { useAuth } from './auth/useAuth';

function App() {
    const { user, logout, isAuthenticated } = useAuth();

    return (
        <div className={styles.app}>
            <h1>3. semesterprojekt</h1>

            <ThemeToggle />

            <nav>
                <NavLink to="/">Forside</NavLink>
                {' | '}
                <NavLink to="/subjects">Emner</NavLink>
                {' | '}
                {isAuthenticated ? (
                    <>
                        <span>Logget ind som {user.username}</span>{' '}
                        <button onClick={logout}>Log ud</button>
                    </>
                ) : (
                    <>
                        <NavLink to="/login">Log ind</NavLink>
                        {' | '}
                        <NavLink to="/register">Opret bruger</NavLink>
                    </>
                )}
            </nav>

            <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/subjects" element={<SubjectsPage />} />
                <Route path="/chat/:questionId" element={<ChatPage />} />
                <Route path="/login" element={<LoginPage key="login" />} />
                <Route path="/register" element={<LoginPage key="register" registering />} />
            </Routes>
        </div>
    );
}

export default App;

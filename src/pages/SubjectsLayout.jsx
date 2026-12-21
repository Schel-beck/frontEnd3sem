import { Link, Outlet, useMatch } from 'react-router';
import styles from './SubjectsPage.module.css';

export default function SubjectsLayout() {
    const inChat = useMatch('/subjects/chat/:questionId');

    return (
        <div className={styles.page}>
            <nav className={styles.breadcrumb} aria-label="Brødkrummesti">
                <Link to="/">Forside</Link>
                <span aria-hidden="true">/</span>
                {inChat ? (
                    <>
                        <Link to="/subjects">Emner</Link>
                        <span aria-hidden="true">/</span>
                        <span aria-current="page">AI-chat</span>
                    </>
                ) : (
                    <span aria-current="page">Emner</span>
                )}
            </nav>

            {/* Her vises enten emnelisten eller den valgte chat. */}
            <Outlet />
        </div>
    );
}

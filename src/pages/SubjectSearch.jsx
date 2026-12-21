import styles from './SubjectsPage.module.css';

export default function SubjectSearch({ search, onSearch }) {
    return (
        <div className={styles.search}>
            <label htmlFor="subject-search">Søg i emner</label>
            <div>
                <input
                    type="search"
                    id="subject-search"
                    placeholder="Fx variabler eller løkker"
                    value={search}
                    onChange={event => onSearch(event.target.value)}
                />
                {search && (
                    <button type="button" onClick={() => onSearch('')}>
                        Ryd
                    </button>
                )}
            </div>
        </div>
    );
}

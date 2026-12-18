import { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
    // Hent gemt tema fra localStorage, eller brug 'light' som standard
    const [theme, setTheme] = useState(() => {
        return localStorage.getItem('theme') || 'light';
    });

    const toggleTheme = () => {
        setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
    };

    useEffect(() => {
        // Fjern kun 'light' og 'dark' i stedet for at overskrive alle klasser på body
        document.body.classList.remove('light', 'dark');
        document.body.classList.add(theme);

        // Gem valget
        localStorage.setItem('theme', theme);
    }, [theme]);

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme skal bruges inden i en ThemeProvider');
    }
    return context;
}

"use client";

import {
    createContext,
    useContext,
    useEffect,
    useMemo,
    useState,
} from "react";

type Theme = "light" | "dark" | "system";

interface ThemeContextValue {
    theme: Theme;
    resolvedTheme: "light" | "dark";
    setTheme: (theme: Theme) => void;
    toggleTheme: () => void;
    isReady: boolean;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);
const STORAGE_KEY = "devhub-theme";

const getSystemTheme = () =>
    window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const [theme, setTheme] = useState<Theme>("system");
    const [isReady, setIsReady] = useState(false);

    // Hydrate theme from storage on first client render
    useEffect(() => {
        if (typeof window === "undefined") return;
        const storedTheme = window.localStorage.getItem(STORAGE_KEY) as Theme | null;
        if (storedTheme === "light" || storedTheme === "dark") {
            setTheme(storedTheme);
        } else {
            setTheme("system");
        }
        setIsReady(true);
    }, []);

    const resolvedTheme: "light" | "dark" =
        theme === "system"
            ? typeof window !== "undefined"
                ? getSystemTheme()
                : "light"
            : theme;

    // Persist explicit theme preference
    useEffect(() => {
        if (!isReady || typeof window === "undefined") return;
        if (theme === "system") {
            window.localStorage.removeItem(STORAGE_KEY);
        } else {
            window.localStorage.setItem(STORAGE_KEY, theme);
        }
    }, [theme, isReady]);

    // Apply theme to <html> element for CSS variables
    useEffect(() => {
        if (!isReady || typeof document === "undefined") return;
        document.documentElement.dataset.theme = resolvedTheme;
    }, [resolvedTheme, isReady]);

    // Listen to system preference changes when in system mode
    useEffect(() => {
        if (!isReady || typeof window === "undefined") return;
        const media = window.matchMedia("(prefers-color-scheme: dark)");
        const handleChange = () => {
            if (theme === "system") {
                document.documentElement.dataset.theme = media.matches
                    ? "dark"
                    : "light";
            }
        };
        media.addEventListener("change", handleChange);
        return () => media.removeEventListener("change", handleChange);
    }, [theme, isReady]);

    const toggleTheme = () => {
        setTheme((prev) => (prev === "dark" ? "light" : "dark"));
    };

    const value = useMemo(
        () => ({
            theme,
            resolvedTheme,
            setTheme,
            toggleTheme,
            isReady,
        }),
        [theme, resolvedTheme, isReady],
    );

    return (
        <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
    );
}

export function useTheme() {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error("useTheme must be used within a ThemeProvider");
    }
    return context;
}


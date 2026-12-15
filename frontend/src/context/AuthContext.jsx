
import {
    createContext,
    useContext,
    useEffect,
    useState
} from 'react';

import {
    login as loginRequest,
    register as registerRequest,
    getCurrentUser
} from '../services/authService';

const AuthContext = createContext(null);

const TOKEN_KEY = 'shopsphere_token';

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Check whether an existing session is still valid.
    useEffect(() => {
        const restoreSession = async () => {
            const token = sessionStorage.getItem(TOKEN_KEY);

            if (!token) {
                setLoading(false);
                return;
            }

            try {
                const response = await getCurrentUser(token);
                setUser(response.user);
            } catch (error) {
                sessionStorage.removeItem(TOKEN_KEY);
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        restoreSession();
    }, []);

    // Customer login.
    const login = async (credentials) => {
        const response = await loginRequest(credentials);

        sessionStorage.setItem(TOKEN_KEY, response.token);
        setUser(response.user);

        return response;
    };

    // Customer registration.
    const register = async (userData) => {
        const response = await registerRequest(userData);

        sessionStorage.setItem(TOKEN_KEY, response.token);
        setUser(response.user);

        return response;
    };

    // Customer logout.
    const logout = () => {
        sessionStorage.removeItem(TOKEN_KEY);
        setUser(null);
    };

    const value = {
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

// Access authentication state from any component.
export const useAuth = () => {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            'useAuth must be used inside an AuthProvider.'
        );
    }

    return context;
};

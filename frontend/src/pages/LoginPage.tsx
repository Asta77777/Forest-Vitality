// Login Page Component
import { useAuth } from '../hooks';
import './LoginPage.css';

const LoginPage = () => {
    const { login, isLoading, error, isAuthenticated } = useAuth();

    // If already authenticated, just don't show login form
    // (AuthGuard / routes should handle redirect)
    if (isAuthenticated) {
        return null;
    }

    const handleKeycloakLogin = async () => {
        await login({} as any); // Credentials not needed, SecurityAPI.login() handles Keycloak redirect
    };

    return (
        <div className="login-page">
            <div className="login-background">
                <div className="bg-gradient"></div>
                <div className="bg-pattern"></div>
            </div>

            <div className="login-container">
                <div className="login-card">
                    <div className="login-header">
                        <div className="login-logo">
                            <span className="logo-icon">🌲</span>
                        </div>
                        <h1 className="login-title">VitalityForest</h1>
                        <p className="login-subtitle">Waldgesundheits-Monitoring</p>
                    </div>

                    <div className="login-content">
                        {error && (
                            <div className="alert alert-error">
                                <span className="alert-icon">⚠️</span>
                                <span>{error}</span>
                            </div>
                        )}

                        <button
                            type="button"
                            className="btn btn-primary login-btn"
                            onClick={handleKeycloakLogin}
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <>
                                    <span className="btn-spinner"></span>
                                    Weiterleitung zu Keycloak...
                                </>
                            ) : (
                                '🔐 Login via Keycloak'
                            )}
                        </button>
                    </div>

                    <div className="login-footer">
                        <p className="demo-hint">
                            Sichere Anmeldung über Keycloak Identity Provider
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;

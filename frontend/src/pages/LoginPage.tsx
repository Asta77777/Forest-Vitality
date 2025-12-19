// Login Page Component
import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks';
import { ROUTES } from '../constants/routes';
import './LoginPage.css';

const LoginPage = () => {
    const navigate = useNavigate();
    const { login, isLoading, error, isAuthenticated } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    // Redirect if already authenticated
    if (isAuthenticated) {
        navigate(ROUTES.DASHBOARD, { replace: true });
        return null;
    }

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        await login({ email, password });
        navigate(ROUTES.DASHBOARD);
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

                    <form className="login-form" onSubmit={handleSubmit}>
                        {error && (
                            <div className="alert alert-error">
                                <span className="alert-icon">⚠️</span>
                                <span>{error}</span>
                            </div>
                        )}

                        <div className="form-group">
                            <label htmlFor="email" className="form-label">E-Mail</label>
                            <input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="ihre@email.de"
                                required
                                autoComplete="email"
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="password" className="form-label">Passwort</label>
                            <input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                required
                                autoComplete="current-password"
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary login-btn"
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <>
                                    <span className="btn-spinner"></span>
                                    Anmelden...
                                </>
                            ) : (
                                'Anmelden'
                            )}
                        </button>
                    </form>

                    <div className="login-footer">
                        <p className="demo-hint">
                            Demo-Account: Beliebige E-Mail & mind. 4 Zeichen Passwort
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;

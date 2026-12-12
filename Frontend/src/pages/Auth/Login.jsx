import React, { useState } from 'react';
import { loginStyles as s } from '../../assets/dummyStyles';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../components/common/Navbar';
import { Link, useNavigate } from 'react-router-dom';
import { HiEye, HiEyeOff } from 'react-icons/hi';

const passwordWrapperStyle = { position: 'relative' };
const passwordInputStyle = { paddingRight: '40px' };
const toggleButtonStyle = {
    position: 'absolute',
    right: '12px',
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: '#6b7280',
    display: 'flex',
    alignItems: 'center',
    padding: 0,
};

const ROLE_REDIRECTS = {
    admin: '/admin-dashboard',
    seller: '/dashboard',
};

const getStoredUser = () => {
    try {
        const raw = localStorage.getItem('user') || sessionStorage.getItem('user');
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
};

const Login = () => {
    const [formData, setFormData] = useState({
        email: '',
        password: '',
    });

    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        if (error) setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isLoading) return;

        setIsLoading(true);
        setError('');

        const cleanEmail = formData.email.trim();

        try {
            const result = await login({
                email: cleanEmail,
                password: formData.password,
            });

            if (result?.success) {
                const loggedInUser = result.user || getStoredUser();
                const targetPath = ROLE_REDIRECTS[loggedInUser?.role] || '/';
                navigate(targetPath, { replace: true });
            } else {
                setError(result?.message || 'Invalid email or password.');
            }
        } catch (err) {
            setError(err?.message || 'Unable to sign in. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className={s.pageContainer}>
            <Navbar />
            <div className={s.containerCenter}>
                <div className={s.card}>
                    <h2 className={s.title}>Welcome Back</h2>
                    <p className={s.subtitle}>Please enter your details to sign in.</p>
                    {error && <div className={s.errorAlert}>{error}</div>}

                    <form onSubmit={handleSubmit} className={s.form}>
                        <div>
                            <label htmlFor="login-email" className={s.label}>
                                Email Address
                            </label>
                            <input
                                id="login-email"
                                type="email"
                                name="email"
                                placeholder="name@company.com"
                                value={formData.email}
                                onChange={handleChange}
                                autoComplete="email"
                                required
                                className={s.input}
                            />
                        </div>

                        <div>
                            <div className={s.passwordHeader}>
                                <label htmlFor="login-password" className={s.label}>
                                    Password
                                </label>
                                <Link to="/forgot-password" className={s.forgotLink}>
                                    Forgot Password
                                </Link>
                            </div>
                            <div style={passwordWrapperStyle}>
                                <input
                                    id="login-password"
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    placeholder="**********"
                                    value={formData.password}
                                    onChange={handleChange}
                                    autoComplete="current-password"
                                    required
                                    className={s.input}
                                    style={passwordInputStyle}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    style={toggleButtonStyle}
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                >
                                    {showPassword ? <HiEyeOff size={20} /> : <HiEye size={20} />}
                                </button>
                            </div>
                        </div>

                        <button
                            className={s.submitButton}
                            type="submit"
                            disabled={isLoading}
                        >
                            {isLoading ? 'Signing In...' : 'Sign In'}
                        </button>
                    </form>

                    <p className={s.footerText}>
                        Don&apos;t have an account?{' '}
                        <Link to="/register" className={s.registerLink}>
                            Create an Account
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;
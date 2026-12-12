import React, { useEffect, useRef, useState } from 'react';
import { resetPasswordStyles as s } from '../../assets/dummyStyles';
import Navbar from '../../components/common/Navbar';
import { Link, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import API_URL from '../../config';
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

const ResetPassword = () => {
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const navigate = useNavigate();
    const { token } = useParams();
    const redirectTimerRef = useRef(null);

    useEffect(() => {
        return () => {
            if (redirectTimerRef.current) {
                clearTimeout(redirectTimerRef.current);
            }
        };
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isLoading) return;

        if (!token) {
            setError('Reset token is missing or invalid.');
            return;
        }

        if (password !== confirmPassword) {
            setError('Passwords do not match!');
            return;
        }

        setIsLoading(true);
        setError('');
        setSuccess('');

        try {
            const res = await axios.post(`${API_URL}/api/auth/reset-password/${token}`, {
                password,
            });

            if (res.data?.success) {
                setSuccess('Password has been set successfully! Redirecting to login...');
                redirectTimerRef.current = setTimeout(() => {
                    navigate('/login', { replace: true });
                }, 2000);
            } else {
                setError(res.data?.message || 'Unable to reset password.');
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Password reset failed. Token may be invalid or expired.'
            );
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className={s.container}>
            <Navbar />
            <div className={s.centerWrapper}>
                <div className={s.formCard}>
                    <h2 className={s.title}>Reset Password</h2>
                    <p className={s.subtitle}>Create a new password for your account</p>

                    {error && <div className={s.errorMessage}>{error}</div>}
                    {success && <div className={s.successMessage}>{success}</div>}

                    <form onSubmit={handleSubmit} className={s.form}>
                        <div>
                            <label htmlFor="reset-password" className={s.label}>
                                New Password
                            </label>
                            <div style={passwordWrapperStyle}>
                                <input
                                    id="reset-password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => {
                                        setPassword(e.target.value);
                                        if (error) setError('');
                                    }}
                                    placeholder="*******"
                                    autoComplete="new-password"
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

                        <div>
                            <label htmlFor="reset-confirm-password" className={s.label}>
                                Confirm New Password
                            </label>
                            <div style={passwordWrapperStyle}>
                                <input
                                    id="reset-confirm-password"
                                    type={showConfirmPassword ? 'text' : 'password'}
                                    value={confirmPassword}
                                    onChange={(e) => {
                                        setConfirmPassword(e.target.value);
                                        if (error) setError('');
                                    }}
                                    placeholder="*******"
                                    autoComplete="new-password"
                                    required
                                    className={s.input}
                                    style={passwordInputStyle}
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                                    style={toggleButtonStyle}
                                    aria-label={
                                        showConfirmPassword
                                            ? 'Hide confirm password'
                                            : 'Show confirm password'
                                    }
                                >
                                    {showConfirmPassword ? (
                                        <HiEyeOff size={20} />
                                    ) : (
                                        <HiEye size={20} />
                                    )}
                                </button>
                            </div>
                        </div>

                        <button
                            className={s.submitButton}
                            type="submit"
                            disabled={isLoading || Boolean(success)}
                        >
                            {isLoading ? 'Resetting...' : 'Reset Password'}
                        </button>
                    </form>

                    <p className={s.footerText}>
                        Back to{' '}
                        <Link to="/login" className={s.link}>
                            Login
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default ResetPassword;
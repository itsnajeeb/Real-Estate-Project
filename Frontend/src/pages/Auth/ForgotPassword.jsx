import React, { useState } from 'react';
import { forgotPasswordStyles as s } from '../../assets/dummyStyles';
import Navbar from '../../components/common/Navbar';
import { Link } from 'react-router-dom';
import axios from 'axios';
import API_URL from '../../config';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleChange = (e) => {
        setEmail(e.target.value);
        if (error) setError('');
        if (success) setSuccess('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isLoading) return;

        const cleanEmail = email.trim();
        if (!cleanEmail) {
            setError('Please enter your email address.');
            return;
        }

        setIsLoading(true);
        setError('');
        setSuccess('');

        try {
            const res = await axios.post(`${API_URL}/api/auth/forgot-password`, {
                email: cleanEmail,
            });

            if (res.data?.success !== false) {
                setSuccess(
                    res.data?.message ||
                        'Password reset instructions have been sent to your email.'
                );
                setEmail('');
            } else {
                setError(res.data?.message || 'Unable to send reset link.');
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    'Failed to send reset request. Please try again.'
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
                    <h2 className={s.title}>Forgot Password</h2>
                    <p className={s.subtitle}>
                        Enter your registered email to receive password reset instructions.
                    </p>

                    {error && <div className={s.errorMessage}>{error}</div>}
                    {success && <div className={s.successMessage}>{success}</div>}

                    <form onSubmit={handleSubmit} className={s.form}>
                        <div>
                            <label htmlFor="forgot-email" className={s.label}>
                                Email Address
                            </label>
                            <input
                                id="forgot-email"
                                type="email"
                                name="email"
                                placeholder="name@company.com"
                                value={email}
                                onChange={handleChange}
                                autoComplete="email"
                                required
                                className={s.input}
                            />
                        </div>

                        <button
                            type="submit"
                            className={s.submitButton}
                            disabled={isLoading}
                        >
                            {isLoading ? 'Sending...' : 'Send Reset Link'}
                        </button>
                    </form>

                    <p className={s.footerText}>
                        Remembered your password?{' '}
                        <Link to="/login" className={s.link}>
                            Back to Sign In
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default ForgotPassword;
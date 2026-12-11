import React, { useEffect, useRef, useState } from 'react';
import { verifyEmailStyles as s } from '../../assets/dummyStyles';
import Navbar from '../../components/common/Navbar';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import API_URL from '../../config';

const VerifyEmail = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const emailFromState = location.state?.email || '';
    const [email, setEmail] = useState(emailFromState);
    const [code, setCode] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const redirectTimerRef = useRef(null);

    useEffect(() => {
        return () => {
            if (redirectTimerRef.current) {
                clearTimeout(redirectTimerRef.current);
            }
        };
    }, []);

    const handleCodeChange = (e) => {
        const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 6);
        setCode(digitsOnly);
        if (error) setError('');
    };

    const handleEmailChange = (e) => {
        setEmail(e.target.value);
        if (error) setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isLoading) return;

        const cleanEmail = email.trim();
        const cleanCode = code.trim();

        if (!cleanEmail || cleanCode.length !== 6) {
            setError('Please enter a valid email and 6-digit verification code.');
            return;
        }

        setIsLoading(true);
        setError('');
        setSuccess('');

        try {
            const res = await axios.post(`${API_URL}/api/auth/verify-email`, {
                email: cleanEmail,
                code: cleanCode,
            });

            if (res.data?.success) {
                setSuccess('Email verified successfully! Redirecting to login...');
                redirectTimerRef.current = setTimeout(() => {
                    navigate('/login', { replace: true });
                }, 2000);
            } else {
                setError(res.data?.message || 'Verification failed. Please try again.');
            }
        } catch (err) {
            setError(
                err.response?.data?.message || 'Verification failed. Please try again.'
            );
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className={s.pageContainer}>
            <Navbar />
            <div className={s.containerCenter}>
                <div className={s.card}>
                    <h2 className={s.title}>Verify Your Email</h2>
                    <p className={s.subtitle}>Enter the 6-digit code sent to your email</p>

                    {error && <div className={s.errorAlert}>{error}</div>}
                    {success && <div className={s.successAlert}>{success}</div>}

                    <form onSubmit={handleSubmit} className={s.form}>
                        {!emailFromState && (
                            <div>
                                <label htmlFor="verify-email" className={s.label}>
                                    Email Address
                                </label>
                                <input
                                    id="verify-email"
                                    type="email"
                                    value={email}
                                    onChange={handleEmailChange}
                                    placeholder="name@company.com"
                                    autoComplete="email"
                                    required
                                    className={s.input}
                                />
                            </div>
                        )}

                        <div>
                            <label htmlFor="verify-code" className={s.label}>
                                Verification Code
                            </label>
                            <input
                                id="verify-code"
                                type="text"
                                inputMode="numeric"
                                autoComplete="one-time-code"
                                maxLength={6}
                                placeholder="123123"
                                value={code}
                                onChange={handleCodeChange}
                                required
                                className={s.codeInput}
                            />
                        </div>

                        <button
                            className={s.submitButton}
                            type="submit"
                            disabled={isLoading || Boolean(success)}
                        >
                            {isLoading ? 'Verifying...' : 'Verify Email'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default VerifyEmail;
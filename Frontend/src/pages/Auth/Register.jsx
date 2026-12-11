import React, { useEffect, useRef, useState } from 'react';
import { registerStyles as s } from '../../assets/dummyStyles';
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

const Register = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'buyer',
    });

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const { register } = useAuth();
    const navigate = useNavigate();
    const redirectTimerRef = useRef(null);

    useEffect(() => {
        return () => {
            if (redirectTimerRef.current) {
                clearTimeout(redirectTimerRef.current);
            }
        };
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        if (error) setError('');
        if (success) setSuccess('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isLoading) return;

        setIsLoading(true);
        setError('');
        setSuccess('');

        const payload = {
            ...formData,
            name: formData.name.trim(),
            email: formData.email.trim(),
        };

        try {
            const result = await register(payload);

            if (result?.success) {
                setSuccess('Registered successfully! Redirecting to verification...');
                redirectTimerRef.current = setTimeout(() => {
                    navigate('/verify-email', { state: { email: payload.email } });
                }, 1500);
            } else {
                setError(result?.message || 'Registration failed. Please try again.');
            }
        } catch (err) {
            setError('Something went wrong. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className={s.pageWrapper}>
            <Navbar />
            <div className={s.container}>
                <div className={s.formCard}>
                    <h2 className={s.heading}>Create Account</h2>
                    <p className={s.subheading}>
                        Join our community to find or list properties
                    </p>

                    {error && <div className={s.errorMessage}>{error}</div>}
                    {success && <div className={s.successMessage}>{success}</div>}

                    <form className={s.form} onSubmit={handleSubmit}>
                        <div>
                            <label htmlFor="register-name" className={s.label}>
                                Full Name
                            </label>
                            <input
                                id="register-name"
                                type="text"
                                name="name"
                                placeholder="John Doe"
                                value={formData.name}
                                onChange={handleChange}
                                required
                                className={s.input}
                            />
                        </div>

                        <div>
                            <label htmlFor="register-email" className={s.label}>
                                Email Address
                            </label>
                            <input
                                id="register-email"
                                type="email"
                                name="email"
                                placeholder="name@company.com"
                                value={formData.email}
                                onChange={handleChange}
                                required
                                className={s.input}
                            />
                        </div>

                        <div>
                            <label htmlFor="register-password" className={s.label}>
                                Password
                            </label>
                            <div style={passwordWrapperStyle}>
                                <input
                                    id="register-password"
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    placeholder="********"
                                    value={formData.password}
                                    onChange={handleChange}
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
                            <span className="block mb-3 font-medium">Select Role</span>
                            <div className={s.roleContainer}>
                                <label
                                    className={`${s.roleLabelBase} ${
                                        formData.role === 'buyer'
                                            ? s.roleLabelActive
                                            : s.roleLabelInactive
                                    }`}
                                >
                                    <input
                                        type="radio"
                                        name="role"
                                        value="buyer"
                                        checked={formData.role === 'buyer'}
                                        onChange={handleChange}
                                        className={s.hiddenRadio}
                                    />
                                    Buyer
                                </label>
                                <label
                                    className={`${s.roleLabelBase} ${
                                        formData.role === 'seller'
                                            ? s.roleLabelActive
                                            : s.roleLabelInactive
                                    }`}
                                >
                                    <input
                                        type="radio"
                                        name="role"
                                        value="seller"
                                        checked={formData.role === 'seller'}
                                        onChange={handleChange}
                                        className={s.hiddenRadio}
                                    />
                                    Seller
                                </label>
                            </div>
                        </div>

                        <button type="submit" className={s.submitButton} disabled={isLoading}>
                            {isLoading ? 'Creating Account...' : 'Create Account'}
                        </button>
                    </form>

                    <p className={s.footerText}>
                        Already have an account{' '}
                        <Link to="/login" className={s.loginLink}>
                            Sign in here
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Register;
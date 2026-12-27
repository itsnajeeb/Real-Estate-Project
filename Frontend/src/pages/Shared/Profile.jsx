import React, { useEffect, useState } from 'react';
import { profileStyles as s } from '../../assets/dummyStyles';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../components/common/Navbar';
import axios from 'axios';
import API_URL from '../../config';
import {
    HiCheck,
    HiOutlineLocationMarker,
    HiOutlineMail,
    HiOutlinePhone,
    HiOutlineUser,
    HiX,
} from 'react-icons/hi';

const getInitialFormData = (user) => ({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
});

const Profile = () => {
    const { user, setUser, token } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [removeProfilePic, setRemoveProfilePic] = useState(false);
    const [formData, setFormData] = useState(() => getInitialFormData(user));

    useEffect(() => {
        if (!isEditing) {
            setFormData(getInitialFormData(user));
        }
    }, [user, isEditing]);

    useEffect(() => {
        return () => {
            if (imagePreview) {
                URL.revokeObjectURL(imagePreview);
            }
        };
    }, [imagePreview]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        if (error) setError(null);

        if (name === 'phone') {
            const numericValue = value.replace(/\D/g, '').slice(0, 10);
            setFormData((prev) => ({ ...prev, phone: numericValue }));
        } else {
            setFormData((prev) => ({ ...prev, [name]: value }));
        }
    };

    const handleImageChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (imagePreview) {
            URL.revokeObjectURL(imagePreview);
        }

        setImageFile(file);
        setImagePreview(URL.createObjectURL(file));
        setRemoveProfilePic(false);
        if (error) setError(null);
    };

    const handleRemoveImage = () => {
        if (imagePreview) {
            URL.revokeObjectURL(imagePreview);
        }
        setImagePreview(null);
        setImageFile(null);
        if (user?.profilePic) {
            setRemoveProfilePic(true);
        }
    };

    const handleCancelEdit = () => {
        if (imagePreview) {
            URL.revokeObjectURL(imagePreview);
        }
        setIsEditing(false);
        setError(null);
        setImagePreview(null);
        setImageFile(null);
        setRemoveProfilePic(false);
        setFormData(getInitialFormData(user));
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        if (loading) return;

        setLoading(true);
        setError(null);

        try {
            const data = new FormData();
            data.append('name', formData.name.trim());
            data.append('phone', formData.phone.trim());
            data.append('address', formData.address.trim());

            if (imageFile) {
                data.append('profilePic', imageFile);
            }
            if (removeProfilePic) {
                data.append('removeProfilePic', 'true');
            }

            const res = await axios.put(`${API_URL}/api/user/profile`, data, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (res?.data?.success) {
                const updatedUser = res.data.user;
                setUser(updatedUser);
                localStorage.setItem('user', JSON.stringify(updatedUser));
                if (imagePreview) {
                    URL.revokeObjectURL(imagePreview);
                }
                setIsEditing(false);
                setImageFile(null);
                setImagePreview(null);
                setRemoveProfilePic(false);
            } else {
                setError(res?.data?.message || 'Failed to update profile');
            }
        } catch (err) {
            setError(err?.response?.data?.message || 'Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    const hasVisibleAvatar = Boolean(imagePreview) || (!removeProfilePic && Boolean(user?.profilePic));

    return (
        <div className={s.containerWrapper(user?.role)}>
            {user?.role !== 'seller' && <Navbar />}
            <div className={s.mainContainer(user?.role)}>
                <header className={s.header}>
                    <h1 className={s.pageTitle}>Personal Profile</h1>
                    <p className={s.pageSubtitle}>
                        Manage your personal information and account settings.
                    </p>
                </header>

                <div className={s.card}>
                    <div className={s.profileHeader}>
                        <div className={s.avatarSection}>
                            <div className={s.avatarWrapper}>
                                {imagePreview ? (
                                    <img
                                        src={imagePreview}
                                        alt="Profile preview"
                                        className={s.avatarImage}
                                    />
                                ) : !removeProfilePic && user?.profilePic ? (
                                    <img
                                        src={user.profilePic}
                                        alt={user?.name || 'Profile picture'}
                                        className={s.avatarImage}
                                    />
                                ) : (
                                    <span className={s.avatarPlaceholder}>
                                        {user?.name?.[0]?.toUpperCase() || ''}
                                    </span>
                                )}
                            </div>

                            {isEditing && (
                                <>
                                    <label className={s.uploadButton} title="Upload Profile Picture">
                                        <input
                                            type="file"
                                            onChange={handleImageChange}
                                            className="hidden"
                                            accept="image/*"
                                        />
                                        <HiOutlineUser size={20} />
                                    </label>
                                    {hasVisibleAvatar && (
                                        <button
                                            type="button"
                                            onClick={handleRemoveImage}
                                            className={s.removeButton}
                                            title="Remove Profile Picture"
                                        >
                                            <HiX size={20} />
                                        </button>
                                    )}
                                </>
                            )}
                        </div>
                        <div>
                            <h2 className={s.userName}>{user?.name}</h2>
                            <span className={s.roleBadge}>{user?.role?.toUpperCase()}</span>
                        </div>
                    </div>

                    {error && <div className={s.errorMessage}>{error}</div>}

                    {isEditing ? (
                        <form onSubmit={handleUpdate} className={s.editForm}>
                            <div>
                                <label htmlFor="profile-name" className={s.label}>
                                    Full Name
                                </label>
                                <input
                                    id="profile-name"
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    className={s.input}
                                    required
                                />
                            </div>
                            <div>
                                <label htmlFor="profile-phone" className={s.label}>
                                    Phone
                                </label>
                                <input
                                    id="profile-phone"
                                    type="tel"
                                    name="phone"
                                    value={formData.phone}
                                    maxLength={10}
                                    pattern="\d{10}"
                                    placeholder="Enter your 10-digit phone number"
                                    onChange={handleInputChange}
                                    className={s.input}
                                    required
                                />
                            </div>
                            <div>
                                <label htmlFor="profile-address" className={s.label}>
                                    Address
                                </label>
                                <textarea
                                    id="profile-address"
                                    name="address"
                                    value={formData.address}
                                    onChange={handleInputChange}
                                    className={s.textarea}
                                    placeholder="Enter your full address"
                                />
                            </div>
                            <div className={s.formActions}>
                                <button
                                    className={s.saveButton}
                                    type="submit"
                                    disabled={loading}
                                >
                                    <HiCheck size={20} />
                                    {loading ? 'Saving...' : 'Save Changes'}
                                </button>

                                <button
                                    type="button"
                                    onClick={handleCancelEdit}
                                    disabled={loading}
                                >
                                    <HiX size={20} /> Cancel
                                </button>
                            </div>
                        </form>
                    ) : (
                        <div className={s.infoSection}>
                            <div className={s.infoItem}>
                                <div className={s.infoIcon}>
                                    <HiOutlineMail size={24} />
                                </div>
                                <div>
                                    <div className={s.infoLabel}>Email Address</div>
                                    <div className={s.infoValue}>{user?.email}</div>
                                </div>
                            </div>
                            <div className={s.infoItem}>
                                <div className={s.infoIcon}>
                                    <HiOutlinePhone size={24} />
                                </div>
                                <div>
                                    <div className={s.infoLabel}>Phone Number</div>
                                    <div className={s.infoValue}>
                                        {user?.phone || 'Not Provided'}
                                    </div>
                                </div>
                            </div>

                            <div className={s.infoItem}>
                                <div className={s.infoIcon}>
                                    <HiOutlineLocationMarker size={24} />
                                </div>
                                <div>
                                    <div className={s.infoLabel}>Location/Address</div>
                                    <div className={s.infoValue}>
                                        {user?.address || 'Not Provided'}
                                    </div>
                                </div>
                            </div>
                            <div className={s.editButtonWrapper}>
                                <button
                                    type="button"
                                    onClick={() => setIsEditing(true)}
                                    className={s.editProfileButton}
                                >
                                    Edit Profile Details
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Profile;
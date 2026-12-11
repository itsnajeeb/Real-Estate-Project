import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { propertyDetailsStyles as s } from '../../assets/dummyStyles';
import Navbar from '../../components/common/Navbar';
import { useAuth } from '../../context/AuthContext';
import { Link, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import API_URL from '../../config';
import {
    HiBadgeCheck,
    HiCalendar,
    HiChatAlt,
    HiChevronLeft,
    HiChevronRight,
    HiCollection,
    HiHeart,
    HiLocationMarker,
    HiOutlineHeart,
    HiOutlineHome,
    HiOutlineUserGroup,
    HiOutlineViewGrid,
    HiX,
} from 'react-icons/hi';
import PropertyCard from '../../components/common/PropertyCard';

const PropertyDetails = () => {
    const { id } = useParams();
    const { user, token } = useAuth();
    const navigate = useNavigate();

    const [property, setProperty] = useState(null);
    const [similarProperties, setSimilarProperties] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [inquiry, setInquiry] = useState({
        name: '',
        email: '',
        phone: '',
        message: '',
    });
    const [inquiryStatus, setInquiryStatus] = useState({
        loading: false,
        success: false,
        error: null,
    });
    const [isInWishlist, setIsInWishlist] = useState(false);
    const [wishlistLoading, setWishlistLoading] = useState(false);
    const [chatLoading, setChatLoading] = useState(false);
    const [lightboxIndex, setLightboxIndex] = useState(null);

    const authHeaders = useMemo(
        () => (token ? { Authorization: `Bearer ${token}` } : {}),
        [token]
    );

    useEffect(() => {
        const controller = new AbortController();

        const fetchDetails = async () => {
            try {
                setLoading(true);
                setError(null);

                const requests = [
                    axios.get(`${API_URL}/api/property/${id}`, {
                        headers: authHeaders,
                        signal: controller.signal,
                    }),
                ];

                const shouldCheckWishlist = Boolean(user && token && user.role === 'buyer');
                if (shouldCheckWishlist) {
                    requests.push(
                        axios.get(`${API_URL}/api/wishlist`, {
                            headers: authHeaders,
                            signal: controller.signal,
                        })
                    );
                } else {
                    setIsInWishlist(false);
                }

                const [propRes, wishRes] = await Promise.all(requests);

                setProperty(propRes.data.property);
                setSimilarProperties(propRes.data.similarProperties || []);

                if (shouldCheckWishlist && wishRes) {
                    const list = Array.isArray(wishRes.data)
                        ? wishRes.data
                        : wishRes.data.wishlist || [];
                    const found = list.some((item) => (item.property?._id || item.property) === id);
                    setIsInWishlist(found);
                }
            } catch (err) {
                if (axios.isCancel(err)) return;
                setError('Failed to load property details.');
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchDetails();
        return () => controller.abort();
    }, [id, user?.role, token, authHeaders]);

    const handleWishlistToggle = useCallback(async () => {
        if (!user || !token) return navigate('/login');
        if (wishlistLoading) return;

        setWishlistLoading(true);
        try {
            if (isInWishlist) {
                await axios.delete(`${API_URL}/api/wishlist/${id}`, {
                    headers: authHeaders,
                });
                setIsInWishlist(false);
            } else {
                await axios.post(
                    `${API_URL}/api/wishlist/${id}`,
                    {},
                    { headers: authHeaders }
                );
                setIsInWishlist(true);
            }
        } catch (err) {
            alert('Failed to update wishlist');
        } finally {
            setWishlistLoading(false);
        }
    }, [user, token, wishlistLoading, isInWishlist, id, authHeaders, navigate]);

    const handleInquirySubmit = async (e) => {
        e.preventDefault();
        if (!user || !token) return navigate('/login');
        if (user.role !== 'buyer') return alert('Only Buyer Can Send Inquiry');

        const trimmedMessage = inquiry.message.trim();
        if (!trimmedMessage) return;

        setInquiryStatus({ loading: true, success: false, error: null });
        try {
            await axios.post(
                `${API_URL}/api/inquiry`,
                {
                    propertyId: id,
                    message: trimmedMessage,
                },
                { headers: authHeaders }
            );
            setInquiryStatus({ loading: false, success: true, error: null });
            setInquiry((prev) => ({ ...prev, message: '' }));
        } catch (err) {
            setInquiryStatus({
                loading: false,
                success: false,
                error: err.response?.data?.message || 'Failed to send inquiry',
            });
        }
    };

    const handleChatStart = async () => {
        if (!user || !token) return navigate('/login');
        if (user.role !== 'buyer') return alert('Only Buyer Can Chat with Seller');
        if (!property?.seller?._id || chatLoading) return;

        setChatLoading(true);
        try {
            const res = await axios.post(
                `${API_URL}/api/chat/start`,
                {
                    propertyId: id,
                    sellerId: property.seller._id,
                },
                { headers: authHeaders }
            );

            const chat = res.data;
            await axios.post(
                `${API_URL}/api/chat/send`,
                {
                    chatId: chat._id,
                    text: `Context: Interested in property "${property.title}"`,
                    image: property.images?.[0] || null,
                },
                { headers: authHeaders }
            );

            navigate('/chat-message', { state: { chat } });
        } catch (err) {
            console.error('Error Starting Chat:', err);
            alert('Failed to start chat');
        } finally {
            setChatLoading(false);
        }
    };

    const images = property?.images || [];
    const imageCount = images.length;

    const formattedPrice = useMemo(() => {
        if (!property) return '';
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0,
        }).format(Number(property.price) || 0);
    }, [property]);

    const openLightbox = useCallback((index) => setLightboxIndex(index), []);
    const closeLightbox = useCallback(() => setLightboxIndex(null), []);
    const nextImage = useCallback(() => {
        if (!imageCount) return;
        setLightboxIndex((prev) => (prev + 1) % imageCount);
    }, [imageCount]);
    const prevImage = useCallback(() => {
        if (!imageCount) return;
        setLightboxIndex((prev) => (prev - 1 + imageCount) % imageCount);
    }, [imageCount]);

    if (loading) {
        return (
            <div className="loader-full-page">
                <div className="loader" />
            </div>
        );
    }

    if (error || !property) {
        return (
            <div className="container" style={{ padding: '4rem', textAlign: 'center' }}>
                {error || 'Property not found'}
            </div>
        );
    }

    const isRent = property.status?.toLowerCase() === 'rent';
    const securityDeposit = property.securityDeposit ?? property.securityDeposite ?? 0;
    const maintenance = property.maintenance ?? 0;

    return (
        <div className={s.pageContainer}>
            <Navbar />
            <main className={s.mainContainer}>
                <nav className={s.breadcrumbs}>
                    <Link to="/" className={s.breadcrumbLink}>
                        Home
                    </Link>
                    <HiChevronRight />
                    <Link to="/properties" className={s.breadcrumbLink}>
                        Listings
                    </Link>
                    <HiChevronRight />
                    <span className={s.breadcrumbCurrent}>{property.title}</span>
                </nav>

                {imageCount > 0 && (
                    <div className={s.galleryContainer}>
                        <div
                            className={s.galleryGrid}
                            style={{
                                gridTemplateColumns:
                                    imageCount > 1 ? 'repeat(4, 1fr)' : '1fr',
                                gridTemplateRows:
                                    imageCount > 1 ? 'repeat(2, 180px)' : '400px',
                            }}
                        >
                            <div
                                className={s.galleryMainItem(imageCount > 1)}
                                onClick={() => openLightbox(0)}
                            >
                                <img
                                    src={images[0]}
                                    alt={property.title || 'Property Image'}
                                    className={s.galleryImage}
                                />
                            </div>

                            {images.slice(1, 5).map((img, idx) => (
                                <div
                                    key={img || idx}
                                    className={s.gallerySideItem}
                                    onClick={() => openLightbox(idx + 1)}
                                >
                                    <img
                                        src={img}
                                        className={s.galleryImage}
                                        alt={`${property.title} view ${idx + 2}`}
                                        loading="lazy"
                                    />
                                    {idx === 3 && imageCount > 5 && (
                                        <div className={s.galleryMoreOverlay}>
                                            +{imageCount - 5}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>

                        <div className={s.mobileSliderContainer}>
                            <div className={s.mobileSliderTrack}>
                                {images.map((img, idx) => (
                                    <div
                                        key={img || idx}
                                        className={s.mobileSlide}
                                        onClick={() => openLightbox(idx)}
                                    >
                                        <img
                                            src={img}
                                            alt={`${property.title} slide ${idx + 1}`}
                                            className={s.mobileSlideImage}
                                            loading={idx === 0 ? 'eager' : 'lazy'}
                                        />
                                        <div className={s.mobileSlideCounter}>
                                            {idx + 1} / {imageCount}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {lightboxIndex !== null && imageCount > 0 && (
                    <div className={s.lightboxOverlay} onClick={closeLightbox}>
                        <button
                            type="button"
                            onClick={closeLightbox}
                            className={s.lightboxCloseBtn}
                            aria-label="Close lightbox"
                        >
                            <HiX size={24} className={s.lightboxCloseIcon} />
                        </button>

                        <div onClick={(e) => e.stopPropagation()} className={s.lightboxContent}>
                            <img
                                src={images[lightboxIndex]}
                                alt={`${property.title} enlarged`}
                                className={s.lightboxImage}
                            />
                            {imageCount > 1 && (
                                <>
                                    <button
                                        type="button"
                                        onClick={prevImage}
                                        className={s.lightboxPrevBtn}
                                        aria-label="Previous image"
                                    >
                                        <HiChevronLeft size={30} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={nextImage}
                                        className={s.lightboxNextBtn || s.lightboxPrevBtn}
                                        aria-label="Next image"
                                    >
                                        <HiChevronRight size={30} />
                                    </button>
                                </>
                            )}

                            <div className={s.lightboxCounter}>
                                {lightboxIndex + 1} / {imageCount}
                            </div>
                        </div>
                    </div>
                )}

                <div className={s.detailsLayout}>
                    <div className={s.infoColumn}>
                        <div className={s.infoHeader}>
                            <div className={s.titleWrapper}>
                                <div className={s.badgeWrapper}>
                                    <span className={s.premiumBadge}>Premium Listing</span>
                                </div>
                                <h1 className={s.propertyTitle}>{property.title}</h1>
                                <p className={s.propertyLocation}>
                                    <HiLocationMarker className={s.locationIcon} />
                                    <span className={s.locationText}>
                                        {property.area}, {property.city}, India
                                    </span>
                                </p>
                            </div>

                            <div className={s.actionButtons}>
                                {(!user || user.role === 'buyer') && (
                                    <button
                                        type="button"
                                        onClick={handleWishlistToggle}
                                        disabled={wishlistLoading}
                                        className={s.wishlistButton(isInWishlist)}
                                        aria-label={
                                            isInWishlist ? 'Remove from wishlist' : 'Add to wishlist'
                                        }
                                    >
                                        {isInWishlist ? (
                                            <HiHeart size={26} fill="#ef4444" />
                                        ) : (
                                            <HiOutlineHeart size={26} />
                                        )}
                                    </button>
                                )}
                            </div>
                        </div>

                        <div className={s.statsGrid}>
                            {[
                                {
                                    label: 'Bedrooms',
                                    value: property.bhk || 0,
                                    icon: HiOutlineHome,
                                },
                                {
                                    label: 'Bathrooms',
                                    value:
                                        property.bathrooms ||
                                        Math.max(1, (parseInt(property.bhk, 10) || 1) - 1),
                                    icon: HiOutlineUserGroup,
                                },
                                {
                                    label: 'Furnishing',
                                    value: property.furnishing || 'N/A',
                                    icon: HiCollection,
                                },
                                {
                                    label: 'Living Area',
                                    value: `${property.areaSize} sqft`,
                                    icon: HiOutlineViewGrid,
                                },
                                {
                                    label: 'Type',
                                    value: property.propertyType,
                                    icon: HiCalendar,
                                },
                            ].map((stat) => {
                                const IconComponent = stat.icon;
                                return (
                                    <div key={stat.label} className={s.statCard}>
                                        {IconComponent && (
                                            <IconComponent size={18} className={s.statIcon} />
                                        )}
                                        <div className={s.statValue}>{stat.value}</div>
                                        <div className={s.statLabel}>{stat.label}</div>
                                    </div>
                                );
                            })}
                        </div>

                        <div className={s.descriptionSection}>
                            <h3 className={s.sectionTitle}>Description</h3>
                            <p className={s.descriptionText}>
                                {property.description ||
                                    'No description available for this property.'}
                            </p>
                        </div>

                        <div className={s.amenitiesSection}>
                            <h3 className={s.sectionTitle}>Amenities</h3>
                            <div className={s.amenitiesGrid}>
                                {(property.amenities?.length
                                    ? property.amenities
                                    : ['Parking', 'Security', 'Water Supply', 'Power Backup']
                                ).map((amn) => (
                                    <div key={amn} className={s.amenityItem}>
                                        <HiBadgeCheck size={18} className={s.amenityIcon} />
                                        <span className={s.amenityText}>{amn}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className={s.sidebarColumn}>
                        <div
                            className={s.priceCard}
                            style={{ background: 'var(--primary)' }}
                        >
                            <div className={s.priceCardLabel}>
                                {isRent ? 'Rental Details' : 'Listing Price'}
                            </div>
                            <div className={s.priceCardValue}>
                                {isRent
                                    ? `₹${Number(property.price || 0).toLocaleString('en-IN')}`
                                    : formattedPrice}
                                {isRent && (
                                    <span className={s.priceCardPeriod}> /month</span>
                                )}
                            </div>

                            {isRent && (
                                <div className={s.rentDetails}>
                                    <div className={s.rentDetailRow}>
                                        <span className={s.rentDetailLabel}>Security Deposit</span>
                                        <span className={s.rentDetailValue}>
                                            ₹ {Number(securityDeposit).toLocaleString('en-IN')}
                                        </span>
                                    </div>

                                    <div className={s.rentDetailRow}>
                                        <span className={s.rentDetailLabel}>Maintenance</span>
                                        <span className={s.rentDetailValue}>
                                            ₹ {Number(maintenance).toLocaleString('en-IN')}/mo
                                        </span>
                                    </div>
                                </div>
                            )}

                            <div className={s.priceCardAvailability}>
                                Available For {isRent ? 'Rent' : 'Sale'}
                            </div>
                        </div>

                        <div className={s.sellerCard}>
                            <div className={s.sellerInfo}>
                                <div className={s.sellerAvatar}>
                                    <img
                                        src={
                                            property.seller?.profilePic ||
                                            `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                                property.seller?.name || 'Seller'
                                            )}&background=0d6e59&color=fff`
                                        }
                                        alt={property.seller?.name || 'Seller'}
                                        className={s.sellerAvatarImage}
                                    />
                                </div>
                                <div className={s.sellerDetails}>
                                    <div className={s.sellerNameLink}>
                                        <h4 className={s.sellerName}>
                                            {property.seller?.name || 'Seller'}
                                        </h4>
                                    </div>
                                    <div className={s.sellerVerifiedBadge}>
                                        <HiBadgeCheck className={s.verifiedIcon} /> Verified Seller
                                    </div>
                                </div>
                            </div>

                            <div className={s.chatButtonWrapper}>
                                <button
                                    type="button"
                                    className={s.chatButton}
                                    onClick={handleChatStart}
                                    disabled={chatLoading}
                                >
                                    <HiChatAlt /> {chatLoading ? 'Starting...' : 'Chat'}
                                </button>
                            </div>

                            <h4 className={s.inquiryFormTitle}>Inquire</h4>
                            <form onSubmit={handleInquirySubmit}>
                                {user?.role === 'buyer' ? (
                                    <>
                                        <textarea
                                            placeholder="Your Message..."
                                            value={inquiry.message}
                                            onChange={(e) =>
                                                setInquiry((prev) => ({
                                                    ...prev,
                                                    message: e.target.value,
                                                }))
                                            }
                                            className={s.inquiryTextarea}
                                            required
                                        />
                                        <button
                                            type="submit"
                                            className={s.inquirySubmitButton}
                                            disabled={inquiryStatus.loading}
                                        >
                                            {inquiryStatus.loading ? 'Sending...' : 'Send Inquiry'}
                                        </button>
                                        {inquiryStatus.success && (
                                            <p className={s.inquirySuccessMessage}>Inquiry sent!</p>
                                        )}
                                        {inquiryStatus.error && (
                                            <p className={s.inquiryErrorMessage || ''}>
                                                {inquiryStatus.error}
                                            </p>
                                        )}
                                    </>
                                ) : (
                                    <div className={s.inquiryDisabledMessage}>
                                        <p className={s.inquiryDisabledText}>
                                            {user
                                                ? 'Only buyers can send inquiries.'
                                                : 'Please login as a buyer to send inquiries.'}
                                        </p>
                                        {!user && (
                                            <Link to="/login" className={s.inquiryLoginButton}>
                                                Login
                                            </Link>
                                        )}
                                    </div>
                                )}
                            </form>
                        </div>
                    </div>
                </div>

                <div className={s.additionalDetails}>
                    <h3 className={s.detailsTitle}>Property Details</h3>
                    <div className={s.detailsGrid}>
                        {[
                            {
                                label: 'Property ID',
                                value: property._id ? property._id.slice(-8).toUpperCase() : 'N/A',
                            },
                            {
                                label: 'Added On',
                                value: property.createdAt
                                    ? new Date(property.createdAt).toLocaleDateString()
                                    : 'N/A',
                            },
                            { label: 'Property Type', value: property.propertyType },
                            { label: 'Status', value: `For ${property.status}` },
                        ].map((detail) => (
                            <div key={detail.label} className={s.detailRow}>
                                <span className={s.detailLabel}>{detail.label}</span>
                                <span className={s.detailValue}>{detail.value}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <section className={s.similarSection}>
                    <div className={s.similarHeader}>
                        <div>
                            <h2 className={s.similarTitle}>Similar Property</h2>
                            <p className={s.similarSubtitle}>
                                Listings you might like in {property.city}
                            </p>
                        </div>

                        <Link to="/properties" className={s.similarAllLink}>
                            All Listings <HiChevronRight />
                        </Link>
                    </div>

                    <div className={s.similarGrid}>
                        {similarProperties.length > 0 ? (
                            similarProperties
                                .slice(0, 3)
                                .map((p) => <PropertyCard key={p._id} property={p} />)
                        ) : (
                            <div className={s.similarEmptyState}>
                                No Similar Properties Found in the location
                            </div>
                        )}
                    </div>
                </section>
            </main>
        </div>
    );
};

export default PropertyDetails;
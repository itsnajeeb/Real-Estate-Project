
import { propertyCardStyles as s } from '../../assets/dummyStyles'
import { useAuth } from '../../context/AuthContext'
import { Link, useNavigate } from 'react-router-dom'

import {
    HiArrowsExpand,
    HiEye,
    HiHeart,
    HiLocationMarker,
    HiOutlineHeart,
    HiOutlineHome,
    HiOutlineUserGroup,
    HiShieldCheck
} from 'react-icons/hi'

const PropertyCard = ({
    property,
    renderActions,
    isWishlisted = false,
    onToggleWishlist
}) => {

    const { user } = useAuth()
    const navigate = useNavigate()

    if (!property) return null

    // Safe image handling
    const propertyImage = property.images?.[0] || '/placeholder-property.jpg'

    // Wishlist click
    const handleWishlistClick = (e) => {
        e.preventDefault()
        e.stopPropagation()

        if (!user) {
            navigate('/login')
            return
        }

        if (onToggleWishlist) {
            onToggleWishlist(property._id)
        }
    }

    // Format price safely
    const formattedPrice = new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
    }).format(Number(property.price) || 0)

    // Correct status badge class
    const statusBadgeClass = s.badgeStatus(property.status)

    return (
        <div className={s.card}>

            <Link to={`/property/${property._id}`} className={s.link}>

                {/* IMAGE SECTION */}
                <div className={s.imageSection}>
                    <img
                        src={propertyImage}
                        alt={property.title || 'Property'}
                        className={s.image}
                        onError={(e) => {
                            e.currentTarget.onerror = null
                            e.currentTarget.src = '/placeholder-property.jpg'
                        }}
                    />

                    {/* TOP BADGES */}
                    <div className={s.topBadges}>

                        <div className={s.badgesLeft}>
                            {renderActions ? (
                                <span className={statusBadgeClass}>
                                    {property.status === 'sale'
                                        ? 'Available'
                                        : property.status}
                                </span>
                            ) : (
                                <span className={s.badgeNew}>
                                    New
                                </span>
                            )}

                            <span className={s.badgeVerified}>
                                <HiShieldCheck size={14} />
                                Verified
                            </span>
                        </div>

                        {(!user || user.role === 'buyer') && (
                            <button
                                type="button"
                                className={s.wishlistButton(isWishlisted)}
                                onClick={handleWishlistClick}
                                aria-label={
                                    isWishlisted
                                        ? 'Remove from wishlist'
                                        : 'Add to wishlist'
                                }
                            >
                                {isWishlisted ? (
                                    <HiHeart size={20} />
                                ) : (
                                    <HiOutlineHeart size={20} />
                                )}
                            </button>
                        )}

                    </div>

                    {/* PRICE */}
                    <div className={s.priceOverlay}>
                        <h3 className={s.price}>
                            {formattedPrice}
                        </h3>
                    </div>
                </div>

                {/* CONTENT */}
                <div className={s.content}>

                    <div className="flex justify-between items-center">
                        <span className={s.propertyType}>
                            {property.propertyType}
                        </span>

                        {property.views !== undefined && (
                            <div className={s.views}>
                                <HiEye size={16} />
                                {property.views}
                            </div>
                        )}
                    </div>

                    <h4 className={s.title}>
                        {property.title}
                    </h4>

                    {/* LOCATION */}
                    <div className={s.location}>
                        <HiLocationMarker className={s.locationIcon} />

                        <span className="whitespace-nowrap overflow-hidden text-ellipsis">
                            {property.area}, {property.city}
                        </span>
                    </div>

                    {/* PROPERTY SPECIFICATIONS */}
                    <div className={s.specsGrid}>

                        {property.propertyType?.toLowerCase() === 'commercial' ? (
                            <>
                                <div className={s.specItem}>
                                    <div className={s.specIcon}>
                                        <HiOutlineHome size={20} />
                                    </div>
                                    <div className={s.specValue}>
                                        {property.status || 'N/A'}
                                    </div>
                                    <div className={s.specLabel}>Type</div>
                                </div>

                                <div className={`${s.specItem} ${s.specDivider}`}>
                                    <div className={s.specIcon}>
                                        <HiArrowsExpand size={20} />
                                    </div>
                                    <div className={s.specValue}>
                                        {property.areaSize || 'N/A'}
                                    </div>
                                    <div className={s.specLabel}>Sq Ft</div>
                                </div>

                                <div className={s.specItem}>
                                    <div className={s.specIcon}>
                                        <HiShieldCheck size={20} />
                                    </div>
                                    <div className={s.specValue}>OK</div>
                                    <div className={s.specLabel}>Legal</div>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className={s.specItem}>
                                    <div className={s.specIcon}>
                                        <HiOutlineHome size={20} />
                                    </div>
                                    <div className={s.specValue}>
                                        {property.bhk || 'N/A'}
                                    </div>
                                    <div className={s.specLabel}>Beds</div>
                                </div>

                                <div className={`${s.specItem} ${s.specDivider}`}>
                                    <div className={s.specIcon}>
                                        <HiOutlineUserGroup size={20} />
                                    </div>
                                    <div className={s.specValue}>
                                        {property.bathrooms ||
                                            Math.max(1, parseInt(property.bhk) - 1 || 0)}
                                    </div>
                                    <div className={s.specLabel}>Baths</div>
                                </div>

                                <div className={s.specItem}>
                                    <div className={s.specIcon}>
                                        <HiArrowsExpand size={20} />
                                    </div>
                                    <div className={s.specValue}>
                                        {property.areaSize || 'N/A'}
                                    </div>
                                    <div className={s.specLabel}>Sq Ft</div>
                                </div>
                            </>
                        )}

                    </div>

                    {/* VIEW DETAILS */}
                    {!renderActions && (
                        <div className={s.viewDetailsBtn}>
                            View Details
                        </div>
                    )}

                </div>
            </Link>

            {/* ADMIN / SELLER ACTIONS */}
            {renderActions && (
                <div
                    onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                    }}
                    onMouseDown={(e) => e.stopPropagation()}
                    className={s.actionsContainer}
                >
                    {renderActions(property)}
                </div>
            )}

        </div>
    )
}

export default PropertyCard

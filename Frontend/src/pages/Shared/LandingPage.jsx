
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { HiCurrencyDollar, HiHome, HiLightningBolt, HiLocationMarker, HiMail, HiOfficeBuilding, HiPhone, HiSearch, HiShieldCheck, HiVideoCamera } from 'react-icons/hi'
import { FaFacebookF, FaHeart, FaInstagram, FaLinkedinIn, FaRegHeart, FaTwitter } from 'react-icons/fa'
import { landingPageStyles as s } from '../../assets/dummyStyles.js'
import Navbar from '../../components/common/Navbar.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import axios from 'axios'
import API_URL from '../../config.js'
import banner from '../../assets/bannerimage.png'
import PropertyCard from '../../components/common/PropertyCard.jsx'
import logo from '../../assets/hexagonlogo1.png'
const LandingPage = () => {


    const navigate = useNavigate()
    const { user, token } = useAuth()

    const [properties, setProperties] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [searchTerm, setSearchTerm] = useState('')
    const [propertyType, setPropertyType] = useState('all')
    const [wishlistedIds, setWishlistedIds] = useState([])
    const [propertyCounts, setPropertyCounts] = useState({
        flat: 0,
        villa: 0,
        penthouse: 0,
        commercial: 0
    })

    const categories = [
        {
            name: "Modern Flats",
            count: propertyCounts.flat || 0,
            icon: <HiOfficeBuilding size={32} />,
            type: "flat",
        },
        {
            name: "Luxury Villas",
            count: propertyCounts.villa || 0,
            icon: <HiHome size={32} />,
            type: "villa",
        },
        {
            name: "Penthouse",
            count: propertyCounts.penthouse || 0,
            icon: <HiOfficeBuilding size={32} />,
            type: "penthouse",
        },
        {
            name: "Commercial",
            count: propertyCounts.commercial || 0,
            icon: <HiOfficeBuilding size={32} />,
            type: "commercial",
        },
    ];
    const features = [
        {
            title: "Verified Trust",
            desc: "Every listing is strictly audited for ownership, condition, and legality.",
            icon: <HiShieldCheck size={24} />,
        },
        {
            title: "Smart Search",
            desc: "Our AI-driven algorithms help you find the best matches based on preferences.",
            icon: <HiLightningBolt size={24} />,
        },
        {
            title: "Best Value",
            desc: "Direct-from-owner listings and zero-commission options to ensure competitive prices.",
            icon: <HiCurrencyDollar size={24} />,
        },
        {
            title: "Virtual Tours",
            desc: "High-definition 3D tours allow you to experience the property from home.",
            icon: <HiVideoCamera size={24} />,
        },
    ];
    // Fetch all properties
    const fetchProperties = async () => {
        try {
            setLoading(true)
            setError(null)

            const res = await axios.get(`${API_URL}/api/property`)

            const propertyList = Array.isArray(res.data)
                ? res.data
                : res.data.properties || []

            setProperties(propertyList)

            // Calculate property counts
            setPropertyCounts({
                flat: propertyList.filter(p =>
                    p.propertyType?.toLowerCase() === 'flat'
                ).length,

                villa: propertyList.filter(p =>
                    p.propertyType?.toLowerCase() === 'villa'
                ).length,

                penthouse: propertyList.filter(p =>
                    p.propertyType?.toLowerCase() === 'penthouse'
                ).length,

                commercial: propertyList.filter(p =>
                    p.propertyType?.toLowerCase() === 'commercial'
                ).length
            })

        } catch (err) {
            console.error('Failed to fetch properties:', err)

            setError(
                err.response?.data?.message ||
                'Unable to load properties. Please try again.'
            )
        } finally {
            setLoading(false)
        }
    }

    // Fetch wishlist
    const fetchWishlist = async () => {
        if (!user || !token) {
            setWishlistedIds([])
            return
        }

        try {
            const res = await axios.get(`${API_URL}/api/wishlist`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })

            const wishlistItems = Array.isArray(res.data)
                ? res.data
                : res.data.wishlist || res.data.items || []

            setWishlistedIds(
                wishlistItems
                    .filter(item => item.property)
                    .map(item => String(item.property._id))
            )

        } catch (err) {
            console.error('Failed to fetch wishlist:', err)
        }
    }

    // Initial API calls
    useEffect(() => {
        fetchProperties()
    }, [])

    useEffect(() => {
        if (user && token) {
            fetchWishlist()
        } else {
            setWishlistedIds([])
        }
    }, [user, token])

    // Search and filter properties
    const filteredProperties = properties.filter(property => {
        const search = searchTerm.trim().toLowerCase()

        const matchesSearch =
            !search ||
            property.city?.toLowerCase().includes(search) ||
            property.area?.toLowerCase().includes(search) ||
            property.title?.toLowerCase().includes(search) ||
            property.pincode?.toString().includes(search)

        const matchesType =
            propertyType === 'all' ||
            property.propertyType?.toLowerCase() === propertyType.toLowerCase()

        return matchesSearch && matchesType
    })

    // Search submit
    const handleSearch = (e) => {
        e.preventDefault()

        const section = document.getElementById('properties-section')

        section?.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        })
    }

    // Toggle wishlist
    const handleToggleWishlist = async (propertyId) => {
        if (!user || !token) {
            navigate('/login')
            return
        }

        if (user.role !== 'buyer') {
            return
        }

        const isWishlisted = wishlistedIds.includes(String(propertyId))

        try {
            if (isWishlisted) {
                await axios.delete(
                    `${API_URL}/api/wishlist/${propertyId}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                )

                setWishlistedIds(prev =>
                    prev.filter(id => id !== String(propertyId))
                )

            } else {
                await axios.post(
                    `${API_URL}/api/wishlist`,
                    { propertyId },
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                )

                setWishlistedIds(prev => [
                    ...prev,
                    String(propertyId)
                ])
            }

        } catch (err) {
            console.error('Wishlist update failed:', err)

            alert(
                err.response?.data?.message ||
                'Unable to update wishlist. Please try again.'
            )
        }
    }

    // Property details
    const handlePropertyDetails = (id) => {
        navigate(`/properties/${id}`)
    }

    return (
        <div className={s.bgMain}>
            <Navbar />

            {/* Hero Section */}
            <section className={s.heroSection}>
                <div className={s.heroContent}>

                    <span className={s.badge}>
                        Trusted by 20,000+ homeowners
                    </span>

                    <h1 className={s.heroTitle}>
                        Find Your{' '}
                        <span className={s.textGradient}>
                            Perfect
                        </span>{' '}
                        Next Chapter.
                    </h1>

                    <p className={s.heroSubtitle}>
                        Experience the most advanced real estate search
                        platform. Discover verified listings, connect
                        with top agents, and find a place you'll love.
                    </p>

                    {/* Search Form */}
                    <form
                        onSubmit={handleSearch}
                        className={s.searchForm} >
                        <div className={s.searchField}>
                            <div className={s.textPrimary}>
                                <HiLocationMarker size={26} />
                            </div>

                            <div className={s.flexCol}>
                                <label className={s.labelSmall}>
                                    Location
                                </label>

                                <input
                                    type="text"
                                    placeholder="Where are you looking?"
                                    value={searchTerm}
                                    onChange={(e) =>
                                        setSearchTerm(e.target.value)
                                    }
                                    className={s.inputTransparent}
                                />
                            </div>
                        </div>

                        <div className={s.searchDivider}></div>
                        <div className={s.searchField}>
                            <div className={s.textPrimary}>
                                <HiHome size={26} />
                            </div>
                            <div className={s.flexCol}>
                                <label className={s.labelSmall}>Property Type</label>
                                <select
                                    value={propertyType}
                                    onChange={(e) =>
                                        setPropertyType(e.target.value)
                                    }
                                    className={s.inputTransparent}
                                >
                                    <option value="all">All Properties</option>
                                    <option value="flat">Flat</option>
                                    <option value="villa">Villa</option>
                                    <option value="penthouse">Apartment</option>
                                    <option value="commercial">Commercial</option>
                                    <option value="apartment">Apartment</option>
                                </select>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className={s.searchButton}
                        >
                            <HiSearch size={26} /> Search
                        </button>
                    </form>

                    {/* Property Counts */}
                    <div className={s.statsContainer}>
                        <div className={s.statItemFlex}>
                            <h3 className={s.statNumber}>12K+</h3>
                            <p className={s.statLabel}>Ready Properties</p>
                        </div>

                        <div className={s.statItemBorder}>
                            <h3 className={s.statNumber}>500+</h3>
                            <p className={s.statLabel}>Agent Network</p>
                        </div>
                        <div className={s.statItemBorder}>
                            <h3 className={s.statNumber}>4.9/5</h3>
                            <p className={s.statLabel}>User Rating</p>
                        </div>
                    </div>
                </div>
                <div className={s.heroImageContainer}>
                    <div className={s.imageWrapper}>
                        <img src={banner} alt="Banner" className={s.heroImage} />
                        <div className={s.verifiedBadge}>
                            <div className={s.badgeIconWrapper}>
                                <HiShieldCheck size={26} className='text-primary' />
                            </div>
                            <div>
                                <h4 className={s.badgeTitle}>Verified Listing</h4>
                                <p className={s.badgeText}>Inspected by our professional team</p>
                            </div>
                            <span className={s.preApproved}>Pre-Approved</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Category Section */}
            <section className={s.categorySection}>
                <div className={s.container}>
                    <div className={s.categoryHeader}>
                        <div className={s.categoryHeaderText}>
                            <h2 className={s.categoryTitle}>Browse by Category</h2>
                            <p className={s.categoryDesc}>
                                Explore curated collections of properties tailored to your specific lifestyle and needs.
                            </p>
                        </div>
                    </div>
                    <div className={s.categoryGrid}>
                        {categories.map((cat) => (
                            <div
                                key={cat.type}
                                className={s.categoryCard}
                                onClick={() => navigate(`/properties?type=${cat.type}`)}
                            >
                                <div className={s.categoryIconWrapper}>
                                    {cat.icon}
                                </div>

                                <h3 className={s.categoryName}>{cat.name}</h3>

                                <p className={s.categoryCount}>
                                    {cat.count.toLocaleString()} Properties
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Feature Section */}
            <section className={s.featuredSection}>
                <div className={s.featuresContainer}>
                    <div className={s.featuresList}>
                        {features.map((f, idx) => (
                            <div key={idx}
                                className={s.featureCard}
                                style={{ animationDelay: `${idx * 0.1}s` }}
                            >
                                <div className={s.featureIconWrapper}>{f.icon}</div>
                                <h3 className={s.featureTitle}>{f.title}</h3>
                                <p className={s.featureDesc}>{f.desc}</p>
                            </div>
                        ))}
                    </div>
                    <div className={s.featuresContent} >
                        <h2 className={s.featuresHeading}>
                            Why RealEstate <br />
                            is the <span className={s.textGradient}>Preferred Choise.</span>
                        </h2>
                        <p className={s.featuresSubtext}>
                            We've reinvented the property search experience from the ground
                            up. By focusing on transparency, technological precision, and
                            user-centric design, we help you find not just a house, but a
                            home.
                        </p>
                        <ul className={s.featuresListItems}>
                            {[
                                "Direct connection with certified agents",
                                "Real-time market valuation data",
                                "Secure document management system",
                                "24/7 Premium customer support",
                            ].map((item, idx) => (
                                <li key={idx} className={s.listItem}>
                                    <HiLightningBolt className='text-primary' /> {item}
                                </li>
                            ))}
                        </ul>
                        <a href="#process" className={s.learnMoreLink}>
                            Learn more about our process &rarr;
                        </a>
                    </div>
                </div>
            </section>

            {/* How it works */}
            <section id='process' className={s.processSection}>
                <div className={s.container}>
                    <div className={s.processHeader}>
                        <span className={s.processBadge}>How It Works</span>
                        <h2 className={s.processTitle}>
                            Our Seamless <span className={s.textGradient}>Process</span>
                        </h2>
                        <p className={s.processSubtitle}>We've simplified the journery of finding your dream home into three clear, stress-free step.
                        </p>
                    </div>

                    <div className={s.processGrid}>
                        {[
                            {
                                step: "01",
                                title: "Smart Search",
                                desc: "Leverage our AI-driven Smart Search algorithms to find the best property matches tailored to your specific preferences.",
                                icon: <HiLightningBolt size={32} />,
                            },
                            {
                                step: "02",
                                title: "Virtual Tours",
                                desc: "Experience your future home from anywhere with our high-definition 3D virtual tours and immersive walkthroughs.",
                                icon: <HiVideoCamera size={32} />,
                            },
                            {
                                step: "03",
                                title: "Verified Trust",
                                desc: "Every listing is strictly audited for ownership and condition, ensuring your peace of mind and a secure transaction.",
                                icon: <HiShieldCheck size={32} />,
                            },
                        ].map((p, idx) => (
                            <div key={idx} className={s.processCard}>
                                <div className={s.stepNumber}>{p.step}</div>
                                <div className={s.processIconWrapper}>{p.icon}</div>
                                <h3 className={s.processCardTitle}>{p.title}</h3>
                                <p className={s.processCardDesc}> {p.desc}</p>

                            </div>
                        ))}
                    </div>
                </div>
            </section >

            {/* Feature Collection */}
            <section className={s.featuredSection}>
                <div className={s.container}>
                    <div className={s.featuredHeader}>
                        <span className={s.featuredBadge}>Handpicked For You</span>
                        <h2 className={s.featureTitle}>Featured Collections</h2>
                        <p className={s.featuredSubtitle}>
                            Discover high-value properties curated by our experts for their exceptional design, location, and investment potential.
                        </p>
                    </div>

                    {loading ? (
                        <div className={s.loadingContainer}>
                            <div className={s.loader}></div>
                        </div>
                    ) : (
                        <div className={s.propertiesGrid} >
                            {properties
                                .filter((p) => p)
                                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                                .slice(0, 6)
                                .map((property) => (
                                    <PropertyCard
                                        key={property._id}
                                        property={property}
                                        isWishlisted={wishlistedIds.includes(String(property._id))}
                                        onToggleWishlist={handleToggleWishlist}
                                    />
                                ))}
                        </div>
                    )}

                    <div className={s.discoverButtonContainer}>
                        <button
                            onClick={() => navigate('/properties')}
                            className={s.discoverButton}>
                            Discover More Properties
                        </button>
                    </div>

                </div>
            </section>

            <footer className={s.footer}>
                <div className={s.container}>
                    <div className={s.footerMainGrid}>
                        <div className={s.footerBrand}>
                            <div className={s.brandLogo}>
                                <div className={s.brandIcon}>RE</div>
                                RealEstate
                            </div>
                            <p className={s.brandDesc}>
                                The most trusted platform for buying, selling, and renting
                                premium real estate globally. We make property hunting seamless.
                            </p>
                            <div className={s.socialIcons}>
                                {[FaFacebookF, FaTwitter, FaInstagram, FaLinkedinIn].map(
                                    (Icon, idx) => (
                                        <a href="#" key={idx} className={s.socialIcon}>
                                            <Icon size={16} />
                                        </a>

                                    ),
                                )}

                            </div>
                        </div>

                        <div>
                            <h4 className={s.footerHeading}>Company</h4>
                            <ul className={s.footerLinks}>
                                <li>
                                    <a href="/" className={s.footerLink}>
                                        Home
                                    </a>
                                </li>
                                <li>
                                    <a href="/properties" className={s.footerLink}>
                                        Property
                                    </a>
                                </li>
                                <li>
                                    <a href="/wishlist" className={s.footerLink}>
                                        Wishlist
                                    </a>
                                </li>
                                <li>
                                    <a href="/contact" className={s.footerLink}>
                                        Contact
                                    </a>
                                </li>
                            </ul>
                        </div>

                        {/* Column 3: Contact Info */}
                        <div>
                            <h4 className={s.footerHeading}>Support</h4>
                            <ul className={s.footerLinks}>
                                <li className={s.contactInfo}>
                                    <HiMail className="text-primary text-xl" />{" "}
                                    contact@reestate.com
                                </li>
                                <li className={s.contactInfo}>
                                    <HiPhone className="text-primary text-xl" /> +91 1234567890
                                </li>
                                <li className={s.contactInfoStart}>
                                    <HiLocationMarker
                                        className={`text-primary ${s.contactIcon}`}
                                    />
                                    123 Business Hub, India
                                </li>
                            </ul>
                        </div>

                        {/* Column 4 */}
                        <div>
                            <h4 className={s.footerHeading}>Newsletter</h4>
                            <p className={s.newsletterDesc}>Subscribe to get the latest listings and market insights directly in your inbox.</p>
                            <div className={s.newsletterInputWrapper}>
                                <input type="email"
                                    placeholder='Enter Your Email'
                                    className={s.newsletterInput}
                                />
                                <button className={s.newsletterButton}>Join</button>
                            </div>
                        </div>
                    </div>

                    {/* Bottom Bar */}
                    <div className={s.bottomBar}>
                        <div className={s.bottomBarFlex}>
                            <p>
                                &copy; {new Date().getFullYear()} RealEstate. All Rights Reserved.
                            </p>
                            <div className={s.footerLegalLinks}>
                                <a href="#" className={s.footerLink}>
                                    Privacy Policy
                                </a>
                                <a href="#" className={s.footerLink}>
                                    Terms of Service
                                </a>
                                <a href="#" className={s.footerLink}>
                                    Cookies Settings
                                </a>
                            </div>
                        </div>
                        <div className={s.designCredit}>
                            <img src={logo} alt="" className={s.designLogo} />
                        </div>
                    </div>
                </div>
            </footer>

        </div >
    )
}

export default LandingPage

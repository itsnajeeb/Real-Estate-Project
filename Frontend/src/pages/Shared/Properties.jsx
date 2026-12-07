import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { propertiesStyles as s } from '../../assets/dummyStyles';
import Navbar from '../../components/common/Navbar';
import { useAuth } from '../../context/AuthContext';
import { HiAdjustments, HiFilter, HiSearch, HiViewGrid, HiViewList, HiX } from 'react-icons/hi';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import API_URL from '../../config';
import PropertyCard from '../../components/common/PropertyCard';

const PROPERTY_TYPES = [
    { label: "Flat/Apartment", value: "flat" },
    { label: "Independent House/Villa", value: "villa" },
    { label: "Penthouse", value: "penthouse" },
    { label: "Commercial", value: "commercial" },
];

const BHK_OPTIONS = ["1", "2", "3", "4", "5+"];

const FURNISHING_OPTIONS = [
    { label: "Furnished", value: "furnished" },
    { label: "Semi-Furnished", value: "semi-furnished" },
    { label: "Unfurnished", value: "unfurnished" },
];

const DEFAULT_FILTERS = {
    city: "",
    propertyType: [],
    bhk: "",
    maxPrice: 100000000,
    amenities: [],
    furnishing: [],
    sort: "latest",
};

const Properties = () => {
    const navigate = useNavigate();
    const { user, token } = useAuth();
    const location = useLocation();

    const [properties, setProperties] = useState([]);
    const [wishlistedSet, setWishlistedSet] = useState(() => new Set());
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [viewMode, setViewMode] = useState("grid");
    const [showMobileFilters, setShowMobileFilters] = useState(false);
    const [filters, setFilters] = useState(DEFAULT_FILTERS);

    const fetchTimer = useRef(null);
    const abortControllerRef = useRef(null);

    // Cleanup timers and pending requests on unmount
    useEffect(() => {
        return () => {
            if (fetchTimer.current) clearTimeout(fetchTimer.current);
            if (abortControllerRef.current) abortControllerRef.current.abort();
        };
    }, []);

    const fetchProperties = useCallback(async (currentFilters) => {
        // Cancel any previous in-flight request to prevent race conditions
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }
        const controller = new AbortController();
        abortControllerRef.current = controller;

        try {
            setLoading(true);
            const params = new URLSearchParams();
            if (currentFilters.city?.trim()) params.append("city", currentFilters.city.trim());
            if (currentFilters.propertyType?.length > 0) {
                params.append("propertyType", currentFilters.propertyType.join(","));
            }
            if (currentFilters.bhk) params.append("bhk", currentFilters.bhk);
            if (currentFilters.maxPrice) params.append("maxPrice", currentFilters.maxPrice);
            if (currentFilters.furnishing?.length > 0) {
                params.append("furnishing", currentFilters.furnishing.join(","));
            }
            if (currentFilters.sort) params.append("sort", currentFilters.sort);

            const res = await axios.get(`${API_URL}/api/property?${params.toString()}`, {
                signal: controller.signal,
            });
            setProperties(res.data.properties || []);
            setError(null);
        } catch (err) {
            if (!axios.isCancel(err)) {
                setError("Failed to load properties. Please try again later.");
            }
        } finally {
            if (!controller.signal.aborted) {
                setLoading(false);
            }
        }
    }, []);

    const fetchWishlist = useCallback(async () => {
        if (!token) return;
        try {
            const res = await axios.get(`${API_URL}/api/wishlist`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const ids = new Set(
                res.data
                    .filter((item) => item.property?._id)
                    .map((item) => String(item.property._id))
            );
            setWishlistedSet(ids);
        } catch (err) {
            console.error("Failed to fetch wishlist:", err);
        }
    }, [token]);

    // Sync URL query params on initial load or URL change
    useEffect(() => {
        const queryParams = new URLSearchParams(location.search);
        const city = queryParams.get("city") || "";
        const type = queryParams.get("type") || "";
        const bhk = queryParams.get("bhk") || "";

        const syncedFilters = {
            ...DEFAULT_FILTERS,
            city,
            propertyType: type ? [type] : [],
            bhk,
        };

        setFilters(syncedFilters);
        fetchProperties(syncedFilters);
    }, [location.search, fetchProperties]);

    // Fetch wishlist separately when user logs in/out
    useEffect(() => {
        if (user) {
            fetchWishlist();
        } else {
            setWishlistedSet(new Set());
        }
    }, [user, fetchWishlist]);

    // Optimistic wishlist toggle with rollback on failure
    const handleToggleWishlist = useCallback(async (propertyId) => {
        if (!user || !token) {
            navigate("/login");
            return;
        }

        const idStr = String(propertyId);
        const isWishlisted = wishlistedSet.has(idStr);

        // Optimistically update UI immediately
        setWishlistedSet((prev) => {
            const next = new Set(prev);
            isWishlisted ? next.delete(idStr) : next.add(idStr);
            return next;
        });

        try {
            const config = { headers: { Authorization: `Bearer ${token}` } };
            if (isWishlisted) {
                await axios.delete(`${API_URL}/api/wishlist/${idStr}`, config);
            } else {
                await axios.post(`${API_URL}/api/wishlist/${idStr}`, {}, config);
            }
        } catch (err) {
            console.error("Failed to toggle wishlist:", err);
            // Rollback on failure
            setWishlistedSet((prev) => {
                const reverted = new Set(prev);
                isWishlisted ? reverted.add(idStr) : reverted.delete(idStr);
                return reverted;
            });
        }
    }, [user, token, wishlistedSet, navigate]);

    const debouncedFetch = useCallback((updatedFilters) => {
        if (fetchTimer.current) clearTimeout(fetchTimer.current);
        fetchTimer.current = setTimeout(() => {
            fetchProperties(updatedFilters);
        }, 400);
    }, [fetchProperties]);

    const handleCityChange = (e) => {
        const updatedFilters = { ...filters, city: e.target.value };
        setFilters(updatedFilters);
        debouncedFetch(updatedFilters);
    };

    const handleCheckboxChange = (category, value) => {
        setFilters((prev) => {
            const current = prev[category] || [];
            const updatedCategory = current.includes(value)
                ? current.filter((item) => item !== value)
                : [...current, value];

            const updatedFilters = { ...prev, [category]: updatedCategory };
            fetchProperties(updatedFilters);
            return updatedFilters;
        });
    };

    const handlePriceChange = (e) => {
        const value = Number(e.target.value);
        const updatedFilters = { ...filters, maxPrice: value };
        setFilters(updatedFilters);
        debouncedFetch(updatedFilters);
    };

    const handleBhkSelect = (value) => {
        const updatedFilters = {
            ...filters,
            bhk: filters.bhk === value ? "" : value,
        };
        setFilters(updatedFilters);
        fetchProperties(updatedFilters);
    };

    const handleSortChange = (e) => {
        const updatedFilters = { ...filters, sort: e.target.value };
        setFilters(updatedFilters);
        fetchProperties(updatedFilters);
    };

    const resetFilters = () => {
        if (fetchTimer.current) clearTimeout(fetchTimer.current);
        setFilters(DEFAULT_FILTERS);
        if (location.search) {
            navigate("/properties"); // Will trigger useEffect to fetch DEFAULT_FILTERS
        } else {
            fetchProperties(DEFAULT_FILTERS);
        }
    };

    const formattedPrice = useMemo(() => {
        return filters.maxPrice >= 10000000
            ? `₹${(filters.maxPrice / 10000000).toFixed(2)} Cr`
            : `₹${(filters.maxPrice / 100000).toFixed(1)} L`;
    }, [filters.maxPrice]);

    return (
        <div className={s.pageContainer}>
            <Navbar />
            <div className={s.container}>
                <div className={s.mobileFilterButtonWrapper}>
                    <button
                        onClick={() => setShowMobileFilters(true)}
                        className={s.mobileFilterButton}
                    >
                        <HiFilter /> Show Filters & Search
                    </button>
                </div>

                <div className={s.layout}>
                    <aside className={`${s.sidebar} ${showMobileFilters ? s.sidebarVisible : s.sidebarHidden}`}>
                        <div className={s.sidebarHeader}>
                            <div className={s.sidebarTitleWrapper}>
                                <HiFilter className={s.sidebarTitleIcon} />
                                <h2 className={s.sidebarTitle}>Filters</h2>
                            </div>
                            <div className={s.sidebarHeaderActions}>
                                <button onClick={resetFilters} className={s.resetButton}>
                                    Reset
                                </button>
                                <button
                                    className={s.closeMobileFilters}
                                    onClick={() => setShowMobileFilters(false)}
                                    aria-label="Close filters"
                                >
                                    <HiX />
                                </button>
                            </div>
                        </div>

                        <div className={s.filtersScrollArea}>
                            {/* Location */}
                            <div className={s.filterSection}>
                                <label htmlFor="city-search" className={s.filterLabel}>Location</label>
                                <div className={s.searchInputWrapper}>
                                    <HiSearch className={s.searchIcon} />
                                    <input
                                        id="city-search"
                                        type="text"
                                        placeholder="Search by city..."
                                        value={filters.city}
                                        onChange={handleCityChange}
                                        className={s.searchInput}
                                    />
                                </div>
                            </div>

                            {/* Price Range */}
                            <div className={s.filterSection}>
                                <div className={s.priceHeader}>
                                    <label htmlFor="price-range" className={s.filterLabel}>Price Range</label>
                                    <span className={s.priceValue}>{formattedPrice}</span>
                                </div>
                                <input
                                    id="price-range"
                                    type="range"
                                    min="100000"
                                    max="100000000"
                                    step="500000"
                                    value={filters.maxPrice}
                                    onChange={handlePriceChange}
                                    className={s.priceSlider}
                                />
                                <div className={s.priceLabels}>
                                    <span>₹1L</span>
                                    <span>₹10Cr</span>
                                </div>
                            </div>

                            {/* Property Type */}
                            <div className={s.filterSection}>
                                <span className={s.filterLabel}>Property Type</span>
                                <div className={s.checkboxGroup}>
                                    {PROPERTY_TYPES.map((type) => (
                                        <label className={s.checkboxLabel} key={type.value}>
                                            <input
                                                type="checkbox"
                                                checked={filters.propertyType.includes(type.value)}
                                                onChange={() => handleCheckboxChange("propertyType", type.value)}
                                                className={s.checkbox}
                                            />
                                            {type.label}
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* BHK */}
                            <div className={s.filterSection}>
                                <span className={s.filterLabel}>BHK (Bedrooms)</span>
                                <div className={s.bhkGroup}>
                                    {BHK_OPTIONS.map((option) => (
                                        <button
                                            key={option}
                                            type="button"
                                            onClick={() => handleBhkSelect(option)}
                                            className={`${s.bhkButton} ${
                                                filters.bhk === option ? s.bhkButtonActive : s.bhkButtonInactive
                                            }`}
                                        >
                                            {option}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Furnishing */}
                            <div className={s.filterSection}>
                                <span className={s.filterLabel}>Furnishing</span>
                                <div className={s.checkboxGroup}>
                                    {FURNISHING_OPTIONS.map((option) => (
                                        <label key={option.value} className={s.checkboxLabel}>
                                            <input
                                                type="checkbox"
                                                checked={filters.furnishing.includes(option.value)}
                                                onChange={() => handleCheckboxChange("furnishing", option.value)}
                                                className={s.checkbox}
                                            />
                                            {option.label}
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </aside>

                    {/* Main Content */}
                    <main className={s.mainContent}>
                        <div className={s.contentHeader}>
                            <div>
                                <span className={s.resultCount}>
                                    Showing{" "}
                                    <strong className={s.resultCountStrong}>
                                        {loading ? "..." : properties.length}
                                    </strong>{" "}
                                    properties
                                </span>
                            </div>

                            <div className={s.headerControls}>
                                <div className={s.viewModeToggle}>
                                    <button
                                        onClick={() => setViewMode("grid")}
                                        aria-label="Grid view"
                                        className={`${s.viewModeButton} ${
                                            viewMode === "grid" ? s.viewModeActive : s.viewModeInactive
                                        }`}
                                    >
                                        <HiViewGrid size={20} />
                                    </button>
                                    <button
                                        onClick={() => setViewMode("list")}
                                        aria-label="List view"
                                        className={`${s.viewModeButton} ${
                                            viewMode === "list" ? s.viewModeActive : s.viewModeInactive
                                        }`}
                                    >
                                        <HiViewList size={20} />
                                    </button>
                                </div>

                                <div className={s.sortControl}>
                                    <label htmlFor="sort-select" className={s.sortLabel}>Sort:</label>
                                    <select
                                        id="sort-select"
                                        value={filters.sort}
                                        onChange={handleSortChange}
                                        className={s.sortSelect}
                                    >
                                        <option value="latest">Latest</option>
                                        <option value="priceLow">Price: Low to High</option>
                                        <option value="priceHigh">Price: High to Low</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Property Grid */}
                        {loading ? (
                            <div className={s.skeletonGrid}>
                                {Array.from({ length: 6 }).map((_, i) => (
                                    <div key={i} className={s.skeletonCard} />
                                ))}
                            </div>
                        ) : error ? (
                            <div className={s.errorContainer}>
                                <HiX size={20} className={s.errorIcon} />
                                <h3 className={s.errorTitle}>{error}</h3>
                                <button onClick={() => fetchProperties(filters)} className={s.errorButton}>
                                    Try Again
                                </button>
                            </div>
                        ) : properties.length === 0 ? (
                            <div className={s.emptyContainer}>
                                <div className={s.emptyIconWrapper}>
                                    <HiAdjustments size={20} className={s.emptyIcon} />
                                </div>
                                <h2 className={s.emptyTitle}>No Properties Found</h2>
                                <p className={s.emptyText}>Broaden your search criteria</p>
                                <button onClick={resetFilters} className={s.emptyButton}>
                                    Clear All
                                </button>
                            </div>
                        ) : (
                            <div
                                className={`${s.propertyList} ${
                                    viewMode === "grid" ? s.propertyListGrid : s.propertyListList
                                }`}
                            >
                                {properties.map((p) =>
                                    p ? (
                                        <PropertyCard
                                            key={p._id}
                                            property={p}
                                            viewMode={viewMode}
                                            isWishlisted={wishlistedSet.has(String(p._id))}
                                            onToggleWishlist={handleToggleWishlist}
                                        />
                                    ) : null
                                )}
                            </div>
                        )}
                    </main>
                </div>
            </div>

            {showMobileFilters && (
                <div
                    onClick={() => setShowMobileFilters(false)}
                    className={s.mobileOverlay}
                />
            )}
        </div>
    );
};

export default Properties;
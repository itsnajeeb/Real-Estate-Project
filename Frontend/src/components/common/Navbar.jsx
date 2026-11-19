
import { useState } from 'react'
import { navbarStyles as s } from '../../assets/dummyStyles.js'
import { useAuth } from '../../context/AuthContext'
import Logo from './Logo'
import { Link } from 'react-router-dom'
import { HiMenuAlt3, HiX } from 'react-icons/hi'

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false)
  const { user, logout } = useAuth()

  console.log("USER:", user)

  // Toggle mobile menu
  const toggleMenu = () => setIsOpen(prev => !prev)

  // Close mobile menu
  const closeMenu = () => setIsOpen(false)

  // Logout handler
  const handleLogout = () => {
    closeMenu()
    logout()
  }

  // Avatar URL
  const avatarUrl = user?.profilePic ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(
      user?.name || 'User'
    )}&background=0d6e59&color=fff`

  // Navigation links
  const navLinks = (
    <>
      {/* Guest and Seller */}
      {(!user || user?.role === "seller") && (
        <Link
          to="/properties"
          className={s.navLink}
          onClick={closeMenu}
        >
          Browse Properties
        </Link>
      )}

      {/* Buyer */}
      {user?.role === "buyer" && (
        <>
          <Link to="/" className={s.navLink} onClick={closeMenu}>
            Home
          </Link>

          <Link to="/properties" className={s.navLink} onClick={closeMenu}>
            Property
          </Link>

          <Link to="/wishlist" className={s.navLink} onClick={closeMenu}>
            Wishlist
          </Link>

          <Link to="/chat-messages" className={s.navLink} onClick={closeMenu}>
            Message
          </Link>

          <Link to="/contact" className={s.navLink} onClick={closeMenu}>
            Contact Us
          </Link>
        </>
      )}

      {/* Guest */}
      {!user && (
        <>
          <Link to="/login" className={s.navLink} onClick={closeMenu}>
            Login
          </Link>

          <Link to="/register" className={s.navLink} onClick={closeMenu}>
            Register
          </Link>
        </>
      )}

      {/* Seller */}
      {user?.role === "seller" && (
        <Link to="/dashboard" className={s.navLink} onClick={closeMenu}>
          Dashboard
        </Link>
      )}

      {/* Admin */}
      {user?.role === "admin" && (
        <Link to="/admin-dashboard" className={s.navLink} onClick={closeMenu}>
          Admin Panel
        </Link>
      )}
    </>
  )

  return (
    <>
      <nav className={s.nav}>
        <div className={s.container}>
          <div className={s.grid}>

            {/* Logo */}
            <div className="justify-self-start">
              <Logo />
            </div>

            {/* Desktop Navigation */}
            <div className={s.desktopMenu}>
              {navLinks}
            </div>

            {/* Right Section */}
            <div className={s.rightSection}>

              {user && (
                <div className={s.userSection}>
                  <Link
                    to="/profile"
                    className="flex items-center"
                    onClick={closeMenu}
                  >
                    <img
                      src={avatarUrl}
                      alt="Profile"
                      className={s.avatar}
                    />
                  </Link>

                  <button
                    onClick={handleLogout}
                    className={s.logoutButton}
                  >
                    Logout
                  </button>
                </div>
              )}

              {/* Mobile Toggle */}
              <button
                type="button"
                className={s.mobileToggle}
                onClick={toggleMenu}
                aria-label={isOpen ? "Close menu" : "Open menu"}
                aria-expanded={isOpen}
              >
                {isOpen ? (
                  <HiX size={28} />
                ) : (
                  <HiMenuAlt3 size={28} />
                )}
              </button>

            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Backdrop */}
      <div
        className={s.backdrop(isOpen)}
        onClick={closeMenu}
      />

      {/* Mobile Drawer */}
      <div className={s.drawer(isOpen)}>

        {/* Drawer Header */}
        <div className={s.drawerHeader}>
          <Logo onClick={closeMenu} />

          <HiX
            size={28}
            onClick={closeMenu}
            className={s.drawerCloseIcon}
          />
        </div>

        {/* Drawer Navigation */}
        <div className={s.drawerNavLinks}>
          {navLinks}
        </div>

        {/* Drawer User Section */}
        {user && (
          <div className={s.drawerUserSection}>

            <div className={s.drawerUserInfo}>
              <img
                src={avatarUrl}
                alt="Profile"
                className={s.drawerAvatar}
              />

              <div>
                <div className={s.drawerUserName}>
                  {user.name}
                </div>

                <div className={s.drawerUserEmail}>
                  {user.email}
                </div>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className={s.drawerLogoutButton}
            >
              Logout
            </button>

          </div>
        )}

      </div>
    </>
  )
}

export default Navbar

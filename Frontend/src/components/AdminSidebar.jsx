import React from "react";
import { adminSidebarStyles as s } from "../assets/dummyStyles";
import { useAuth } from "../context/AuthContext";
import Logo from "./common/Logo";
import {
    HiOutlineChatAlt2,
    HiOutlineLibrary,
    HiOutlineLogout,
    HiOutlineMail,
    HiOutlineUserCircle,
    HiOutlineUsers,
    HiOutlineViewGrid,
} from "react-icons/hi";
import { NavLink } from "react-router-dom";

const NAV_ITEMS = [
    { name: "Overview", icon: HiOutlineViewGrid, path: "/admin-dashboard" },
    { name: "Users", icon: HiOutlineUsers, path: "/admin/users" },
    {
        name: "Seller Requests",
        icon: HiOutlineUserCircle,
        path: "/admin/seller-requests",
    },
    { name: "Properties", icon: HiOutlineLibrary, path: "/admin/properties" },
    { name: "Inquiries", icon: HiOutlineChatAlt2, path: "/admin/inquiries" },
    { name: "Contact Inbox", icon: HiOutlineMail, path: "/admin/contacts" },
];

const AdminSidebar = ({ isOpen, onClose }) => {
    const { logout } = useAuth();

    return (
        <>
            {isOpen && (
                <div
                    className={s.backdrop(isOpen)}
                    onClick={onClose}
                    aria-hidden="true"
                />
            )}

            <aside className={s.sidebar(isOpen)}>
                <div className={s.logoContainer}>
                    <Logo fontSize="1.25rem" iconSize={20} />
                </div>

                <nav className={s.navContainer}>
                    {NAV_ITEMS.map((item) => {
                        const IconComponent = item.icon;
                        return (
                            <NavLink
                                key={item.name}
                                to={item.path}
                                onClick={onClose}
                                className={({ isActive }) => s.navLink(isActive)}
                            >
                                <IconComponent size={20} />
                                {item.name}
                            </NavLink>
                        );
                    })}
                </nav>

                <div className={s.logoutContainer}>
                    <button
                        type="button"
                        onClick={() => {
                            onClose();
                            logout();
                        }}
                        className={s.logoutButton}
                    >
                        <HiOutlineLogout size={20} /> Logout
                    </button>
                </div>
            </aside>
        </>
    );
};

export default AdminSidebar;
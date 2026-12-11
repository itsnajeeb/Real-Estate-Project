import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const ROLE_HOME_PATHS = {
    admin: '/admin-dashboard',
    seller: '/dashboard',
};

const getRoleHomePath = (role) => ROLE_HOME_PATHS[role] || '/';

const RouteLoader = () => (
    <div className="flex justify-center p-25">
        <div className="loader" />
    </div>
);

const ProtectRoute = ({ allowedRoles }) => {
    const { user, loading } = useAuth();

    if (loading) {
        return <RouteLoader />;
    }

    const isGuestAllowed = Boolean(allowedRoles?.includes(undefined));

    if (!user && !isGuestAllowed) {
        return <Navigate to="/login" replace />;
    }

    if (user && allowedRoles && !allowedRoles.includes(user.role)) {
        return <Navigate to={getRoleHomePath(user.role)} replace />;
    }

    return <Outlet />;
};

const PublicRoute = () => {
    const { user, loading } = useAuth();

    if (loading) {
        return <RouteLoader />;
    }

    if (user) {
        return <Navigate to={getRoleHomePath(user.role)} replace />;
    }

    return <Outlet />;
};

export { ProtectRoute, PublicRoute };
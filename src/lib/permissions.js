// Role-based access control configuration

// Role-specific action permissions
export const ROLE_ACTIONS = {
    'super_admin': ['create', 'read', 'update', 'delete'],
    'company_admin': ['create', 'read', 'update', 'delete'],
    'warehouse_manager': ['create', 'read', 'update', 'delete'],
    'inventory_manager': ['create', 'read', 'update', 'delete'],
    'admin': ['create', 'read', 'update', 'delete'],
    'manager': ['create', 'read', 'update'], // NO DELETE for managers
    'picker': ['read', 'update'],
    'packer': ['read', 'update'],
    'warehouse_staff': ['create', 'read', 'update'],
    'viewer': ['read'],
};

// Features available by role
export const ROLE_FEATURES = {
    'super_admin': ['company_management', 'user_management', 'system_settings', 'all_companies', 'delete_records'],
    'company_admin': ['user_management', 'company_settings', 'delete_records'],
    'warehouse_manager': ['user_management', 'warehouse_settings', 'delete_records'],
    'inventory_manager': ['inventory_settings', 'delete_records'],
    'admin': ['user_management', 'system_settings', 'delete_records'],
    'manager': ['daily_operations'], // NO user_management, NO delete_records
    'picker': ['picking_operations'],
    'packer': ['packing_operations'],
    'warehouse_staff': ['warehouse_operations'],
    'viewer': ['view_reports'],
};

// All roles for convenience
const ALL_ROLES = ['super_admin', 'company_admin', 'warehouse_manager', 'inventory_manager', 'admin', 'manager', 'picker', 'packer', 'warehouse_staff', 'viewer'];

// Admin roles (can manage system settings)
const ADMIN_ROLES = ['super_admin', 'company_admin', 'admin'];

// User management roles - managers cannot manage users
const USER_MANAGEMENT_ROLES = ['super_admin', 'company_admin', 'warehouse_manager', 'admin'];

// Management roles (can manage operations) - includes warehouse_manager
const MANAGEMENT_ROLES = ['super_admin', 'company_admin', 'warehouse_manager', 'inventory_manager', 'admin', 'manager'];

// Roles that can access full operational features
const FULL_ACCESS_ROLES = ['super_admin', 'company_admin', 'warehouse_manager', 'inventory_manager', 'admin', 'manager', 'warehouse_staff'];

// Picker-specific routes ONLY
const PICKER_ROUTES = ['picker', ...MANAGEMENT_ROLES];

// Packer-specific routes
const PACKER_ROUTES = ['packer', ...MANAGEMENT_ROLES];

// View-only roles (for reports and analytics)
const VIEWER_ROUTES = ['viewer', ...MANAGEMENT_ROLES];

// Define which roles can access which routes
export const ROUTE_PERMISSIONS = {
    // ROLE-SPECIFIC DASHBOARDS
    '/dashboards/picker': PICKER_ROUTES,
    '/dashboards/packer': PACKER_ROUTES,
    '/dashboards/manager': MANAGEMENT_ROLES,
    '/dashboards/warehouse-staff': ['warehouse_staff', ...MANAGEMENT_ROLES],

    // Main dashboard
    '/dashboard': FULL_ACCESS_ROLES,
    '/profile': ALL_ROLES,

    // ADMIN ROUTES
    '/settings': FULL_ACCESS_ROLES,
    '/users': USER_MANAGEMENT_ROLES,
    '/roles': ADMIN_ROLES,
    '/companies': ['super_admin', 'company_admin'],

    // WAREHOUSE MANAGEMENT
    '/warehouses': FULL_ACCESS_ROLES,

    // INVENTORY MANAGEMENT
    '/inventory': FULL_ACCESS_ROLES,

    // PRODUCTS
    '/products': FULL_ACCESS_ROLES,

    // INBOUND
    '/purchase-orders': FULL_ACCESS_ROLES,
    '/goods-receiving': FULL_ACCESS_ROLES,
    '/suppliers': FULL_ACCESS_ROLES,

    // OUTBOUND
    '/sales-orders': FULL_ACCESS_ROLES,
    '/customers': FULL_ACCESS_ROLES,
    '/clients': FULL_ACCESS_ROLES,

    // FULFILLMENT
    '/picking': PICKER_ROUTES,
    '/packing': PACKER_ROUTES,

    // SHIPPING & LOGISTICS
    '/shipments': PACKER_ROUTES,
    '/returns': FULL_ACCESS_ROLES,
    '/transfers': FULL_ACCESS_ROLES,
    '/labels': PACKER_ROUTES,

    // REPLENISHMENT
    '/replenishment': FULL_ACCESS_ROLES,

    // INTEGRATIONS
    '/integrations': MANAGEMENT_ROLES,

    // ANALYTICS & REPORTS
    '/analytics': VIEWER_ROUTES,
    '/reports': VIEWER_ROUTES,

    // BARCODES
    '/barcode': [...PICKER_ROUTES, 'packer'],
    '/scanner': ALL_ROLES,

    // AUTH PAGES
    '/auth/login': ALL_ROLES,
    '/auth/register': ALL_ROLES,
    '/auth/forgot-password': ALL_ROLES,
};

/**
 * Get the default redirect path for a role after login
 */
export function getDefaultRouteForRole(role) {
    const normalizedRole = normalizeRole(role);
    switch (normalizedRole) {
        case 'picker':
            return '/dashboards/picker';
        case 'packer':
            return '/dashboards/packer';
        case 'viewer':
            return '/reports';
        case 'warehouse_staff':
            return '/dashboards/warehouse-staff';
        default:
            return '/dashboard';
    }
}

/**
 * Normalize role to lowercase for comparison
 */
export function normalizeRole(role) {
    return role.toLowerCase().replace(/-/g, '_');
}

/**
 * Check if a user role has permission to access a route
 */
export function hasRoutePermission(userRole, route) {
    if (!userRole) return false;

    const normalizedRole = normalizeRole(userRole);

    // Check exact match first
    let allowedRoles = ROUTE_PERMISSIONS[route];

    // If no exact match, check if route starts with any defined route
    if (!allowedRoles) {
        const parentRoutes = Object.keys(ROUTE_PERMISSIONS)
            .filter(r => route.startsWith(r) && r !== '/')
            .sort((a, b) => b.length - a.length);

        if (parentRoutes.length > 0) {
            allowedRoles = ROUTE_PERMISSIONS[parentRoutes[0]];
        }
    }

    // For picker and packer roles, be STRICT
    if (normalizedRole === 'picker' || normalizedRole === 'packer' || normalizedRole === 'viewer') {
        if (!allowedRoles) {
            return false;
        }
        return allowedRoles.some(role => normalizeRole(role) === normalizedRole);
    }

    // For management/admin roles, be permissive for undefined routes
    if (!allowedRoles) {
        return FULL_ACCESS_ROLES.some(role => normalizeRole(role) === normalizedRole);
    }

    return allowedRoles.some(role => normalizeRole(role) === normalizedRole);
}

/**
 * Get all routes accessible by a role
 */
export function getAccessibleRoutes(userRole) {
    if (!userRole) return [];
    const normalizedRole = normalizeRole(userRole);

    return Object.entries(ROUTE_PERMISSIONS)
        .filter(([_, roles]) => roles.some(role => normalizeRole(role) === normalizedRole))
        .map(([route]) => route);
}

/**
 * Check if user has any of the specified roles
 */
export function hasAnyRole(userRole, roles) {
    if (!userRole) return false;
    const normalizedUserRole = normalizeRole(userRole);
    return roles.some(role => normalizeRole(role) === normalizedUserRole);
}

/**
 * Check if user is an admin
 */
export function isAdmin(userRole) {
    return hasAnyRole(userRole, ADMIN_ROLES);
}

/**
 * Check if user is management level
 */
export function isManagement(userRole) {
    return hasAnyRole(userRole, MANAGEMENT_ROLES);
}

/**
 * Check if user is a picker
 */
export function isPicker(userRole) {
    return normalizeRole(userRole) === 'picker';
}

/**
 * Check if user is a packer
 */
export function isPacker(userRole) {
    return normalizeRole(userRole) === 'packer';
}

/**
 * Check if user is a viewer
 */
export function isViewer(userRole) {
    return normalizeRole(userRole) === 'viewer';
}

/**
 * Format role name for display
 */
export function formatRole(role) {
    if (!role) return 'Unknown';
    return role.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ');
}

/**
 * Get role color for tags/badges
 */
export function getRoleColor(role) {
    const normalizedRole = normalizeRole(role);
    const colors = {
        'super_admin': 'gold',
        'company_admin': 'blue',
        'warehouse_manager': 'green',
        'inventory_manager': 'purple',
        'admin': 'red',
        'manager': 'cyan',
        'picker': 'orange',
        'packer': 'magenta',
        'warehouse_staff': 'geekblue',
        'viewer': 'default',
    };
    return colors[normalizedRole] || 'default';
}

/**
 * Get role description for display
 */
export function getRoleDescription(role) {
    const normalizedRole = normalizeRole(role);
    const descriptions = {
        'super_admin': 'Full system access including all companies',
        'company_admin': 'Full access to company resources and settings',
        'warehouse_manager': 'Manage warehouse operations and staff',
        'inventory_manager': 'Manage inventory, products, and stock',
        'admin': 'Administrative access to system settings',
        'manager': 'Manage daily operations and reports',
        'picker': 'Picking tasks only - simple scan and pick interface',
        'packer': 'Packing and shipping - pack, label, and ship orders',
        'warehouse_staff': 'General warehouse operations access',
        'viewer': 'Read-only access to reports and analytics',
    };
    return descriptions[normalizedRole] || 'Standard user access';
}

/**
 * Check if user can perform a specific action
 */
export function canPerformAction(userRole, action) {
    if (!userRole) return false;
    const normalizedRole = normalizeRole(userRole);
    const allowedActions = ROLE_ACTIONS[normalizedRole];
    if (!allowedActions) return false;
    return allowedActions.includes(action);
}

/**
 * Check if user can delete records
 */
export function canDelete(userRole) {
    return canPerformAction(userRole, 'delete');
}

/**
 * Check if user can create records
 */
export function canCreate(userRole) {
    return canPerformAction(userRole, 'create');
}

/**
 * Check if user can update records
 */
export function canUpdate(userRole) {
    return canPerformAction(userRole, 'update');
}

/**
 * Check if user has a specific feature
 */
export function hasFeature(userRole, feature) {
    if (!userRole) return false;
    const normalizedRole = normalizeRole(userRole);
    const features = ROLE_FEATURES[normalizedRole];
    if (!features) return false;
    return features.includes(feature);
}

/**
 * Check if user can manage users
 */
export function canManageUsers(userRole) {
    return hasFeature(userRole, 'user_management');
}

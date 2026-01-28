import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Utility to merge tailwind classes
 */
export function cn(...inputs) {
    return twMerge(clsx(inputs));
}

/**
 * Format number with commas
 */
export function formatNumber(num) {
    return new Intl.NumberFormat().format(num);
}

/**
 * Format currency
 */
export function formatCurrency(amount, currency = 'USD') {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency,
    }).format(amount);
}
/**
 * Format date
 */
export function formatDate(date) {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });
}

/**
 * Get color for status tags
 */
export function getStatusColor(status) {
    if (!status) return 'default';
    const s = status.toLowerCase();

    if (s.includes('pending') || s.includes('draft')) return 'orange';
    if (s.includes('approved') || s.includes('active') || s.includes('shipped')) return 'blue';
    if (s.includes('received') || s.includes('delivered') || s.includes('completed')) return 'green';
    if (s.includes('reject') || s.includes('cancel') || s.includes('error')) return 'red';
    if (s.includes('process') || s.includes('picking') || s.includes('packing')) return 'purple';

    return 'default';
}

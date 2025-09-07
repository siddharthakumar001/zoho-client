// Clear auth state script
// Run this in browser console to clear all auth data

console.log('🧹 Clearing all authentication data...');

// Clear localStorage items
localStorage.removeItem('accessTokenSales');
localStorage.removeItem('userInfo');
localStorage.removeItem('b2b_basket_state');
localStorage.removeItem('b2b_selected_basket');
localStorage.removeItem('persist:root');

// Clear sessionStorage
sessionStorage.clear();

// Clear cookies
document.cookie = 'accessTokenSales=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';

console.log('✅ Auth data cleared. Reloading page...');
window.location.reload();

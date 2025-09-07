// Key changes made to Dashboard.js:

// 1. Added auth import
import { auth } from "@/lib/auth";

// 2. Enhanced debug logging
console.log("🔍 Dashboard API Debug:", {
    // ...existing debug info...
    authLoading,
    isAuthenticated,
    hasToken: !!auth.getToken(),
    skipApiCall: authLoading || !isAuthenticated
});

// 3. Better authentication state handling in Sales Report table
{!isAuthenticated ? (
    <tr>
        <td colSpan={7} className="px-4 py-6 text-center text-yellow-600">
            <div className="flex items-center justify-center gap-3">
                <span>Authentication required. Please login to view sales data.</span>
                <button onClick={() => window.location.href = '/login'}>
                    Login
                </button>
            </div>
        </td>
    </tr>
) : invError ? (
    // Enhanced error handling with auth-specific messages
    <tr>
        <td colSpan={7} className="px-4 py-6 text-center text-red-600">
            <div className="flex items-center justify-center gap-3">
                <span>
                    {invErr?.status === 401 || invErr?.status === 403 
                        ? "Authentication expired. Please login again." 
                        : invErr?.data?.message || "Failed to load invoices."
                    }
                </span>
                <button onClick={() => {
                    if (invErr?.status === 401 || invErr?.status === 403) {
                        auth.logout();
                        window.location.href = '/login';
                    } else {
                        refetchInvoices();
                    }
                }}>
                    {invErr?.status === 401 || invErr?.status === 403 ? "Login" : "Try again"}
                </button>
            </div>
        </td>
    </tr>
) : (piSummary ?? []).length === 0 ? (
    // ...rest of the table rendering...
)}
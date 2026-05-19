// 'use client';

// import { useEffect } from 'react';
// import { useRouter } from 'next/navigation';
// import { useAuthStore } from '@/store/AuthStore';
// import api from '@/utils/api'; // Your Axios instance from earlier

// export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
//     const { accessToken, isInitialized, setToken, setInitialized, clearAuth } = useAuthStore();
//     const router = useRouter();

//     useEffect(() => {
//         const attemptSilentRefresh = async () => {
//             try {
//                 // Try to get a new token using the HttpOnly refresh cookie
//                 const { data } = await api.post('/api/auth/refresh');
//                 setToken(data.accessToken);
//             } catch (error) {
//                 // Refresh failed (no cookie, or expired)
//                 clearAuth();
//                 router.replace('/login'); // Kick to login
//             } finally {
//                 setInitialized(true);
//             }
//         };

//         // If we have no token and haven't initialized yet, try to refresh
//         if (!accessToken && !isInitialized) {
//             attemptSilentRefresh();
//         }
//         // If we are initialized but still have no token, kick to login
//         else if (!accessToken && isInitialized) {
//             router.replace('/login');
//         }
//     }, [accessToken, isInitialized, router, setToken, setInitialized, clearAuth]);

//     // Show a loading screen while we figure out who they are
//     if (!isInitialized || (!accessToken && isInitialized)) {
//         return (
//             <div className="flex items-center justify-center min-h-screen">
//                 <p>Loading your dashboard...</p> {/* Replace with a real spinner */}
//             </div>
//         );
//     }

//     // If we have a token, render the protected page!
//     return <>{children}</>;
// }
"use client";

import { useEffect } from "react";
import { useAuth } from "@/components/SupabaseAuthProvider";
import { useRouter } from "next/navigation";

export default function AuthPage() {
    const { user, loading } = useAuth();
    const router = useRouter();

    // Simulate checking if the user is authenticated
    const isAuthenticated = (): boolean => {
        return Boolean(localStorage.getItem("authToken"));
    };

    useEffect(() => {
        if (!loading && !user) {
            router.push("/login");
        } else if (user) {
            console.log(21)
            const authenticate = async () => {
                const clientId = user.id; // Use Supabase user.id instead of googleID
                window.location.href = `cutstudio://?clientID=${encodeURIComponent(clientId)}`;
            };

            authenticate();
        }
    }, [user, loading, router]);



    if (loading) {
        return <p>Loading...</p>;
    } else {

        return (
            <div className="flex items-center justify-center h-screen">
                <div className="text-center p-6 bg-white rounded-lg ">
                    <h2 className="text-xl font-semibold mb-4">Redirecting...</h2>
                    <p className="text-gray-600">Please close this tab and go back to the Mac app.</p>
                </div>
            </div>
        );
    }
}

"use client";

import { useAuth } from "@/components/SupabaseAuthProvider";

export default function ProfilePage() {
  interface User {
    id?: string | null;
    name?: string | null;
    email?: string | null;
    image?: string | null;
  }

  const { user, loading } = useAuth();

  if (loading || !user) {
    return <p>Loading...</p>;
  }

  return (
    <div>
      <h1>User Profile</h1>
      <p>ID: {user.id}</p>
      <p>Email: {user.email}</p>
      <p>Json: {JSON.stringify(user)}</p>
      {user.user_metadata?.avatar_url && (
        <img
          src={user.user_metadata.avatar_url}
          alt="Profile Picture"
          style={{ width: 100, height: 100, borderRadius: "50%" }}
        />
      )}
    </div>
  );
}

'use client'

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/SupabaseAuthProvider';
import RequiredInstallationModal from '@/components/RequiredInstallationModal';
import { isCompanionAppInstalled, isOSSupported } from '@/lib/appInstallationCheck';
import { Loader2 } from 'lucide-react';

export default function InstallRequiredPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [checking, setChecking] = useState(true);
  const [needsInstallation, setNeedsInstallation] = useState(false);
  const hasCheckedRef = useRef(false);

  useEffect(() => {
    // Only run check once
    if (hasCheckedRef.current) return;

    // Redirect to login if not authenticated
    if (!loading && !user) {
      router.push('/login');
      return;
    }

    // Check installation status
    if (!loading && user) {
      hasCheckedRef.current = true;

      const checkInstallation = async () => {
        const localInstalled = isCompanionAppInstalled();
        const supported = isOSSupported();
        
        // Check Redis for installation status
        let redisInstalled = false;
        try {
          const response = await fetch('/api/installation-status');
          if (response.ok) {
            const data = await response.json();
            redisInstalled = data.installed === true;
          }
        } catch (error) {
          console.error('Error checking Redis installation status:', error);
        }
        
        console.log('Installation check:', { localInstalled, redisInstalled, supported });
        
        if (localInstalled || redisInstalled || !supported) {
          // If already installed (locally or in Redis) or OS not supported, redirect to editor
          console.log('Redirecting to editor - app installed or OS not supported');
          
          // Sync localStorage with Redis if needed
          if (redisInstalled && !localInstalled) {
            const { markCompanionAppInstalled } = await import('@/lib/appInstallationCheck');
            markCompanionAppInstalled();
          }
          
          router.push('/editor');
        } else {
          // Show installation modal
          console.log('Showing installation modal');
          setNeedsInstallation(true);
          setChecking(false);
        }
      };
      
      checkInstallation();
    }
  }, [user, loading, router]);

  const handleInstallationConfirmed = () => {
    // Redirect to editor after installation is confirmed
    router.push('/editor');
  };

  if (loading || checking) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">Checking installation status...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <RequiredInstallationModal 
        open={needsInstallation}
        onInstallationConfirmed={handleInstallationConfirmed}
      />
      
      {/* Background content while modal is shown */}
      <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <div className="text-center max-w-md">
          <h1 className="text-2xl font-bold mb-4">Welcome to DirectStudio</h1>
          <p className="text-muted-foreground">
            Setting up your workspace...
          </p>
        </div>
      </div>
    </div>
  );
}
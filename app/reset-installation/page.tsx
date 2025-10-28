'use client'

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { clearInstallationStatus, isCompanionAppInstalled, getInstallationDetails } from '@/lib/appInstallationCheck';
import { useAuth } from '@/components/SupabaseAuthProvider';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Loader2, Trash2, RefreshCw } from 'lucide-react';

export default function ResetInstallationPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [localStorageStatus, setLocalStorageStatus] = useState<any>(null);
  const [redisStatus, setRedisStatus] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const fetchStatuses = async () => {
      setLoading(true);
      
      // Get localStorage status
      const localInstalled = isCompanionAppInstalled();
      const localDetails = getInstallationDetails();
      setLocalStorageStatus({
        installed: localInstalled,
        details: localDetails
      });

      // Get Redis status
      if (user) {
        try {
          const response = await fetch('/api/installation-status');
          if (response.ok) {
            const data = await response.json();
            setRedisStatus(data);
          } else {
            setRedisStatus({ installed: false });
          }
        } catch (error) {
          console.error('Error fetching Redis status:', error);
          setRedisStatus({ error: 'Failed to fetch' });
        }
      }

      setLoading(false);
    };

    if (!authLoading) {
      fetchStatuses();
    }
  }, [user, authLoading, refreshKey]);

  const handleResetLocalStorage = () => {
    clearInstallationStatus();
    setRefreshKey(prev => prev + 1);
    alert('LocalStorage installation status has been cleared.');
  };

  const handleResetRedis = async () => {
    try {
      const response = await fetch('/api/installation-status', {
        method: 'DELETE'
      });
      
      if (response.ok) {
        setRefreshKey(prev => prev + 1);
        alert('Redis installation status has been cleared.');
      } else {
        alert('Failed to clear Redis status.');
      }
    } catch (error) {
      console.error('Error clearing Redis:', error);
      alert('Error clearing Redis status.');
    }
  };

  const handleResetBoth = async () => {
    clearInstallationStatus();
    await handleResetRedis();
  };

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
  };

  if (authLoading || loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">Loading installation status...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <div className="max-w-4xl w-full space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              Installation Status Debug Page
              <Button onClick={handleRefresh} size="sm" variant="outline">
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
            </CardTitle>
            <CardDescription>
              View and manage companion app installation status in localStorage and Redis cache.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* User Info */}
            <div className="space-y-2">
              <h3 className="font-semibold">Current User</h3>
              <div className="bg-muted/50 rounded-lg p-3 font-mono text-sm">
                {user ? (
                  <>
                    <div>ID: {user.id}</div>
                    <div>Email: {user.email}</div>
                  </>
                ) : (
                  <div className="text-muted-foreground">Not authenticated</div>
                )}
              </div>
            </div>

            {/* LocalStorage Status */}
            <div className="space-y-2">
              <h3 className="font-semibold">LocalStorage Status</h3>
              <div className="bg-muted/50 rounded-lg p-3 space-y-1 font-mono text-sm">
                <div>Installed: <span className={localStorageStatus?.installed ? 'text-green-600' : 'text-red-600'}>
                  {localStorageStatus?.installed ? 'Yes' : 'No'}
                </span></div>
                {localStorageStatus?.details && (
                  <>
                    <div>Date: {localStorageStatus.details.date}</div>
                    <div>Platform: {localStorageStatus.details.os}</div>
                    <div>Version: {localStorageStatus.details.version || 'N/A'}</div>
                  </>
                )}
              </div>
              <Button 
                onClick={handleResetLocalStorage} 
                variant="destructive" 
                size="sm"
                className="w-full"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Clear LocalStorage
              </Button>
            </div>

            {/* Redis Status */}
            <div className="space-y-2">
              <h3 className="font-semibold">Redis Cache Status</h3>
              <div className="bg-muted/50 rounded-lg p-3 space-y-1 font-mono text-sm">
                {!user ? (
                  <div className="text-muted-foreground">Login required to check Redis status</div>
                ) : redisStatus?.error ? (
                  <div className="text-red-600">Error: {redisStatus.error}</div>
                ) : (
                  <>
                    <div>Installed: <span className={redisStatus?.installed ? 'text-green-600' : 'text-red-600'}>
                      {redisStatus?.installed ? 'Yes' : 'No'}
                    </span></div>
                    {redisStatus?.installed && (
                      <>
                        <div>Date: {redisStatus.installedAt}</div>
                        <div>Platform: {redisStatus.platform}</div>
                        <div>Version: {redisStatus.version}</div>
                        <div>User Email: {redisStatus.userEmail}</div>
                      </>
                    )}
                  </>
                )}
              </div>
              <Button 
                onClick={handleResetRedis} 
                variant="destructive" 
                size="sm"
                className="w-full"
                disabled={!user}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Clear Redis Cache
              </Button>
            </div>

            {/* Actions */}
            <div className="pt-4 border-t space-y-3">
              <Button 
                onClick={handleResetBoth} 
                variant="destructive" 
                className="w-full"
                disabled={!user}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Clear Both LocalStorage & Redis
              </Button>
              
              <div className="flex gap-3">
                <Button onClick={() => router.push('/login')} variant="outline" className="flex-1">
                  Go to Login
                </Button>
                <Button onClick={() => router.push('/install-required')} variant="outline" className="flex-1">
                  Go to Install Check
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Testing Instructions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>1. Clear both caches to simulate a new user</p>
            <p>2. Login to see the installation modal</p>
            <p>3. Complete installation to store status in both caches</p>
            <p>4. Return here to verify status is saved</p>
            <p>5. Future logins will show a closeable modal if Redis has installation record</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
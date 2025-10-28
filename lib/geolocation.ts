import { NextRequest } from 'next/server';
import { redis } from '@/lib/redis';

function isLocalIP(ip: string): boolean {
  const cleanIP = ip.replace(/^::ffff:/, '');
  
  return (
    cleanIP === '127.0.0.1' ||
    cleanIP === '::1' ||
    cleanIP.startsWith('192.168.') ||
    cleanIP.startsWith('10.') ||
    cleanIP.startsWith('172.16.') ||
    cleanIP.startsWith('172.17.') ||
    cleanIP.startsWith('172.18.') ||
    cleanIP.startsWith('172.19.') ||
    cleanIP.startsWith('172.2') ||
    cleanIP.startsWith('172.30.') ||
    cleanIP.startsWith('172.31.') ||
    cleanIP === 'localhost'
  );
}

function getClientIP(request: NextRequest): string | null {
  const headers = [
    'x-forwarded-for',
    'x-real-ip',
    'x-client-ip',
    'cf-connecting-ip',
    'x-forwarded',
    'forwarded-for',
    'forwarded'
  ];

  for (const header of headers) {
    const value = request.headers.get(header);
    if (value) {
      const ip = value.split(',')[0].trim();
      if (ip && !isLocalIP(ip)) {
        return ip;
      }
    }
  }

  return null;
}

export async function getCountryCode(request: NextRequest): Promise<string> {
  try {
    const clientIp = getClientIP(request);
    
    if (!clientIp) {
      return 'US';
    }

    // Check cache first
    const cacheKey = `geo:${clientIp}`;
    try {
      const cachedCountry = await redis.get<string>(cacheKey);
      if (cachedCountry) {
        console.log(`Geolocation cache hit for IP: ${clientIp}`);
        return cachedCountry;
      }
    } catch (cacheError) {
      console.error('Redis cache read error:', cacheError);
      // Continue without cache on error
    }

    // Fetch from API if not cached
    if (!process.env.IPINFO_TOKEN) {
      console.warn('IPINFO_TOKEN not configured, geolocation unavailable');
      return 'US';
    }

    const response = await fetch(
      `https://api.ipinfo.io/lite/${clientIp}?token=${process.env.IPINFO_TOKEN}`
    );
    
    if (!response.ok) {
      return 'US';
    }
    
    const data = await response.json();
    console.log('Geolocation data:', data);
    const countryCode = data.country_code || 'US';

    // Cache the result for 24 hours
    try {
      await redis.set(cacheKey, countryCode, { ex: 86400 }); // 24 hours in seconds
      console.log(`Cached geolocation for IP ${clientIp}: ${countryCode}`);
    } catch (cacheError) {
      console.error('Redis cache write error:', cacheError);
      // Continue even if caching fails
    }

    return countryCode;
  } catch (error) {
    console.error('Geolocation error:', error);
    return 'US';
  }
}
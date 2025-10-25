import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Typography,
  Alert,
  CircularProgress,
  Paper,
  Chip,
} from '@mui/material';
import {
  MyLocation,
  Warning,
} from '@mui/icons-material';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './MapDisplay.css';

// Fix for default markers in react-leaflet
delete (L.Icon.Default.prototype as unknown as { _getIconUrl: unknown })._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface Location {
  lat: number;
  lng: number;
  address?: string;
  accuracy?: number;
}

interface MapDisplayProps {
  currentLocation?: Location;
  targetLocation?: Location;
  allowedRadius?: number;
  onLocationUpdate?: (location: Location) => void;
  showTarget?: boolean;
  height?: number;
}

const MapDisplay: React.FC<MapDisplayProps> = ({
  currentLocation,
  targetLocation,
  allowedRadius = 300,
  onLocationUpdate,
  showTarget = true,
  height = 300,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isWithinRadius, setIsWithinRadius] = useState<boolean | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);

  // Get current location
  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError('Trình duyệt không hỗ trợ định vị GPS');
      return;
    }

    setIsLoading(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const location: Location = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
        };

        // Get address from coordinates (simplified - in real app, use reverse geocoding)
        location.address = `Lat: ${location.lat.toFixed(6)}, Lng: ${location.lng.toFixed(6)}`;

        onLocationUpdate?.(location);
        setIsLoading(false);
      },
      (error) => {
        let errorMessage = 'Không thể lấy vị trí hiện tại';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Quyền truy cập vị trí bị từ chối';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Thông tin vị trí không khả dụng';
            break;
          case error.TIMEOUT:
            errorMessage = 'Hết thời gian chờ lấy vị trí';
            break;
        }
        setError(errorMessage);
        setIsLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  };

  // Calculate distance between two points
  const calculateDistance = (lat1: number, lng1: number, lat2: number, lng2: number): number => {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lng2 - lng1) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Distance in meters
  };

  // Check if within radius
  useEffect(() => {
    if (currentLocation && targetLocation) {
      const distance = calculateDistance(
        currentLocation.lat,
        currentLocation.lng,
        targetLocation.lat,
        targetLocation.lng
      );
      setIsWithinRadius(distance <= allowedRadius);
    }
  }, [currentLocation, targetLocation, allowedRadius]);

  // Auto get location on mount
  useEffect(() => {
    if (!currentLocation && onLocationUpdate) {
      getCurrentLocation();
    }
  }, []);

  return (
    <Box sx={{ width: '100%' }}>
      {/* Location Status */}
      {currentLocation && (
        <Paper
          elevation={2}
          sx={{
            p: 2,
            mb: 2,
            borderRadius: 2,
            backgroundColor: isWithinRadius === false ? 'error.light' : 'success.light',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <MyLocation color="primary" />
            <Typography variant="subtitle2" fontWeight="bold">
              Vị trí hiện tại
            </Typography>
            {isWithinRadius !== null && (
              <Chip
                label={isWithinRadius ? 'Trong phạm vi' : 'Ngoài phạm vi'}
                color={isWithinRadius ? 'success' : 'error'}
                size="small"
              />
            )}
          </Box>
          <Typography variant="body2" color="text.secondary">
            {currentLocation.address}
          </Typography>
          {currentLocation.accuracy && (
            <Typography variant="caption" color="text.secondary">
              Độ chính xác: ±{Math.round(currentLocation.accuracy)}m
            </Typography>
          )}
        </Paper>
      )}

      {/* Map Container */}
      <Paper
        elevation={2}
        sx={{
          height,
          borderRadius: 2,
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        {isLoading ? (
          <Box
            sx={{
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 2,
            }}
          >
            <CircularProgress />
            <Typography variant="body2" color="text.secondary">
              Đang lấy vị trí...
            </Typography>
          </Box>
        ) : error ? (
          <Box
            sx={{
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 2,
              p: 2,
            }}
          >
            <Warning color="error" sx={{ fontSize: 48 }} />
            <Alert severity="error" sx={{ width: '100%' }}>
              {error}
            </Alert>
          </Box>
        ) : (
          <Box
            ref={mapRef}
            sx={{
              height: '100%',
              width: '100%',
              position: 'relative',
            }}
          >
            {currentLocation ? (
              <MapContainer
                center={[currentLocation.lat, currentLocation.lng]}
                zoom={15}
                style={{ height: '100%', width: '100%', borderRadius: '8px' }}
                scrollWheelZoom={true}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                
                {/* Current location marker */}
                <Marker position={[currentLocation.lat, currentLocation.lng]}>
                  <Popup>
                    <div>
                      <strong>Vị trí hiện tại</strong><br />
                      Lat: {currentLocation.lat.toFixed(6)}<br />
                      Lng: {currentLocation.lng.toFixed(6)}<br />
                      {currentLocation.accuracy && (
                        <>Độ chính xác: ±{Math.round(currentLocation.accuracy)}m</>
                      )}
                    </div>
                  </Popup>
                </Marker>
                
                {/* Target location marker */}
                {showTarget && targetLocation && (
                  <>
                    <Marker position={[targetLocation.lat, targetLocation.lng]}>
                      <Popup>
                        <div>
                          <strong>Vị trí công trình</strong><br />
                          {targetLocation.address}<br />
                          Lat: {targetLocation.lat.toFixed(6)}<br />
                          Lng: {targetLocation.lng.toFixed(6)}
                        </div>
                      </Popup>
                    </Marker>
                    
                    {/* Allowed radius circle */}
                    {allowedRadius && (
                      <Circle
                        center={[targetLocation.lat, targetLocation.lng]}
                        radius={allowedRadius}
                        pathOptions={{
                          color: isWithinRadius ? '#4caf50' : '#f44336',
                          fillColor: isWithinRadius ? '#4caf50' : '#f44336',
                          fillOpacity: 0.1,
                          weight: 2,
                        }}
                      />
                    )}
                  </>
                )}
              </MapContainer>
            ) : (
              <Box
                sx={{
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)',
                  borderRadius: '8px',
                }}
              >
                <Typography variant="body2" color="text.secondary" textAlign="center">
                  Đang tải bản đồ...
                </Typography>
              </Box>
            )}
          </Box>
        )}
      </Paper>

      {/* Action Button */}
      {!currentLocation && !isLoading && (
        <Box sx={{ mt: 2, textAlign: 'center' }}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            Nhấn để lấy vị trí hiện tại
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default MapDisplay;

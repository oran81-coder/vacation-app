'use client';

import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useMemo } from 'react';

// תיקון אייקונים של Leaflet ב-Next.js
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

interface POI {
  id: string;
  name: string;
  date: string;
  arrivalTime: string;
  latitude: number;
  longitude: number;
  description: string;
  website: string;
  adultCost: number;
  childCost: number;
  currency: string;
  suitableFor: 'children' | 'adults' | 'both';
  duration: string;
  day: number;
}

interface TripMapProps {
  pois: POI[];
}

// צבעים לפי יום
const dayColors: { [key: number]: string } = {
  1: '#ef4444', // אדום
  2: '#f59e0b', // כתום
  3: '#10b981', // ירוק
  4: '#3b82f6', // כחול
  5: '#8b5cf6', // סגול
  6: '#ec4899', // ורוד
  7: '#06b6d4', // תכלת
};

// יצירת אייקון מותאם אישית לפי יום
const createCustomIcon = (day: number) => {
  const color = dayColors[day] || '#6b7280';
  return L.divIcon({
    className: 'custom-marker',
    html: `
      <div style="
        background-color: ${color};
        width: 32px;
        height: 32px;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        border: 3px solid white;
        box-shadow: 0 4px 6px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <span style="
          transform: rotate(45deg);
          color: white;
          font-weight: bold;
          font-size: 14px;
        ">${day}</span>
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });
};

export default function TripMap({ pois }: TripMapProps) {
  // מיון נקודות לפי תאריך ושעה
  const sortedPois = useMemo(() => {
    return [...pois].sort((a, b) => {
      const dateA = new Date(`${a.date} ${a.arrivalTime}`);
      const dateB = new Date(`${b.date} ${b.arrivalTime}`);
      return dateA.getTime() - dateB.getTime();
    });
  }, [pois]);

  // קואורדינטות לקו מסלול
  const routeCoordinates = useMemo(() => {
    return sortedPois.map(poi => [poi.latitude, poi.longitude] as [number, number]);
  }, [sortedPois]);

  // מרכז המפה - ממוצע הקואורדינטות
  const center = useMemo(() => {
    if (sortedPois.length === 0) return [47.5, 10.0] as [number, number];
    
    const avgLat = sortedPois.reduce((sum, poi) => sum + poi.latitude, 0) / sortedPois.length;
    const avgLng = sortedPois.reduce((sum, poi) => sum + poi.longitude, 0) / sortedPois.length;
    return [avgLat, avgLng] as [number, number];
  }, [sortedPois]);

  if (sortedPois.length === 0) {
    return (
      <div className="w-full h-[600px] bg-gray-100 rounded-xl flex items-center justify-center">
        <p className="text-gray-500">אין נקודות עניין להצגה</p>
      </div>
    );
  }

  return (
    <div className="w-full h-[600px] rounded-xl overflow-hidden shadow-lg border-4 border-gray-200">
      <MapContainer
        center={center}
        zoom={8}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {/* קו מסלול */}
        <Polyline
          positions={routeCoordinates}
          color="#6366f1"
          weight={3}
          opacity={0.7}
          dashArray="10, 10"
        />

        {/* סמנים */}
        {sortedPois.map((poi, index) => (
          <Marker
            key={poi.id}
            position={[poi.latitude, poi.longitude]}
            icon={createCustomIcon(poi.day)}
          >
            <Popup className="custom-popup" maxWidth={300}>
              <div className="p-2">
                <div className="flex items-center gap-2 mb-2">
                  <span 
                    className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold"
                    style={{ backgroundColor: dayColors[poi.day] }}
                  >
                    {poi.day}
                  </span>
                  <h3 className="font-bold text-lg">{poi.name}</h3>
                </div>
                
                <p className="text-sm text-gray-600 mb-2">{poi.description}</p>
                
                <div className="space-y-1 text-sm">
                  <p>
                    <span className="font-semibold">📅 תאריך:</span>{' '}
                    {new Date(poi.date).toLocaleDateString('he-IL')}
                  </p>
                  <p>
                    <span className="font-semibold">🕐 שעה:</span> {poi.arrivalTime}
                  </p>
                  <p>
                    <span className="font-semibold">⏱️ משך:</span> {poi.duration}
                  </p>
                  <p>
                    <span className="font-semibold">💰 עלות:</span>{' '}
                    {poi.adultCost > 0 
                      ? `מבוגרים: ${poi.currency}${poi.adultCost} | ילדים: ${poi.currency}${poi.childCost}`
                      : 'חינם'}
                  </p>
                  <p>
                    <span className="font-semibold">👥 מתאים ל:</span>{' '}
                    {poi.suitableFor === 'both' ? 'כולם' : 
                     poi.suitableFor === 'children' ? 'ילדים' : 'מבוגרים'}
                  </p>
                </div>

                {poi.website && (
                  <a
                    href={poi.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block mt-3 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm font-medium"
                  >
                    🔗 בקר באתר
                  </a>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* מקרא */}
      <div className="bg-white p-4 border-t-2 border-gray-200">
        <h4 className="font-bold text-sm mb-2">מקרא ימים:</h4>
        <div className="flex flex-wrap gap-3">
          {Object.entries(dayColors).map(([day, color]) => (
            <div key={day} className="flex items-center gap-2">
              <div
                className="w-4 h-4 rounded-full border-2 border-white shadow"
                style={{ backgroundColor: color }}
              />
              <span className="text-xs">יום {day}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}


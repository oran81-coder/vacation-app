'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { db } from '@/lib/instant';
import { pois } from '@/data/pois';
import { familyMembers } from '@/data/familyMembers';

// Dynamic import של המפה כדי למנוע בעיות SSR
const TripMap = dynamic(() => import('@/components/TripMap'), { 
  ssr: false,
  loading: () => (
    <div className="w-full h-[600px] bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center rounded-2xl shadow-lg">
      <div className="text-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-500 mx-auto mb-4"></div>
        <p className="text-lg font-semibold text-gray-700">טוען מפה...</p>
      </div>
    </div>
  ),
});

const POIList = dynamic(() => import('@/components/POIList'), { ssr: false });

export default function Home() {
  const [initialized, setInitialized] = useState(false);
  const { data, isLoading } = db.useQuery({
    pois: {},
    ratings: {},
    familyMembers: {},
  });

  // אתחול נתונים ראשוני
  useEffect(() => {
    const initializeData = async () => {
      if (initialized || isLoading) return;
      
      // בדיקה אם יש כבר נתונים
      if (data?.pois && data.pois.length > 0) {
        setInitialized(true);
        return;
      }

      // אתחול נקודות עניין
      for (const poi of pois) {
        const poiId = crypto.randomUUID();
        await db.transact(
          db.tx.pois[poiId].update({
            name: poi.name,
            date: poi.date,
            arrivalTime: poi.arrivalTime,
            latitude: poi.latitude,
            longitude: poi.longitude,
            description: poi.description,
            website: poi.website,
            adultCost: poi.adultCost,
            childCost: poi.childCost,
            currency: poi.currency,
            suitableFor: poi.suitableFor,
            duration: poi.duration,
            day: poi.day,
          })
        );
      }

      // אתחול בני משפחה
      for (const member of familyMembers) {
        const memberId = crypto.randomUUID();
        await db.transact(
          db.tx.familyMembers[memberId].update({
            name: member.name,
            role: member.role,
            age: member.age || 0,
          })
        );
      }

      setInitialized(true);
    };

    initializeData();
  }, [data, isLoading, initialized]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-20 w-20 border-t-4 border-b-4 border-blue-500 mx-auto mb-6"></div>
          <h2 className="text-2xl font-bold text-gray-800">טוען את הטיול המשפחתי...</h2>
          <p className="text-gray-600 mt-2">אלגוי וציריך 2026 🏔️✈️</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white shadow-xl">
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-4xl md:text-5xl font-bold text-center mb-2 drop-shadow-lg">
            🏔️ הטיול המשפחתי שלנו
          </h1>
          <p className="text-xl text-center font-light">
            אלגוי וציריך • 29 מאי - 4 יוני 2026
          </p>
          <p className="text-center mt-2 text-blue-100">
            משפחת חן • 13 משתתפים
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Map Section */}
        <section className="mb-12">
          <div className="bg-white rounded-2xl shadow-2xl p-6">
            <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">
              🗺️ מסלול הטיול על המפה
            </h2>
            <TripMap pois={(data?.pois || []) as any} />
          </div>
        </section>

        {/* POI List Section */}
        <section>
          <div className="bg-white rounded-2xl shadow-2xl p-6">
            <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">
              📍 נקודות עניין ודירוגים
            </h2>
            <POIList 
              pois={(data?.pois || []) as any} 
              ratings={(data?.ratings || []) as any}
              familyMembers={(data?.familyMembers || []) as any}
            />
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-6 mt-12">
        <div className="container mx-auto px-4 text-center">
          <p className="text-lg">✨ טיול בלתי נשכח לכל המשפחה! ✨</p>
          <p className="text-sm text-gray-400 mt-2">
            נבנה באהבה עם Next.js 16, Instant.dev & Leaflet
          </p>
        </div>
      </footer>
    </div>
  );
}

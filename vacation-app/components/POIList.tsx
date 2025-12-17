'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { db } from '@/lib/instant';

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

interface Rating {
  id: string;
  poiId: string;
  familyMember: string;
  rating: number;
  timestamp: number;
}

interface FamilyMember {
  id: string;
  name: string;
  role: 'adult' | 'child';
  age?: number;
}

interface POIListProps {
  pois: POI[];
  ratings: Rating[];
  familyMembers: FamilyMember[];
}

const dayColors: { [key: number]: string } = {
  1: 'bg-red-500',
  2: 'bg-orange-500',
  3: 'bg-green-500',
  4: 'bg-blue-500',
  5: 'bg-purple-500',
  6: 'bg-pink-500',
  7: 'bg-cyan-500',
};

const suitableForEmoji = {
  both: '👨‍👩‍👧‍👦',
  children: '👶',
  adults: '👔',
};

export default function POIList({ pois, ratings, familyMembers }: POIListProps) {
  const [expandedPoi, setExpandedPoi] = useState<string | null>(null);
  const [selectedMember, setSelectedMember] = useState<string>('');
  const [ratingValue, setRatingValue] = useState<number>(0);
  const [hoveredStar, setHoveredStar] = useState<number>(0);

  // מיון לפי יום ושעה
  const sortedPois = [...pois].sort((a, b) => {
    const dateA = new Date(`${a.date} ${a.arrivalTime}`);
    const dateB = new Date(`${b.date} ${b.arrivalTime}`);
    return dateA.getTime() - dateB.getTime();
  });

  // חישוב ממוצע דירוגים
  const getAverageRating = (poiId: string) => {
    const poiRatings = ratings.filter(r => r.poiId === poiId);
    if (poiRatings.length === 0) return 0;
    const sum = poiRatings.reduce((acc, r) => acc + r.rating, 0);
    return sum / poiRatings.length;
  };

  // קבלת דירוג של בן משפחה לנקודת עניין
  const getMemberRating = (poiId: string, memberName: string) => {
    const rating = ratings.find(r => r.poiId === poiId && r.familyMember === memberName);
    return rating?.rating || 0;
  };

  // שמירת דירוג
  const saveRating = async (poiId: string) => {
    if (!selectedMember || ratingValue === 0) return;

    // בדיקה אם כבר קיים דירוג
    const existingRating = ratings.find(
      r => r.poiId === poiId && r.familyMember === selectedMember
    );

    if (existingRating) {
      // עדכון דירוג קיים
      await db.transact(
        db.tx.ratings[existingRating.id].update({
          rating: ratingValue,
          timestamp: Date.now(),
        })
      );
    } else {
      // יצירת דירוג חדש
      const ratingId = crypto.randomUUID();
      await db.transact(
        db.tx.ratings[ratingId].update({
          poiId,
          familyMember: selectedMember,
          rating: ratingValue,
          timestamp: Date.now(),
        })
      );
    }

    // איפוס הטופס
    setSelectedMember('');
    setRatingValue(0);
  };

  const toggleExpand = (poiId: string) => {
    setExpandedPoi(expandedPoi === poiId ? null : poiId);
  };

  return (
    <div className="space-y-4">
      {sortedPois.map((poi, index) => {
        const avgRating = getAverageRating(poi.id);
        const isExpanded = expandedPoi === poi.id;

        return (
          <motion.div
            key={poi.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="border-2 border-gray-200 rounded-xl overflow-hidden hover:shadow-xl transition-shadow duration-300"
          >
            {/* כותרת ראשית */}
            <div
              onClick={() => toggleExpand(poi.id)}
              className="cursor-pointer bg-gradient-to-r from-gray-50 to-gray-100 p-4 hover:from-gray-100 hover:to-gray-200 transition-colors"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className={`${dayColors[poi.day]} text-white text-sm font-bold px-3 py-1 rounded-full`}>
                      יום {poi.day}
                    </span>
                    <h3 className="text-xl font-bold text-gray-800">{poi.name}</h3>
                    <span className="text-2xl">{suitableForEmoji[poi.suitableFor]}</span>
                  </div>
                  
                  <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                    <span>📅 {new Date(poi.date).toLocaleDateString('he-IL')}</span>
                    <span>🕐 {poi.arrivalTime}</span>
                    <span>⏱️ {poi.duration}</span>
                  </div>
                </div>

                {/* דירוג ממוצע */}
                <div className="text-center">
                  <div className="text-3xl font-bold text-yellow-500">
                    {avgRating > 0 ? avgRating.toFixed(1) : '—'}
                  </div>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map(star => (
                      <span
                        key={star}
                        className={`text-xl ${
                          star <= Math.round(avgRating) ? 'text-yellow-500' : 'text-gray-300'
                        }`}
                      >
                        ★
                      </span>
                    ))}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {ratings.filter(r => r.poiId === poi.id).length} דירוגים
                  </p>
                </div>
              </div>
            </div>

            {/* תוכן מורחב */}
            <AnimatePresence>
              {isExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="bg-white"
                >
                  <div className="p-6 border-t-2 border-gray-200">
                    {/* תיאור */}
                    <p className="text-gray-700 mb-4 leading-relaxed">{poi.description}</p>

                    {/* פרטים */}
                    <div className="grid md:grid-cols-2 gap-4 mb-6">
                      <div className="bg-blue-50 p-4 rounded-lg">
                        <h4 className="font-semibold text-blue-900 mb-2">💰 עלויות</h4>
                        {poi.adultCost > 0 ? (
                          <>
                            <p className="text-sm">מבוגרים: {poi.currency}{poi.adultCost}</p>
                            <p className="text-sm">ילדים: {poi.currency}{poi.childCost}</p>
                          </>
                        ) : (
                          <p className="text-sm font-bold text-green-600">חינם! 🎉</p>
                        )}
                      </div>

                      <div className="bg-purple-50 p-4 rounded-lg">
                        <h4 className="font-semibold text-purple-900 mb-2">👥 מתאים ל</h4>
                        <p className="text-sm">
                          {poi.suitableFor === 'both' && 'כל המשפחה 👨‍👩‍👧‍👦'}
                          {poi.suitableFor === 'children' && 'ילדים 👶'}
                          {poi.suitableFor === 'adults' && 'מבוגרים 👔'}
                        </p>
                      </div>
                    </div>

                    {/* קישור לאתר */}
                    {poi.website && (
                      <a
                        href={poi.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block mb-6 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all shadow-md hover:shadow-lg font-medium"
                      >
                        🔗 בקר באתר הרשמי
                      </a>
                    )}

                    {/* דירוגים קיימים */}
                    <div className="mb-6">
                      <h4 className="font-bold text-lg mb-3">⭐ דירוגי המשפחה</h4>
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                        {familyMembers.map(member => {
                          const memberRating = getMemberRating(poi.id, member.name);
                          return (
                            <div
                              key={member.id}
                              className={`p-3 rounded-lg border-2 ${
                                memberRating > 0
                                  ? 'border-yellow-400 bg-yellow-50'
                                  : 'border-gray-200 bg-gray-50'
                              }`}
                            >
                              <p className="text-sm font-semibold text-gray-800 mb-1">
                                {member.name}
                              </p>
                              <div className="flex gap-1">
                                {[1, 2, 3, 4, 5].map(star => (
                                  <span
                                    key={star}
                                    className={`text-lg ${
                                      star <= memberRating ? 'text-yellow-500' : 'text-gray-300'
                                    }`}
                                  >
                                    ★
                                  </span>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* טופס דירוג */}
                    <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-6 rounded-xl border-2 border-indigo-200">
                      <h4 className="font-bold text-lg mb-4 text-indigo-900">
                        ⭐ הוסף את הדירוג שלך
                      </h4>
                      
                      <div className="space-y-4">
                        {/* בחירת בן משפחה */}
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">
                            מי אתה?
                          </label>
                          <select
                            value={selectedMember}
                            onChange={e => setSelectedMember(e.target.value)}
                            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all"
                          >
                            <option value="">-- בחר בן משפחה --</option>
                            {familyMembers.map(member => (
                              <option key={member.id} value={member.name}>
                                {member.name} ({member.role === 'adult' ? 'מבוגר' : 'ילד'})
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* בחירת כוכבים */}
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">
                            דירוג (1-5 כוכבים)
                          </label>
                          <div className="flex gap-2">
                            {[1, 2, 3, 4, 5].map(star => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => setRatingValue(star)}
                                onMouseEnter={() => setHoveredStar(star)}
                                onMouseLeave={() => setHoveredStar(0)}
                                className="text-5xl transition-transform hover:scale-125 focus:outline-none"
                              >
                                <span
                                  className={
                                    star <= (hoveredStar || ratingValue)
                                      ? 'text-yellow-500'
                                      : 'text-gray-300'
                                  }
                                >
                                  ★
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* כפתור שמירה */}
                        <button
                          onClick={() => saveRating(poi.id)}
                          disabled={!selectedMember || ratingValue === 0}
                          className="w-full px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg hover:from-indigo-600 hover:to-purple-700 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg font-bold text-lg"
                        >
                          💾 שמור דירוג
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
}


/**
 * סקריפט לאתחול נתונים ב-Instant.dev
 * להרצה: npx tsx scripts/initData.ts
 */

import { init } from '@instantdb/react';
import { pois } from '../data/pois';
import { familyMembers } from '../data/familyMembers';

const APP_ID = '6f5c55b4-f51e-4975-9473-ac643ad48571';

const db = init({ appId: APP_ID });

async function initializeData() {
  console.log('🚀 מתחיל אתחול נתונים...');

  try {
    // אתחול נקודות עניין
    console.log(`📍 מאתחל ${pois.length} נקודות עניין...`);
    for (const poi of pois) {
      await db.transact(
        db.tx.pois[db.id()].update({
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
      console.log(`  ✅ ${poi.name}`);
    }

    // אתחול בני משפחה
    console.log(`\n👨‍👩‍👧‍👦 מאתחל ${familyMembers.length} בני משפחה...`);
    for (const member of familyMembers) {
      await db.transact(
        db.tx.familyMembers[db.id()].update({
          name: member.name,
          role: member.role,
          age: member.age || 0,
        })
      );
      console.log(`  ✅ ${member.name}`);
    }

    console.log('\n🎉 אתחול הושלם בהצלחה!');
    process.exit(0);
  } catch (error) {
    console.error('❌ שגיאה באתחול:', error);
    process.exit(1);
  }
}

initializeData();


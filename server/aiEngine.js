/**
 * GenAI Advisory Engine for ClearAir.
 * Uses Google Gemini API when GEMINI_API_KEY is available, with an automatic
 * context-aware local advisory engine fallback so the app works immediately.
 */

function buildSystemContext({ airQuality, profile, impact }) {
  const city = airQuality?.city || 'your city';
  const usAqi = airQuality?.usAqi ?? 'N/A';
  const pm25 = airQuality?.pm25 ?? 'N/A';
  const no2 = airQuality?.no2 ?? 'N/A';
  const bestWin = airQuality?.bestVentilationWindow?.hour || '14:00';
  const peakWin = airQuality?.peakSmogWindow?.hour || '21:00';

  const householdBits = [];
  if (profile?.hasKids) householdBits.push('children');
  if (profile?.hasSeniors) householdBits.push('older adults/seniors');
  if (profile?.hasAsthma) householdBits.push('asthma/respiratory sensitivity');
  if (profile?.hasPets) householdBits.push('pets');

  return [
    `You are ClearAir, a practical, empathetic GenAI Urban Air Quality & Winter Smog Assistant.`,
    `Current Location: ${city} (${airQuality?.country || ''})`,
    `Live Air Quality: US AQI ${usAqi} (${airQuality?.classification?.level || 'Unknown'}), PM2.5 ${pm25} µg/m³, PM10 ${airQuality?.pm10 ?? 'N/A'} µg/m³, NO2 ${no2} µg/m³.`,
    `Weather: ${airQuality?.tempC ?? 'N/A'}°C, Humidity ${airQuality?.humidity ?? 'N/A'}%, Wind ${airQuality?.windKmh ?? 'N/A'} km/h.`,
    `Diurnal Windows: Cleanest ventilation window ~${bestWin}; worst inversion smog peak ~${peakWin}.`,
    `Household Profile: ${householdBits.length ? householdBits.join(', ') : 'general adult household'}; commute: ${profile?.commute || 'car'}; cooking/heating: ${profile?.heating || 'gas'}; purifier: ${profile?.hasPurifier ? 'yes' : 'no'}.`,
    `Active Sustainable Swaps (${impact?.activeCount ?? 0}): ${impact?.activeSwaps?.map((s) => s.title).join('; ') || 'none selected yet'}.`,
    `Estimated Exposure Reduction: ${impact?.totalExposureReductionPct ?? 0}% (${impact?.pm25Saved ?? 0} µg/m³ PM2.5 saved), ${impact?.weeklyCo2SavedKg ?? 0} kg CO2e/week avoided.`,
    `Instructions: Give concrete, location-tailored, science-backed advice on low-emission daily routines, indoor air quality hacks, and sustainable alternatives. Always explain the direct health or emissions impact of each choice clearly in plain language. Use bullet points and concise sections.`
  ].join('\n');
}

function buildLocalSmartReply(question, { airQuality, profile, impact }) {
  const q = (question || '').toLowerCase();
  const city = airQuality?.city || 'your area';
  const usAqi = airQuality?.usAqi ?? 150;
  const pm25 = airQuality?.pm25 ?? 65;
  const bestWin = airQuality?.bestVentilationWindow?.hour || '14:00';
  const bestPm = airQuality?.bestVentilationWindow?.pm25 ?? Math.round(pm25 * 0.7);
  const peakWin = airQuality?.peakSmogWindow?.hour || '21:00';

  if (q.includes('diy') || q.includes('purifier') || q.includes('corsi') || q.includes('filter')) {
    return [
      `### DIY Air Purifier for ${city} (Under \$45)`,
      `With outdoor PM2.5 at **${pm25} µg/m³** (US AQI **${usAqi}**), building a **Corsi-Rosenthal Box** is the fastest high-CADR indoor hack:`,
      `- **Materials:** Four 20×20×1" **MERV-13** furnace filters, one 20" box fan, duct tape, and the fan's cardboard box.`,
      `- **Assembly:** Tape the 4 filters into a cube (arrows pointing inward), seal the bottom with cardboard, and tape the fan on top blowing **upward**.`,
      `- **Direct Impact:** Delivers 350–500 CFM of clean air—cutting bedroom PM2.5 by **40–55% within 45 minutes** for ~\$35–\$45.`
    ].join('\n\n');
  }

  if (q.includes('child') || q.includes('kid') || q.includes('play') || q.includes('school') || q.includes('outside')) {
    const safeText =
      usAqi <= 100
        ? `At **US AQI ${usAqi}**, outdoor play is generally safe—just avoid heavy exertion right next to busy roads.`
        : usAqi <= 150
          ? `At **US AQI ${usAqi}**, limit vigorous outdoor play to **20–30 minutes** around **${bestWin}** when PM2.5 dips to ~**${bestPm} µg/m³**.`
          : `At **US AQI ${usAqi} (${airQuality?.classification?.level})**, outdoor sports are **not recommended** for children today. Move play indoors with filtered air, and if commuting to school, use a snug **KF94 / N95** kids' mask.`;

    return [
      `### Outdoor & School Guidance for ${city}`,
      safeText,
      `- **Why kids need extra care:** Children breathe ~50% more air per kg of body weight than adults, and winter inversions peak around **${peakWin}**.`,
      `- **Direct Impact of Timing:** Shifting a 30-minute outdoor break from peak morning/evening smog to **${bestWin}** reduces inhaled PM2.5 dose by roughly **30–40%**.`
    ].join('\n\n');
  }

  if (q.includes('whatsapp') || q.includes('community') || q.includes('neighbor') || q.includes('rwa') || q.includes('burn')) {
    return [
      `### Community Message Draft (Ready to Share)`,
      `> *Hi neighbors! With ${city}'s AQI at **${usAqi}** today, winter inversion is trapping smoke right at breathing height. A few small collective shifts make a huge difference:*`,
      `> 1. *Please avoid burning dry leaves or garden waste—one bonfire emits as much PM2.5 as hundreds of cars.*`,
      `> 2. *Carpool or group school runs where possible (even 3 shared trips/week cuts ~9.4 kg CO₂e per family).*`,
      `> 3. *Ventilate homes briefly around **${bestWin}** when the smog layer lifts, and keep windows sealed after sunset.*`,
      `**Direct Impact:** If just **20 households** in your block adopt these swaps, your neighborhood avoids **~${Math.round((impact?.weeklyCo2SavedKg || 15) * 20)} kg CO₂e/week** and eliminates localized smoke plumes.`
    ].join('\n\n');
  }

  if (q.includes('cook') || q.includes('gas') || q.includes('indoor') || q.includes('kitchen')) {
    return [
      `### Cutting Indoor Cooking & Heating Smog`,
      `When windows stay closed in winter, indoor combustion quickly becomes your #1 pollution source:`,
      `- **Swap to Electric:** Use an electric kettle, rice cooker, or single induction burner instead of gas for boiling and simmering (**~16% lower indoor peak exposure**).`,
      `- **Ventilation Habit:** Start your range hood **2 minutes before** lighting the burner and keep lids on pots.`,
      `- **No Dry Sweeping:** Wet-mop entryways daily so settled street soot isn't kicked back into the air (**~11–12% lower resuspended dust**).`
    ].join('\n\n');
  }

  // General tailored summary
  return [
    `### ClearAir Action Plan for ${city} (AQI ${usAqi})`,
    `Here is how to protect ${profile?.hasKids || profile?.hasSeniors || profile?.hasAsthma ? 'your sensitive family members' : 'your household'} today while lowering local emissions:`,
    `1. **Time Your Airing:** Open windows for 15–20 mins around **${bestWin}** (forecast low ~**${bestPm} µg/m³**), then seal drafts before **${peakWin}**.`,
    `2. **Clean Indoor Zone:** ${profile?.hasPurifier ? 'Keep your purifier running on medium in the main living/sleeping room.' : 'Build a \$35–\$45 Corsi-Rosenthal MERV-13 box fan filter to cut indoor PM2.5 by ~40–50%.'}`,
    `3. **Low-Emission Swap:** ${profile?.commute === 'car' ? 'Replacing 3 solo cold-start car trips with metro/carpool saves **9.4 kg CO₂e/week** and cuts commuter NO₂ inhalation.' : 'Keep using low-emission transit and wear an N95/FFP2 mask along busy roads.'}`,
    `**Your Current Impact:** With **${impact?.activeCount ?? 0}** active swaps, you are reducing personal PM2.5 exposure by **${impact?.totalExposureReductionPct ?? 0}%** (**${impact?.pm25Saved ?? 0} µg/m³** saved) and avoiding **${impact?.weeklyCo2SavedKg ?? 0} kg CO₂e/week**.`
  ].join('\n\n');
}

export async function generateAdvisory({ question, airQuality, profile, impact, apiKeyOverride }) {
  const apiKey = (apiKeyOverride || process.env.GEMINI_API_KEY || '').trim();
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

  if (apiKey) {
    try {
      const systemContext = buildSystemContext({ airQuality, profile, impact });
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(12000),
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: systemContext }]
          },
          contents: [
            {
              role: 'user',
              parts: [{ text: question }]
            }
          ],
          generationConfig: {
            temperature: 0.5,
            maxOutputTokens: 700
          }
        })
      });

      if (!response.ok) {
        throw new Error(`Gemini HTTP ${response.status}`);
      }

      const data = await response.json();
      const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('')?.trim();
      if (text) {
        return {
          mode: 'gemini-live',
          model,
          reply: text
        };
      }
    } catch (err) {
      return {
        mode: 'local-smart-engine',
        fallbackReason: err.message,
        reply: buildLocalSmartReply(question, { airQuality, profile, impact })
      };
    }
  }

  return {
    mode: 'local-smart-engine',
    reply: buildLocalSmartReply(question, { airQuality, profile, impact })
  };
}

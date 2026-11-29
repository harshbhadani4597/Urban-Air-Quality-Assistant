import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyAqi } from '../server/airQuality.js';
import { buildTailoredRoutine, calculateImpact } from '../server/impactEngine.js';
import { generateAdvisory } from '../server/aiEngine.js';

test('classifyAqi categorizes US AQI thresholds accurately', () => {
  assert.equal(classifyAqi(35).level, 'Good');
  assert.equal(classifyAqi(85).level, 'Moderate');
  assert.equal(classifyAqi(135).level, 'Unhealthy for Sensitive Groups');
  assert.equal(classifyAqi(175).level, 'Unhealthy');
  assert.equal(classifyAqi(240).level, 'Very Unhealthy');
  assert.equal(classifyAqi(340).level, 'Hazardous');
});

test('buildTailoredRoutine incorporates best ventilation window and household profile', () => {
  const sampleAq = {
    city: 'New Delhi',
    usAqi: 280,
    pm25: 150,
    bestVentilationWindow: { hour: '14:00', pm25: 95, usAqi: 170 },
    peakSmogWindow: { hour: '21:00', pm25: 210, usAqi: 310 }
  };
  const routine = buildTailoredRoutine(sampleAq, {
    hasKids: true,
    hasAsthma: true,
    commute: 'car',
    heating: 'gas'
  });

  assert.equal(routine.length, 4);
  assert.ok(routine[1].actions[0].includes('14:00'));
  assert.ok(routine[0].actions[1].includes('Recirculate'));
  assert.ok(routine[3].actions[2].includes('inhalers'));
});

test('calculateImpact computes personal and community impact metrics', () => {
  const sampleAq = { pm25: 100 };
  const impact = calculateImpact(sampleAq, ['corsi-rosenthal', 'transit-carpool'], 20);

  assert.equal(impact.activeCount, 2);
  assert.equal(impact.basePm25, 100);
  // 1 - (1 - 0.38) * (1 - 0.08) = 1 - 0.5704 = 0.4296 -> 43%
  assert.equal(impact.totalExposureReductionPct, 43);
  assert.equal(impact.effectivePm25, 57);
  assert.equal(impact.weeklyCo2SavedKg, 9.4);
  assert.equal(impact.communityCo2SavedKg, 188);
});

test('generateAdvisory provides tailored local smart engine reply without API key', async () => {
  const res = await generateAdvisory({
    question: 'How do I build a DIY air purifier under $45?',
    airQuality: {
      city: 'Lahore',
      usAqi: 310,
      pm25: 170,
      bestVentilationWindow: { hour: '14:00', pm25: 110 },
      peakSmogWindow: { hour: '21:00', pm25: 220 }
    },
    profile: { hasKids: true },
    impact: { activeCount: 1, totalExposureReductionPct: 14, pm25Saved: 23.8, weeklyCo2SavedKg: 1.5 }
  });

  assert.equal(res.mode, 'local-smart-engine');
  assert.ok(res.reply.includes('Corsi-Rosenthal'));
  assert.ok(res.reply.includes('Lahore'));
});

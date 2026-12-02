// Entry point for Loamwick Gardens: boots pure terraced hydrology simulation, scales canvas, and drives the render loop.

import { WORLD_HEIGHT, WORLD_WIDTH } from './sim/layout.js';
import { createGardenState } from './sim/state.js';
import { evaluateAllTerraceFlows } from './sim/hydrology.js';
import { getCropRootProfile } from './sim/rootDepth.js';
import { getTodayWeather } from './sim/weather.js';
import { getSeasonInfo } from './data/seasons.js';
import { drawBrazierThermalZone, drawCompanionAuraLinks } from './render/companionAuras.js';
import { drawAtmosphereFixtures } from './render/drawAtmosphere.js';
import { drawRaisedBeds } from './render/drawBeds.js';
import { drawActionCallout, drawGardenBees } from './render/drawBees.js';
import { drawCalendarPanel } from './render/drawCalendarPanel.js';
import { drawGardener } from './render/drawGardener.js';
import { drawHotbar, drawPauseOverlay, drawToastBanner, drawTopHud } from './render/drawHud.js';
import { drawInventoryPanel } from './render/drawInventoryPanel.js';
import { drawVillageOrdersCard } from './render/drawOrdersCard.js';
import { drawSilverSlugThreats } from './render/drawPests.js';
import { drawDaylightOverlay, drawGardenBackdrop } from './render/drawSky.js';
import { drawSpringRunnel, drawTerraceWallAndSluices } from './render/drawTerraceWall.js';
import { drawYardStructures } from './render/drawYard.js';
import { drawPollinationLinks } from './render/hybridBlooms.js';
import { createParticleSystem, updateAndDrawParticles } from './render/particles.js';
import { drawAlmanacModal } from './ui/almanac.js';
import { drawDaySummaryModal } from './ui/daySummary.js';
import { bindGardenInput, updateGardenerMovement } from './ui/input.js';
import { drawShopModal } from './ui/shop.js';
import {
  playCoinSound,
  playErrorBump,
  playHarvestSound,
  playNewDayChime,
  playPlantSound,
  playWaterSound,
  setAudioMuted,
  toggleAudioMute,
} from './audio/sfx.js';
import { clearSavedGarden, loadGardenState, saveGardenState } from './save/saveGame.js';

export function bootLoamwickGardens() {
  const canvas = document.getElementById('garden-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const state = loadGardenState(createGardenState());
  evaluateAllTerraceFlows(state);
  getCropRootProfile(state.selectedSeedId);
  setAudioMuted(state.muted);
  const particles = createParticleSystem();

  const callbacks = {
    onFeedback(text, kind = 'info') {
      state.toast = { text, timer: 4.0, kind };
      if (kind === 'water') playWaterSound();
      else if (kind === 'plant') playPlantSound();
      else if (kind === 'harvest') playHarvestSound();
      else if (kind === 'coin') playCoinSound();
      else if (kind === 'warn') playErrorBump();
    },
    onToggleMute() {
      state.muted = toggleAudioMute();
      state.toast = { text: state.muted ? 'Audio muted.' : 'Audio enabled.', timer: 2.2, kind: 'info' };
      saveGardenState(state);
    },
    onNewDay() {
      playNewDayChime();
    },
    onSave() {
      saveGardenState(state);
    },
    onResetSave() {
      clearSavedGarden();
      saveGardenState(state);
      state.toast = { text: 'Started a fresh Loamwick Gardens allotment!', timer: 3.5, kind: 'info' };
    },
  };

  const { keys } = bindGardenInput(canvas, state, particles, callbacks);

  function handleResize() {
    const scale = Math.min(window.innerWidth / WORLD_WIDTH, window.innerHeight / WORLD_HEIGHT);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.style.width = `${Math.floor(WORLD_WIDTH * scale)}px`;
    canvas.style.height = `${Math.floor(WORLD_HEIGHT * scale)}px`;
    canvas.width = Math.round(WORLD_WIDTH * dpr);
    canvas.height = Math.round(WORLD_HEIGHT * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  window.addEventListener('resize', handleResize);
  handleResize();

  let lastTime = performance.now();
  let elapsed = 0;

  function frame(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (!state.paused) {
      elapsed += dt;
      updateSimulationTimers(state, dt);
      updateGardenerMovement(state, keys, dt);
    }

    renderFrame(ctx, state, particles, dt, elapsed);
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

function updateSimulationTimers(state, dt) {
  if (!state.modal && state.timeOfDay < 0.94) {
    state.timeOfDay = Math.min(0.94, state.timeOfDay + dt * 0.0045);
  }
  if (state.toast && state.toast.timer > 0) {
    state.toast.timer = Math.max(0, state.toast.timer - dt);
  }
  if (state.actionCallout && state.actionCallout.timer > 0) {
    state.actionCallout.timer = Math.max(0, state.actionCallout.timer - dt);
  }
  for (const bed of state.beds) {
    if (bed.bounceTimer > 0) bed.bounceTimer = Math.max(0, bed.bounceTimer - dt);
    if (bed.stagePopTimer > 0) bed.stagePopTimer = Math.max(0, bed.stagePopTimer - dt);
    if (bed.compostGlow > 0) bed.compostGlow = Math.max(0, bed.compostGlow - dt * 0.7);
  }
}

function renderFrame(ctx, state, particles, dt, elapsed) {
  const season = getSeasonInfo(state.seasonIndex);
  const weather = getTodayWeather(state);

  drawGardenBackdrop(ctx, state);
  drawSpringRunnel(ctx, state, elapsed);
  drawYardStructures(ctx, state, elapsed);
  drawAtmosphereFixtures(ctx, state, elapsed);
  drawRaisedBeds(ctx, state, elapsed);
  drawTerraceWallAndSluices(ctx, state, elapsed);
  drawBrazierThermalZone(ctx, state, elapsed);
  drawSilverSlugThreats(ctx, state, elapsed);
  drawGardener(ctx, state, elapsed);
  drawGardenBees(ctx, state, elapsed);
  drawCompanionAuraLinks(ctx, state);
  drawPollinationLinks(ctx, state, elapsed);
  updateAndDrawParticles(ctx, particles, state.paused ? 0 : dt, season.id, weather.id);
  drawDaylightOverlay(ctx, state);
  drawActionCallout(ctx, state);

  drawInventoryPanel(ctx, state);
  drawCalendarPanel(ctx, state);
  drawVillageOrdersCard(ctx, state);
  drawTopHud(ctx, state);
  drawHotbar(ctx, state);
  drawToastBanner(ctx, state);

  drawShopModal(ctx, state);
  drawAlmanacModal(ctx, state);
  drawDaySummaryModal(ctx, state);
  drawPauseOverlay(ctx, state);
}

bootLoamwickGardens();

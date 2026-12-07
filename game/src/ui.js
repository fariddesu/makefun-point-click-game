// DOM HUD synchronization: dialogue box + portrait, 2-slot satchel strip, action cursor badge, and victory card.

import { drawInventoryIcon, drawSpeakerPortrait } from './characters.js';
import { describeCursorAction } from './interactions.js';
import { getHotspotById, ITEMS } from './scene-data.js';
import { countHeldItems, getPuzzleStep } from './state.js';

export function createHudController() {
  const els = {
    phasePill: document.getElementById('phase-pill'),
    modeBtn: document.getElementById('btn-mode'),
    modeLabel: document.getElementById('mode-label'),
    soundBtn: document.getElementById('btn-sound'),
    soundLabel: document.getElementById('sound-label'),
    helpBtn: document.getElementById('btn-help'),
    helpCloseBtn: document.getElementById('btn-help-close'),
    helpDrawer: document.getElementById('help-drawer'),
    restartBtn: document.getElementById('btn-restart'),
    playAgainBtn: document.getElementById('btn-play-again'),
    admireBtn: document.getElementById('btn-admire'),
    victoryCard: document.getElementById('victory-card'),
    victoryMoves: document.getElementById('victory-moves'),
    portraitCanvas: document.getElementById('portrait-canvas'),
    speakerName: document.getElementById('speaker-name'),
    speakerRole: document.getElementById('speaker-role'),
    dialogueText: document.getElementById('dialogue-text'),
    invCount: document.getElementById('inv-count'),
    cursorBadge: document.getElementById('cursor-badge'),
    cursorIcon: document.getElementById('cursor-icon'),
    cursorText: document.getElementById('cursor-text'),
    slots: [
      document.getElementById('inv-slot-0'),
      document.getElementById('inv-slot-1'),
    ],
  };

  let lastPortraitKey = '';
  let lastInvKey = '';

  function sync(state, canvasEl) {
    // Phase progress pill
    const progress = getPuzzleStep(state);
    els.phasePill.textContent = progress.label;
    els.phasePill.className = `phase-pill ${progress.tone === 'warm' ? 'warm' : progress.tone === 'lit' ? 'lit' : ''}`;

    // Mode & Sound buttons
    els.modeLabel.textContent = state.mode === 'look' ? 'Look' : 'Use';
    els.modeBtn.classList.toggle('active-mode', state.mode === 'look');
    els.soundLabel.textContent = state.soundEnabled ? 'On' : 'Muted';
    els.helpDrawer.classList.toggle('hidden', !state.helpOpen);

    // Dialogue bar & painted speaker portrait
    els.speakerName.textContent = state.dialogue.name;
    els.speakerRole.textContent = state.dialogue.role;
    els.dialogueText.textContent = state.dialogue.text;
    const portraitKey = `${state.dialogue.speaker}:${state.dialogue.mood}`;
    if (portraitKey !== lastPortraitKey) {
      drawSpeakerPortrait(els.portraitCanvas, state.dialogue.speaker, state.dialogue.mood);
      lastPortraitKey = portraitKey;
    }

    // Inventory strip (2 slots)
    const held = countHeldItems(state);
    const invKey = JSON.stringify({ inv: state.inventory, sel: state.selectedItemId });
    if (invKey !== lastInvKey) {
      els.invCount.textContent = `${held} / 2`;
      els.slots.forEach((btn, idx) => {
        const entry = state.inventory[idx];
        const iconCanvas = btn.querySelector('.inv-icon-canvas');
        const nameEl = btn.querySelector('.inv-item-name');
        const subEl = btn.querySelector('.inv-item-sub');

        btn.classList.remove('empty', 'selected', 'spent');
        if (!entry) {
          btn.classList.add('empty');
          nameEl.textContent = `Slot ${idx + 1}`;
          subEl.textContent = 'Search the room';
          drawInventoryIcon(iconCanvas, null, false);
        } else {
          const item = ITEMS[entry.id];
          const isUsed = entry.status === 'used';
          if (isUsed) btn.classList.add('spent');
          if (!isUsed && state.selectedItemId === entry.id) btn.classList.add('selected');
          nameEl.textContent = item.name;
          subEl.textContent = isUsed
            ? item.usedSubtitle
            : state.selectedItemId === entry.id
              ? 'Equipped · Click target'
              : item.subtitle;
          drawInventoryIcon(iconCanvas, entry.id, isUsed);
        }
      });
      lastInvKey = invKey;
    }

    // Victory overlay
    const showWin = state.flags.beaconLit && !state.victoryDismissed;
    els.victoryCard.classList.toggle('hidden', !showWin);
    if (showWin) {
      els.victoryMoves.textContent = `Actions: ${state.memory.actionsCount}`;
    }

    // Custom hover / keyboard action cursor badge
    const activeSpotId = state.pointer.hoveredHotspotId || state.pointer.keyboardFocusId;
    const spot = activeSpotId ? getHotspotById(activeSpotId) : null;
    const showCursor = (state.pointer.inside || Boolean(state.pointer.keyboardFocusId)) && !state.helpOpen && !showWin;

    if (!showCursor) {
      els.cursorBadge.classList.add('hidden');
    } else {
      const desc = describeCursorAction(state, spot);
      els.cursorIcon.textContent = desc.icon;
      els.cursorText.textContent = desc.text;
      els.cursorBadge.classList.toggle('look-mode', desc.look);
      els.cursorBadge.classList.remove('hidden');

      const rect = canvasEl.getBoundingClientRect();
      const scaleX = rect.width / canvasEl.width;
      const scaleY = rect.height / canvasEl.height;
      const badgeW = els.cursorBadge.offsetWidth || 195;

      // Keep hotspot action badges in clean open sky clear of prop dials and neighboring pills
      if (spot && spot.id === 'copper_burner') {
        els.cursorBadge.style.left = `${Math.max(12, 286 * scaleX)}px`;
        els.cursorBadge.style.top = `${196 * scaleY}px`;
      } else if (spot && spot.id === 'chime_lock') {
        els.cursorBadge.style.left = `${734 * scaleX}px`;
        els.cursorBadge.style.top = `${168 * scaleY}px`;
      } else {
        const anchorX = state.pointer.inside
          ? state.pointer.x * scaleX
          : spot
            ? (spot.rect.x + spot.rect.w / 2) * scaleX
            : rect.width / 2;
        const anchorY = state.pointer.inside
          ? state.pointer.y * scaleY
          : spot
            ? (spot.rect.y + spot.rect.h * 0.42) * scaleY
            : rect.height / 2;

        const flipLeft = anchorX > rect.width * 0.56;
        const rawX = flipLeft ? anchorX - badgeW - 24 : anchorX;
        const clampedX = Math.max(12, Math.min(rect.width - badgeW - 20, rawX));
        const clampedY = Math.max(46, Math.min(rect.height - 16, anchorY));
        els.cursorBadge.style.left = `${clampedX}px`;
        els.cursorBadge.style.top = `${clampedY}px`;
      }
    }
  }

  return { els, sync };
}

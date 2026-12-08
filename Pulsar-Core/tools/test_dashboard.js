#!/usr/bin/env node
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

for (const platform of ['Linux', 'Windows']) {
  const html = fs.readFileSync(path.join(__dirname, '..', platform, 'resources', 'index.html'), 'utf8');
  assert.match(html, /document\.body\.classList\.add\('dashboard-shell'\)/,
    `${platform}: the dashboard is the default desktop shell`);
  for (const id of ['homeDashboard', 'dashSearch', 'dashFeaturePlay', 'dashRecentGrid', 'dashAlbumGrid', 'dashboardNowPlaying', 'dashLyricsPreview']) {
    assert.match(html, new RegExp(`id="${id}"`), `${platform}: dashboard includes ${id}`);
  }
  const library = html.match(/function renderLibrary\(\)\{([\s\S]*?)\n  \}\n\n  function renderDashboard\(/);
  assert.ok(library, `${platform}: dashboard is rendered with the library state`);
  assert.match(library[1], /renderDashboard\(\)/,
    `${platform}: library changes refresh dashboard cards`);
  const dashboard = html.match(/function renderDashboard\(\)\{([\s\S]*?)\n  function syncDashboardNowPlaying\(/);
  assert.ok(dashboard, `${platform}: dashboard rendering is implemented`);
  assert.match(dashboard[1], /addedAt/,
    `${platform}: recent-track cards follow persisted recently-added ordering`);
  assert.match(dashboard[1], /t\('Twoja muzyka'\).*pluralTracks\(tracks\.length\)/,
    `${platform}: library counts use the selected language's pluralization`);
  assert.match(dashboard[1], /syncDashboardNowPlaying\(\)/,
    `${platform}: rendering keeps the now-playing rail current`);
  assert.match(html, /dashboardEl\.addEventListener\('click'/,
    `${platform}: dashboard track and album cards are interactive`);
  assert.match(html, /dashSearchEl\.addEventListener\('input'/,
    `${platform}: dashboard search opens and filters the library`);
  const loadTrack = html.match(/async function loadTrack\(index, opts\)\{([\s\S]*?)\n  function nextTrack/);
  assert.ok(loadTrack, `${platform}: local track loading exists`);
  assert.match(loadTrack[1], /currentIndex = index;\s*try \{ syncDashboardNowPlaying\(\); \} catch\(e\)\{\}\s*if \(!queue\.length/,
    `${platform}: selecting a local track updates dashboard now-playing immediately`);
  assert.match(html, /body\.dashboard-shell:not\(\.retro-mode\):not\(\.fullscreen-mode\) \.home-dashboard \{[^}]*overflow-y:auto/,
    `${platform}: the dashboard scrolls within the player viewport`);
  assert.match(html, /body\.dashboard-shell\.fullscreen-mode \.home-dashboard \{ display:none !important; \}/,
    `${platform}: fullscreen hides the dashboard view`);
  console.log(`${platform}: dashboard shell and interaction checks passed`);
}

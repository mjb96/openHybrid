// ==========================================
// SERVICE WORKER (sw.js)
// ------------------------------------------
// Offline strategy:
//  - REQUIRED_ASSETS are cached ATOMICALLY (cache.addAll). If any single one
//    fails to download, the whole install rejects and the PREVIOUS working
//    cache is kept — the user is never left on a half-updated app.
//  - OPTIONAL_ASSETS (icons, map marker sprites) are best-effort and never
//    block activation.
//  - On activate we VALIDATE that the new cache actually holds every required
//    asset before deleting older caches, so an interrupted install can't purge
//    the last good version (no mixed-version app).
//
// REQUIRED_ASSETS is generated from the real ES-module import graph by
// scripts/gen-precache.mjs and enforced in CI by scripts/check-precache.mjs
// (a node --test), so a newly-added, offline-reachable module can never again
// be silently omitted from the cache.
// ==========================================
const CACHE_NAME = 'openhybrid-v122-h2e37b5a4b05a';

// GENERATED — do not hand-edit. Run: node scripts/gen-precache.mjs
const REQUIRED_ASSETS = [
  "./",
  "./LICENSES/Apache-2.0.txt",
  "./NOTICE.md",
  "./assets/exercises/ab_wheel_rollout-0.webp",
  "./assets/exercises/ab_wheel_rollout-1.webp",
  "./assets/exercises/arnold_press-0.webp",
  "./assets/exercises/arnold_press-1.webp",
  "./assets/exercises/back_extension-0.webp",
  "./assets/exercises/back_extension-1.webp",
  "./assets/exercises/back_squat-0.webp",
  "./assets/exercises/back_squat-1.webp",
  "./assets/exercises/band_chest_press-0.webp",
  "./assets/exercises/band_chest_press-1.webp",
  "./assets/exercises/band_curl-0.webp",
  "./assets/exercises/band_curl-1.webp",
  "./assets/exercises/band_face_pull-0.webp",
  "./assets/exercises/band_face_pull-1.webp",
  "./assets/exercises/band_good_morning-0.webp",
  "./assets/exercises/band_good_morning-1.webp",
  "./assets/exercises/band_kneeling_crunch-0.webp",
  "./assets/exercises/band_kneeling_crunch-1.webp",
  "./assets/exercises/band_lat_pulldown-0.webp",
  "./assets/exercises/band_lat_pulldown-1.webp",
  "./assets/exercises/band_lateral_raise-0.webp",
  "./assets/exercises/band_lateral_raise-1.webp",
  "./assets/exercises/band_leg_curl-0.webp",
  "./assets/exercises/band_leg_curl-1.webp",
  "./assets/exercises/band_overhead_triceps_extension-0.webp",
  "./assets/exercises/band_overhead_triceps_extension-1.webp",
  "./assets/exercises/band_pull_apart-0.webp",
  "./assets/exercises/band_pull_apart-1.webp",
  "./assets/exercises/band_pull_through-0.webp",
  "./assets/exercises/band_pull_through-1.webp",
  "./assets/exercises/band_romanian_deadlift-0.webp",
  "./assets/exercises/band_romanian_deadlift-1.webp",
  "./assets/exercises/band_row-0.webp",
  "./assets/exercises/band_row-1.webp",
  "./assets/exercises/band_triceps_pushdown-0.webp",
  "./assets/exercises/band_triceps_pushdown-1.webp",
  "./assets/exercises/barbell_bench_press-0.webp",
  "./assets/exercises/barbell_bench_press-1.webp",
  "./assets/exercises/barbell_bulgarian_split_squat-0.webp",
  "./assets/exercises/barbell_bulgarian_split_squat-1.webp",
  "./assets/exercises/barbell_curl-0.webp",
  "./assets/exercises/barbell_curl-1.webp",
  "./assets/exercises/barbell_floor_press-0.webp",
  "./assets/exercises/barbell_floor_press-1.webp",
  "./assets/exercises/barbell_glute_bridge-0.webp",
  "./assets/exercises/barbell_glute_bridge-1.webp",
  "./assets/exercises/barbell_hip_thrust-0.webp",
  "./assets/exercises/barbell_hip_thrust-1.webp",
  "./assets/exercises/barbell_overhead_press-0.webp",
  "./assets/exercises/barbell_overhead_press-1.webp",
  "./assets/exercises/barbell_reverse_lunge-0.webp",
  "./assets/exercises/barbell_reverse_lunge-1.webp",
  "./assets/exercises/barbell_row-0.webp",
  "./assets/exercises/barbell_row-1.webp",
  "./assets/exercises/barbell_shrug-0.webp",
  "./assets/exercises/barbell_shrug-1.webp",
  "./assets/exercises/barbell_standing_calf_raise-0.webp",
  "./assets/exercises/barbell_standing_calf_raise-1.webp",
  "./assets/exercises/barbell_step_up-0.webp",
  "./assets/exercises/barbell_step_up-1.webp",
  "./assets/exercises/bench_dip-0.webp",
  "./assets/exercises/bench_dip-1.webp",
  "./assets/exercises/bicycle_crunch-0.webp",
  "./assets/exercises/bicycle_crunch-1.webp",
  "./assets/exercises/bodyweight_squat-0.webp",
  "./assets/exercises/bodyweight_squat-1.webp",
  "./assets/exercises/bulgarian_split_squat-0.webp",
  "./assets/exercises/bulgarian_split_squat-1.webp",
  "./assets/exercises/cable_crunch-0.webp",
  "./assets/exercises/cable_crunch-1.webp",
  "./assets/exercises/cable_curl-0.webp",
  "./assets/exercises/cable_curl-1.webp",
  "./assets/exercises/cable_fly-0.webp",
  "./assets/exercises/cable_fly-1.webp",
  "./assets/exercises/cable_row-0.webp",
  "./assets/exercises/cable_row-1.webp",
  "./assets/exercises/cable_triceps_pushdown-0.webp",
  "./assets/exercises/cable_triceps_pushdown-1.webp",
  "./assets/exercises/chest_supported_dumbbell_row-0.webp",
  "./assets/exercises/chest_supported_dumbbell_row-1.webp",
  "./assets/exercises/chin_up-0.webp",
  "./assets/exercises/chin_up-1.webp",
  "./assets/exercises/close_grip_bench_press-0.webp",
  "./assets/exercises/close_grip_bench_press-1.webp",
  "./assets/exercises/concentration_curl-0.webp",
  "./assets/exercises/concentration_curl-1.webp",
  "./assets/exercises/conventional_deadlift-0.webp",
  "./assets/exercises/conventional_deadlift-1.webp",
  "./assets/exercises/dead_bug-0.webp",
  "./assets/exercises/dead_bug-1.webp",
  "./assets/exercises/dead_hang-0.webp",
  "./assets/exercises/dead_hang-1.webp",
  "./assets/exercises/deficit_deadlift-0.webp",
  "./assets/exercises/deficit_deadlift-1.webp",
  "./assets/exercises/diamond_push_up-0.webp",
  "./assets/exercises/diamond_push_up-1.webp",
  "./assets/exercises/dip-0.webp",
  "./assets/exercises/dip-1.webp",
  "./assets/exercises/dumbbell_bench_press-0.webp",
  "./assets/exercises/dumbbell_bench_press-1.webp",
  "./assets/exercises/dumbbell_curl-0.webp",
  "./assets/exercises/dumbbell_curl-1.webp",
  "./assets/exercises/dumbbell_floor_press-0.webp",
  "./assets/exercises/dumbbell_floor_press-1.webp",
  "./assets/exercises/dumbbell_fly-0.webp",
  "./assets/exercises/dumbbell_fly-1.webp",
  "./assets/exercises/dumbbell_front_squat-0.webp",
  "./assets/exercises/dumbbell_front_squat-1.webp",
  "./assets/exercises/dumbbell_hip_thrust-0.webp",
  "./assets/exercises/dumbbell_hip_thrust-1.webp",
  "./assets/exercises/dumbbell_lateral_raise-0.webp",
  "./assets/exercises/dumbbell_lateral_raise-1.webp",
  "./assets/exercises/dumbbell_lying_leg_curl-0.webp",
  "./assets/exercises/dumbbell_lying_leg_curl-1.webp",
  "./assets/exercises/dumbbell_pullover-0.webp",
  "./assets/exercises/dumbbell_pullover-1.webp",
  "./assets/exercises/dumbbell_romanian_deadlift-0.webp",
  "./assets/exercises/dumbbell_romanian_deadlift-1.webp",
  "./assets/exercises/dumbbell_shoulder_press-0.webp",
  "./assets/exercises/dumbbell_shoulder_press-1.webp",
  "./assets/exercises/dumbbell_shrug-0.webp",
  "./assets/exercises/dumbbell_shrug-1.webp",
  "./assets/exercises/dumbbell_sumo_squat-0.webp",
  "./assets/exercises/dumbbell_sumo_squat-1.webp",
  "./assets/exercises/dumbbell_triceps_kickback-0.webp",
  "./assets/exercises/dumbbell_triceps_kickback-1.webp",
  "./assets/exercises/ez_bar_bent_over_row-0.webp",
  "./assets/exercises/ez_bar_bent_over_row-1.webp",
  "./assets/exercises/ez_bar_close_grip_bench_press-0.webp",
  "./assets/exercises/ez_bar_close_grip_bench_press-1.webp",
  "./assets/exercises/ez_bar_curl-0.webp",
  "./assets/exercises/ez_bar_curl-1.webp",
  "./assets/exercises/ez_bar_drag_curl-0.webp",
  "./assets/exercises/ez_bar_drag_curl-1.webp",
  "./assets/exercises/ez_bar_floor_press-0.webp",
  "./assets/exercises/ez_bar_floor_press-1.webp",
  "./assets/exercises/ez_bar_front_raise-0.webp",
  "./assets/exercises/ez_bar_front_raise-1.webp",
  "./assets/exercises/ez_bar_glute_bridge-0.webp",
  "./assets/exercises/ez_bar_glute_bridge-1.webp",
  "./assets/exercises/ez_bar_overhead_triceps_extension-0.webp",
  "./assets/exercises/ez_bar_overhead_triceps_extension-1.webp",
  "./assets/exercises/ez_bar_pullover-0.webp",
  "./assets/exercises/ez_bar_pullover-1.webp",
  "./assets/exercises/ez_bar_reverse_curl-0.webp",
  "./assets/exercises/ez_bar_reverse_curl-1.webp",
  "./assets/exercises/ez_bar_romanian_deadlift-0.webp",
  "./assets/exercises/ez_bar_romanian_deadlift-1.webp",
  "./assets/exercises/ez_bar_shrug-0.webp",
  "./assets/exercises/ez_bar_shrug-1.webp",
  "./assets/exercises/ez_bar_skull_crusher-0.webp",
  "./assets/exercises/ez_bar_skull_crusher-1.webp",
  "./assets/exercises/ez_bar_spider_curl-0.webp",
  "./assets/exercises/ez_bar_spider_curl-1.webp",
  "./assets/exercises/ez_bar_upright_row-0.webp",
  "./assets/exercises/ez_bar_upright_row-1.webp",
  "./assets/exercises/face_pull-0.webp",
  "./assets/exercises/face_pull-1.webp",
  "./assets/exercises/farmer_carry-0.webp",
  "./assets/exercises/farmer_carry-1.webp",
  "./assets/exercises/feet_elevated_push_up-0.webp",
  "./assets/exercises/feet_elevated_push_up-1.webp",
  "./assets/exercises/front_raise-0.webp",
  "./assets/exercises/front_raise-1.webp",
  "./assets/exercises/front_squat-0.webp",
  "./assets/exercises/front_squat-1.webp",
  "./assets/exercises/glute_bridge-0.webp",
  "./assets/exercises/glute_bridge-1.webp",
  "./assets/exercises/goblet_squat-0.webp",
  "./assets/exercises/goblet_squat-1.webp",
  "./assets/exercises/good_morning-0.webp",
  "./assets/exercises/good_morning-1.webp",
  "./assets/exercises/hammer_curl-0.webp",
  "./assets/exercises/hammer_curl-1.webp",
  "./assets/exercises/hanging_leg_raise-0.webp",
  "./assets/exercises/hanging_leg_raise-1.webp",
  "./assets/exercises/incline_barbell_bench_press-0.webp",
  "./assets/exercises/incline_barbell_bench_press-1.webp",
  "./assets/exercises/incline_dumbbell_curl-0.webp",
  "./assets/exercises/incline_dumbbell_curl-1.webp",
  "./assets/exercises/incline_dumbbell_press-0.webp",
  "./assets/exercises/incline_dumbbell_press-1.webp",
  "./assets/exercises/inverted_row-0.webp",
  "./assets/exercises/inverted_row-1.webp",
  "./assets/exercises/kettlebell_clean-0.webp",
  "./assets/exercises/kettlebell_clean-1.webp",
  "./assets/exercises/kettlebell_press-0.webp",
  "./assets/exercises/kettlebell_press-1.webp",
  "./assets/exercises/kettlebell_row-0.webp",
  "./assets/exercises/kettlebell_row-1.webp",
  "./assets/exercises/kettlebell_snatch-0.webp",
  "./assets/exercises/kettlebell_snatch-1.webp",
  "./assets/exercises/kettlebell_swing-0.webp",
  "./assets/exercises/kettlebell_swing-1.webp",
  "./assets/exercises/kettlebell_windmill-0.webp",
  "./assets/exercises/kettlebell_windmill-1.webp",
  "./assets/exercises/landmine_row-0.webp",
  "./assets/exercises/landmine_row-1.webp",
  "./assets/exercises/lat_pulldown-0.webp",
  "./assets/exercises/lat_pulldown-1.webp",
  "./assets/exercises/leg_curl-0.webp",
  "./assets/exercises/leg_curl-1.webp",
  "./assets/exercises/leg_extension-0.webp",
  "./assets/exercises/leg_extension-1.webp",
  "./assets/exercises/leg_press-0.webp",
  "./assets/exercises/leg_press-1.webp",
  "./assets/exercises/lying_leg_raise-0.webp",
  "./assets/exercises/lying_leg_raise-1.webp",
  "./assets/exercises/machine_chest_fly-0.webp",
  "./assets/exercises/machine_chest_fly-1.webp",
  "./assets/exercises/one_arm_dumbbell_row-0.webp",
  "./assets/exercises/one_arm_dumbbell_row-1.webp",
  "./assets/exercises/overhead_triceps_extension-0.webp",
  "./assets/exercises/overhead_triceps_extension-1.webp",
  "./assets/exercises/pallof_press-0.webp",
  "./assets/exercises/pallof_press-1.webp",
  "./assets/exercises/paused_barbell_bench_press-0.webp",
  "./assets/exercises/paused_barbell_bench_press-1.webp",
  "./assets/exercises/paused_conventional_deadlift-0.webp",
  "./assets/exercises/paused_conventional_deadlift-1.webp",
  "./assets/exercises/paused_squat-0.webp",
  "./assets/exercises/paused_squat-1.webp",
  "./assets/exercises/pendlay_row-0.webp",
  "./assets/exercises/pendlay_row-1.webp",
  "./assets/exercises/plank-0.webp",
  "./assets/exercises/plank-1.webp",
  "./assets/exercises/pull_up-0.webp",
  "./assets/exercises/pull_up-1.webp",
  "./assets/exercises/push_press-0.webp",
  "./assets/exercises/push_press-1.webp",
  "./assets/exercises/push_up-0.webp",
  "./assets/exercises/push_up-1.webp",
  "./assets/exercises/rack_pull-0.webp",
  "./assets/exercises/rack_pull-1.webp",
  "./assets/exercises/rear_delt_fly-0.webp",
  "./assets/exercises/rear_delt_fly-1.webp",
  "./assets/exercises/renegade_row-0.webp",
  "./assets/exercises/renegade_row-1.webp",
  "./assets/exercises/reverse_curl-0.webp",
  "./assets/exercises/reverse_curl-1.webp",
  "./assets/exercises/reverse_lunge-0.webp",
  "./assets/exercises/reverse_lunge-1.webp",
  "./assets/exercises/romanian_deadlift-0.webp",
  "./assets/exercises/romanian_deadlift-1.webp",
  "./assets/exercises/rowing-0.webp",
  "./assets/exercises/rowing-1.webp",
  "./assets/exercises/seated_calf_raise-0.webp",
  "./assets/exercises/seated_calf_raise-1.webp",
  "./assets/exercises/side_plank-0.webp",
  "./assets/exercises/side_plank-1.webp",
  "./assets/exercises/single_leg_calf_raise-0.webp",
  "./assets/exercises/single_leg_calf_raise-1.webp",
  "./assets/exercises/single_leg_dumbbell_calf_raise-0.webp",
  "./assets/exercises/single_leg_dumbbell_calf_raise-1.webp",
  "./assets/exercises/single_leg_romanian_deadlift-0.webp",
  "./assets/exercises/single_leg_romanian_deadlift-1.webp",
  "./assets/exercises/skull_crusher-0.webp",
  "./assets/exercises/skull_crusher-1.webp",
  "./assets/exercises/sled_pull-0.webp",
  "./assets/exercises/sled_pull-1.webp",
  "./assets/exercises/sled_push-0.webp",
  "./assets/exercises/sled_push-1.webp",
  "./assets/exercises/standing_calf_raise-0.webp",
  "./assets/exercises/standing_calf_raise-1.webp",
  "./assets/exercises/step_up-0.webp",
  "./assets/exercises/step_up-1.webp",
  "./assets/exercises/stiff_leg_deadlift-0.webp",
  "./assets/exercises/stiff_leg_deadlift-1.webp",
  "./assets/exercises/suitcase_carry-0.webp",
  "./assets/exercises/suitcase_carry-1.webp",
  "./assets/exercises/sumo_deadlift-0.webp",
  "./assets/exercises/sumo_deadlift-1.webp",
  "./assets/exercises/tempo_squat-0.webp",
  "./assets/exercises/tempo_squat-1.webp",
  "./assets/exercises/turkish_get_up-0.webp",
  "./assets/exercises/turkish_get_up-1.webp",
  "./assets/exercises/upright_row-0.webp",
  "./assets/exercises/upright_row-1.webp",
  "./assets/exercises/walking_lunge-0.webp",
  "./assets/exercises/walking_lunge-1.webp",
  "./assets/exercises/weighted_crunch-0.webp",
  "./assets/exercises/weighted_crunch-1.webp",
  "./assets/exercises/weighted_sit_up-0.webp",
  "./assets/exercises/weighted_sit_up-1.webp",
  "./css/analytics.css",
  "./css/brand-consistency.css",
  "./css/hybrid-score.css",
  "./css/programs.css",
  "./css/progress.css",
  "./css/recovery.css",
  "./css/settings.css",
  "./css/styles.css",
  "./css/tokens.css",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  "./index.html",
  "./js/activities.js",
  "./js/activities/calendar.js",
  "./js/activities/model.js",
  "./js/activities/mutations.js",
  "./js/analytics.js",
  "./js/analytics/all-lifts-sheet.js",
  "./js/analytics/balance.js",
  "./js/analytics/best-efforts.js",
  "./js/analytics/block-deload.js",
  "./js/analytics/block-review.js",
  "./js/analytics/body-metrics.js",
  "./js/analytics/calculations/load-calcs.js",
  "./js/analytics/calculations/math-utils.js",
  "./js/analytics/calculations/recovery-calcs.js",
  "./js/analytics/calculations/running-calcs.js",
  "./js/analytics/calculations/session-compare.js",
  "./js/analytics/calculations/strength-calcs.js",
  "./js/analytics/calculations/volume-landmarks.js",
  "./js/analytics/charts.js",
  "./js/analytics/charts/chart-primitives.js",
  "./js/analytics/charts/fasting-charts.js",
  "./js/analytics/charts/recovery-charts.js",
  "./js/analytics/charts/strength-charts.js",
  "./js/analytics/comparison.js",
  "./js/analytics/endurance.js",
  "./js/analytics/exercise-detail.js",
  "./js/analytics/exercises-summary.js",
  "./js/analytics/fasting-band.js",
  "./js/analytics/gym-performance.js",
  "./js/analytics/hybrid-balance.js",
  "./js/analytics/insights/build-insights.js",
  "./js/analytics/insights/insight-engine.js",
  "./js/analytics/intensity-mix.js",
  "./js/analytics/logged-days.js",
  "./js/analytics/measurement-explorer.js",
  "./js/analytics/metric-tiers.js",
  "./js/analytics/muscle-load.js",
  "./js/analytics/muscles.js",
  "./js/analytics/navigation.js",
  "./js/analytics/percent.js",
  "./js/analytics/period-comparison.js",
  "./js/analytics/period-totals.js",
  "./js/analytics/plan-progress.js",
  "./js/analytics/progress-dashboard.js",
  "./js/analytics/progress-landing.js",
  "./js/analytics/progress-sections.js",
  "./js/analytics/pulse.js",
  "./js/analytics/range-summary.js",
  "./js/analytics/ranges.js",
  "./js/analytics/readiness-band.js",
  "./js/analytics/readiness.js",
  "./js/analytics/records-sheet.js",
  "./js/analytics/recovery-calendar.js",
  "./js/analytics/recovery-detail.js",
  "./js/analytics/recovery-performance.js",
  "./js/analytics/run-performance.js",
  "./js/analytics/running-detail.js",
  "./js/analytics/scoring/readiness-scoring.js",
  "./js/analytics/share-card.js",
  "./js/analytics/stall-list.js",
  "./js/analytics/strength-calendar.js",
  "./js/analytics/strength-detail.js",
  "./js/analytics/strength-volume-detail.js",
  "./js/analytics/training-calendar.js",
  "./js/analytics/utils.js",
  "./js/analytics/views/band-kit.js",
  "./js/analytics/views/metric-contract.js",
  "./js/analytics/views/screen-kit.js",
  "./js/analytics/views/view-balance.js",
  "./js/analytics/views/view-best-efforts.js",
  "./js/analytics/views/view-block-review.js",
  "./js/analytics/views/view-body.js",
  "./js/analytics/views/view-bodyweight.js",
  "./js/analytics/views/view-endurance.js",
  "./js/analytics/views/view-exercises.js",
  "./js/analytics/views/view-fasting-band.js",
  "./js/analytics/views/view-fasting.js",
  "./js/analytics/views/view-gym-performance.js",
  "./js/analytics/views/view-measures.js",
  "./js/analytics/views/view-monthly-report.js",
  "./js/analytics/views/view-muscle-load.js",
  "./js/analytics/views/view-muscles.js",
  "./js/analytics/views/view-progress-hub.js",
  "./js/analytics/views/view-progress.js",
  "./js/analytics/views/view-projections.js",
  "./js/analytics/views/view-pulse.js",
  "./js/analytics/views/view-readiness.js",
  "./js/analytics/views/view-recovery-metric.js",
  "./js/analytics/views/view-recovery-performance.js",
  "./js/analytics/views/view-recovery.js",
  "./js/analytics/views/view-reviews.js",
  "./js/analytics/views/view-run-performance.js",
  "./js/analytics/views/view-running-metric.js",
  "./js/analytics/views/view-running.js",
  "./js/analytics/views/view-strength-entity.js",
  "./js/analytics/views/view-strength-metric.js",
  "./js/analytics/views/view-strength-volume.js",
  "./js/analytics/views/view-strength.js",
  "./js/analytics/views/view-weekly-review.js",
  "./js/analytics/views/view-weekly-volume.js",
  "./js/analytics/views/view-year-heatmap.js",
  "./js/analytics/views/view-year-review.js",
  "./js/analytics/volume-guide.js",
  "./js/analytics/week-chart-model.js",
  "./js/analytics/week-nav.js",
  "./js/analytics/weekly-aggregate.js",
  "./js/analytics/year-heatmap.js",
  "./js/app.js",
  "./js/athlete-profile.js",
  "./js/bodyweight-sheet.js",
  "./js/brain/briefing.js",
  "./js/brain/coach-evidence.js",
  "./js/brain/coach-memory.js",
  "./js/brain/coach-qa.js",
  "./js/brain/day-verdict.js",
  "./js/brain/hybrid-score/config.js",
  "./js/brain/hybrid-score/dials.js",
  "./js/brain/hybrid-score/history.js",
  "./js/brain/hybrid-score/hybrid-score.js",
  "./js/brain/hybrid-score/levels.js",
  "./js/brain/hybrid-score/pillars.js",
  "./js/brain/hybrid-score/project.js",
  "./js/brain/hybrid-score/share-card.js",
  "./js/brain/hybrid-score/ui.js",
  "./js/brain/load_models.js",
  "./js/brain/monthly-report.js",
  "./js/brain/morning-briefing.js",
  "./js/brain/pr-share.js",
  "./js/brain/predictions.js",
  "./js/brain/recommendations.js",
  "./js/brain/risk.js",
  "./js/brain/streak.js",
  "./js/brain/weekly-review.js",
  "./js/brain/year-review.js",
  "./js/constants.js",
  "./js/dates.js",
  "./js/db.js",
  "./js/debug.js",
  "./js/dragdrop.js",
  "./js/engine.js",
  "./js/equipment-profiles.js",
  "./js/exercises/catalog.js",
  "./js/exercises/custom.js",
  "./js/exercises/detail.js",
  "./js/exercises/favourites.js",
  "./js/exercises/library-detail-model.js",
  "./js/exercises/library-model.js",
  "./js/exercises/media.js",
  "./js/exercises/opengym-catalogue.js",
  "./js/exercises/pr-label.js",
  "./js/exercises/view-library-detail.js",
  "./js/exercises/view-library.js",
  "./js/fasting.js",
  "./js/fasting/fasting-achievements.js",
  "./js/fasting/fasting-actions.js",
  "./js/fasting/fasting-calcs.js",
  "./js/fasting/fasting-insights.js",
  "./js/fasting/fasting-nudge.js",
  "./js/fasting/fasting-ring.js",
  "./js/garmin.js",
  "./js/gps-tracker.js",
  "./js/gps/active-run-display.js",
  "./js/gps/native-bridge.js",
  "./js/gps/route-quality.js",
  "./js/gps/run-notices.js",
  "./js/haptics.js",
  "./js/health/health-bridge.js",
  "./js/health/health-fields.js",
  "./js/home.js",
  "./js/home/body-heatmap.js",
  "./js/home/body-paths.js",
  "./js/home/bodyweight-card.js",
  "./js/home/dashboard-model.js",
  "./js/home/fasting-card.js",
  "./js/home/hybrid-dashboard.js",
  "./js/home/move-day-sheet.js",
  "./js/home/rest-pill.js",
  "./js/home/session-muscles.js",
  "./js/home/session-summary.js",
  "./js/home/strength-insight.js",
  "./js/home/today-card.js",
  "./js/home/week-strip.js",
  "./js/home/week-view.js",
  "./js/measurements-sheet.js",
  "./js/metrics/bodyweight.js",
  "./js/metrics/measurements.js",
  "./js/metrics/measures.js",
  "./js/metrics/metrics-load.js",
  "./js/metrics/metrics-running.js",
  "./js/metrics/metrics-strength.js",
  "./js/metrics/streak-calendar.js",
  "./js/metrics/training-load.js",
  "./js/metrics/weight-unit.js",
  "./js/modules.js",
  "./js/monitoring/report-error.js",
  "./js/notifications.js",
  "./js/notifications/budget.js",
  "./js/notifications/reminder-plan.js",
  "./js/onboarding.js",
  "./js/onboarding/preferences.js",
  "./js/onboarding/provisional-score.js",
  "./js/onboarding/starter-programs.js",
  "./js/photos/capture.js",
  "./js/photos/library.js",
  "./js/portability/auto-backup.js",
  "./js/portability/backup-status.js",
  "./js/portability/csv-export.js",
  "./js/portability/export-service.js",
  "./js/portability/import-body-csv.js",
  "./js/portability/import-fit.js",
  "./js/portability/import-measurements-csv.js",
  "./js/portability/import-workout-csv.js",
  "./js/portability/training-context.js",
  "./js/portability/zip.js",
  "./js/profile-stats.js",
  "./js/program_builder.js",
  "./js/programs/activation.js",
  "./js/programs/active-plan-banner.js",
  "./js/programs/attribution.js",
  "./js/programs/browse-model.js",
  "./js/programs/catalog.js",
  "./js/programs/catalog/fitness.js",
  "./js/programs/catalog/hybrid.js",
  "./js/programs/catalog/hypertrophy.js",
  "./js/programs/catalog/hyrox.js",
  "./js/programs/catalog/jt-shed.js",
  "./js/programs/catalog/running.js",
  "./js/programs/catalog/shed-pplul.js",
  "./js/programs/catalog/strength.js",
  "./js/programs/compare-ui.js",
  "./js/programs/compare.js",
  "./js/programs/copy-program.js",
  "./js/programs/create-sheet.js",
  "./js/programs/detail-fit.js",
  "./js/programs/detail.js",
  "./js/programs/editor-model.js",
  "./js/programs/editor/prescriptions.js",
  "./js/programs/exercise-row.js",
  "./js/programs/jt-shed-model.js",
  "./js/programs/library.js",
  "./js/programs/opengym-plan.js",
  "./js/programs/phase.js",
  "./js/programs/plan-link-row.js",
  "./js/programs/plans-home-model.js",
  "./js/programs/program-export.js",
  "./js/programs/program-json.js",
  "./js/programs/progression-style.js",
  "./js/programs/progression.js",
  "./js/programs/recommendation-fit.js",
  "./js/programs/recommendations.js",
  "./js/programs/resolve.js",
  "./js/programs/schedule.js",
  "./js/programs/search.js",
  "./js/programs/shed-pplul-model.js",
  "./js/programs/timeline.js",
  "./js/routines/model.js",
  "./js/routines/store.js",
  "./js/run-logger.js",
  "./js/schedule/week.js",
  "./js/schema.js",
  "./js/session-recap.js",
  "./js/set-utils.js",
  "./js/settings.js",
  "./js/settings/components.js",
  "./js/settings/import-sheet.js",
  "./js/settings/licenses-sheet.js",
  "./js/settings/nav.js",
  "./js/settings/registry.js",
  "./js/settings/render.js",
  "./js/settings/rest-presets.js",
  "./js/settings/route.js",
  "./js/settings/store.js",
  "./js/share/workout-share.js",
  "./js/state.js",
  "./js/state/activation-identity.js",
  "./js/state/corrupt-state.js",
  "./js/state/import-export.js",
  "./js/state/import-merge.js",
  "./js/state/import-validate.js",
  "./js/state/lift-id.js",
  "./js/state/migration-recovery-ui.js",
  "./js/state/migrations.js",
  "./js/state/mirror.js",
  "./js/state/recovery-gate.js",
  "./js/state/route-identity.js",
  "./js/state/route-portability.js",
  "./js/state/run-sessions.js",
  "./js/strength/duration.js",
  "./js/strength/e1rm.js",
  "./js/strength/pr-index.js",
  "./js/strength/pr-labels.js",
  "./js/strength/records.js",
  "./js/strength/set-records.js",
  "./js/sw-reload.js",
  "./js/templates.js",
  "./js/theme.js",
  "./js/theme/tokens.js",
  "./js/timers.js",
  "./js/toast.js",
  "./js/train/train-landing.js",
  "./js/train/view-train-landing.js",
  "./js/ui/action-menu.js",
  "./js/ui/celebration.js",
  "./js/ui/clipboard.js",
  "./js/ui/confirm-modal.js",
  "./js/ui/customize-sheet.js",
  "./js/ui/customize.js",
  "./js/ui/icons.js",
  "./js/ui/leaflet-loader.js",
  "./js/ui/modal-stack.js",
  "./js/ui/motion.js",
  "./js/ui/photo-viewer.js",
  "./js/ui/render.js",
  "./js/ui/sortable.js",
  "./js/ui/text-size.js",
  "./js/ui/undo-bar.js",
  "./js/ui/visible-viewport.js",
  "./js/util.js",
  "./js/util/bridge-callback-id.js",
  "./js/util/secure-id.js",
  "./js/vendor/fit-parser.js",
  "./js/vendor/leaflet/leaflet.css",
  "./js/vendor/leaflet/leaflet.js",
  "./js/workout-map.js",
  "./js/workout-order.js",
  "./js/workout.js",
  "./js/workout/backdated-session.js",
  "./js/workout/clear-log.js",
  "./js/workout/completion-policy.js",
  "./js/workout/context.js",
  "./js/workout/delete-day.js",
  "./js/workout/edit-saved.js",
  "./js/workout/effort.js",
  "./js/workout/exercise-config.js",
  "./js/workout/exercise-focus.js",
  "./js/workout/exercise-history.js",
  "./js/workout/exercise-options.js",
  "./js/workout/exercise-picker.js",
  "./js/workout/keep-awake.js",
  "./js/workout/load-basis.js",
  "./js/workout/load-mode.js",
  "./js/workout/one-off-session.js",
  "./js/workout/planned-session.js",
  "./js/workout/plate-hint-dom.js",
  "./js/workout/plate-sheet-model.js",
  "./js/workout/plate-sheet.js",
  "./js/workout/plates.js",
  "./js/workout/program-session-picker.js",
  "./js/workout/reference-link.js",
  "./js/workout/rest-duration.js",
  "./js/workout/run-logging.js",
  "./js/workout/run-type.js",
  "./js/workout/run-units.js",
  "./js/workout/session-comparison.js",
  "./js/workout/session-identity.js",
  "./js/workout/session-outline.js",
  "./js/workout/session-preview.js",
  "./js/workout/session-review.js",
  "./js/workout/session-status.js",
  "./js/workout/set-entry.js",
  "./js/workout/set-mutations.js",
  "./js/workout/set-plan.js",
  "./js/workout/set-shape.js",
  "./js/workout/set-sheet.js",
  "./js/workout/substitutions.js",
  "./js/workout/superset.js",
  "./js/workout/target-why.js",
  "./js/workout/units.js",
  "./js/workout/warmup-ramp.js",
  "./manifest.json",
];

const OPTIONAL_ASSETS = [
  "./icon-512.png",
  "./js/vendor/leaflet/images/marker-icon.png",
  "./js/vendor/leaflet/images/marker-icon-2x.png",
  "./js/vendor/leaflet/images/marker-shadow.png",
  "./js/vendor/leaflet/images/layers.png",
  "./js/vendor/leaflet/images/layers-2x.png",
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    // Atomic — rejects (and aborts the install, keeping the old cache) if any
    // required asset can't be fetched.
    await cache.addAll(REQUIRED_ASSETS);
    // Optional assets: best-effort, never block activation.
    await Promise.allSettled(
      OPTIONAL_ASSETS.map((a) =>
        cache.add(a).catch((err) =>
          console.warn('[SW] optional asset skipped:', typeof a === 'string' ? a : a.url, err)
        )
      )
    );
    // Only take over fast once the required set is guaranteed present.
    await self.skipWaiting();
  })());
});

// Confirm the freshly-installed cache holds every required asset before we trust
// it enough to delete the previous one.
async function cacheIsComplete(cache) {
  for (const asset of REQUIRED_ASSETS) {
    const hit = await cache.match(asset);
    if (!hit) return false;
  }
  return true;
}

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    if (await cacheIsComplete(cache)) {
      // Safe to purge older versions — the replacement is complete + validated.
      const names = await caches.keys();
      await Promise.all(names.filter((n) => n !== CACHE_NAME).map((n) => caches.delete(n)));
    } else {
      console.warn('[SW] new cache incomplete — keeping previous cache(s) to avoid a mixed-version app');
    }
    await self.clients.claim();
  })());
});

// Runtime caching bounds. The precache is fixed and validated; anything else
// fetched at runtime (a map marker, a re-fetched module) used to grow the cache
// forever, and every `?v=` variant was a new key. Runtime entries are capped and
// query-string URLs are not stored, so storage cannot creep without limit.
const MAX_RUNTIME_CACHE_ENTRIES = 100;
const NETWORK_TIMEOUT_MS = 4000;

let _precachePaths = null;
function precachePaths() {
  if (!_precachePaths) {
    _precachePaths = new Set(REQUIRED_ASSETS.map((asset) => new URL(asset, self.location).pathname));
  }
  return _precachePaths;
}

/** Fetch with a deadline, so a stalled connection cannot block app start. */
async function fetchWithTimeout(request) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), NETWORK_TIMEOUT_MS);
  try {
    return await fetch(request, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

/** Keep only the newest runtime entries; precached assets are never pruned. */
async function pruneRuntimeCache(cache) {
  const fixed = precachePaths();
  const keys = await cache.keys();
  const runtime = keys.filter((request) => !fixed.has(new URL(request.url).pathname));
  if (runtime.length <= MAX_RUNTIME_CACHE_ENTRIES) return;
  for (const request of runtime.slice(0, runtime.length - MAX_RUNTIME_CACHE_ENTRIES)) {
    await cache.delete(request);
  }
}

// Network-first for JS modules so bug fixes reach users immediately; fall back
// to cache only when offline or the network stalls; re-throw if cache is empty.
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  const isJSModule = url.pathname.startsWith('/js/') || url.pathname.endsWith('.js');

  if (isJSModule) {
    event.respondWith(
      fetchWithTimeout(event.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const clone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return networkResponse;
        })
        .catch(() =>
          caches.match(event.request).then((cached) => {
            if (cached) return cached;
            throw new Error('[SW] Offline and not in cache: ' + event.request.url);
          })
        )
    );
  } else {
    // Cache-first for everything else (HTML, CSS, icons, fonts, approved assets).
    event.respondWith(
      caches.match(event.request).then((cachedResponse) => {
        // Cloudflare canonicalizes index.html to the directory root.
        // cache.addAll() follows that redirect, but Chromium rejects replaying
        // its redirected Response to a navigation (redirect mode: manual).
        // Repair only that cached redirect. Hosts serving index.html directly
        // (including local/packaged asset hosts) retain their original path.
        if (event.request.mode === 'navigate' && cachedResponse?.redirected) {
          const legacy = new URL('./index.html', self.location.href);
          const canonical = new URL('./', self.location.href);
          const destination = new URL(cachedResponse.url);
          if (url.origin === legacy.origin && url.pathname === legacy.pathname
              && destination.origin === canonical.origin && destination.pathname === canonical.pathname) {
            canonical.search = url.search;
            return Response.redirect(canonical.href, 302);
          }
        }
        const fetchPromise = fetchWithTimeout(event.request).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic'
            && !new URL(event.request.url).search) {
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME).then(async (cache) => {
              await cache.put(event.request, responseToCache);
              await pruneRuntimeCache(cache);
            });
          }
          return networkResponse;
        }).catch((err) => {
          console.log('[Service Worker] Network request failed, relying on cache.', err);
        });
        return cachedResponse || fetchPromise;
      })
    );
  }
});

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue';
import type { GlobeInstance } from 'globe.gl';

const props = defineProps<{
  class?: string;
  locations?: Array<{
    lat: number;
    lng: number;
    label?: string;
    color?: string;
    size?: number;
  }>;
  arcs?: Array<{
    startLat: number;
    startLng: number;
    endLat: number;
    endLng: number;
    color?: string;
    label?: string;
  }>;
  width?: number;
  height?: number;
  globeImageUrl?: string;
  atmosphereColor?: string;
  atmosphereAltitude?: number;
  pointColor?: string;
  pointAltitude?: number;
  pointRadius?: number;
  arcColor?: string;
  arcAltitude?: number | null;
  arcAltitudeAutoScale?: number;
  arcStroke?: number | null;
  arcDashLength?: number;
  arcDashGap?: number;
  arcDashAnimateTime?: number;
}>();

const globeContainer = ref<HTMLDivElement | null>(null);
const globeInstance = ref<GlobeInstance | null>(null);

const globeWidth = props.width ?? 600;
const globeHeight = props.height ?? 600;

onMounted(async () => {
  // Dynamically import Globe only on the client-side
  const Globe = (await import('globe.gl')).default;
  if (!Globe) {
    console.error('Failed to load globe.gl');
    return;
  }

  await nextTick(); // Ensure the DOM is ready

  if (globeContainer.value) {
    const instance = Globe()(globeContainer.value)
      .width(globeWidth)
      .height(globeHeight)
      .globeImageUrl(
        props.globeImageUrl ||
          '/images/globe/earth-dark.jpg'
      )
      .backgroundColor('rgba(0,0,0,0)') // Transparent background
      .showAtmosphere(true)
      .atmosphereColor(props.atmosphereColor || 'lightskyblue')
      .atmosphereAltitude(props.atmosphereAltitude || 0.15);

    // Disable zooming
    instance.controls().enableZoom = false;

    // Auto-rotate and moving arcs, unless the visitor asks the OS for reduced motion
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    instance.controls().autoRotate = !still;
    instance.controls().autoRotateSpeed = 0.5;

    // The locations of connect/locations.mdx
    const connectLocations = [
      { lat: 39.02214, lng: -77.462555, label: 'Ashburn, Virginia (US)', color: '#4285F4', size: 0.05 }, // iad
      { lat: 33.9416, lng: -118.4085, label: 'Los Angeles, California (US)', color: '#DB4437', size: 0.05 }, // lax
      { lat: 52.374344, lng: 4.895439, label: 'Amsterdam, Netherlands', color: '#F4B400', size: 0.05 }, // ams
      { lat: 50.1167, lng: 8.6833, label: 'Frankfurt, Germany', color: '#0F9D58', size: 0.05 }, // fra
      { lat: 48.860875, lng: 2.353477, label: 'Paris, France', color: '#4285F4', size: 0.05 }, // cdg
      { lat: 35.62161, lng: 139.74185, label: 'Tokyo, Japan', color: '#DB4437', size: 0.05 }, // nrt
      { lat: 1.3, lng: 103.8, label: 'Singapore, Singapore', color: '#F4B400', size: 0.05 }, // sin
    ];

    // The arcs between them
    const connectArcs = [
      { startLat: 33.9416, startLng: -118.4085, endLat: 39.02214, endLng: -77.462555, color: 'rgba(76, 175, 80, 0.7)', label: 'Los Angeles to Ashburn' },
      { startLat: 39.02214, startLng: -77.462555, endLat: 52.374344, endLng: 4.895439, color: 'rgba(33, 150, 243, 0.7)', label: 'Ashburn to Amsterdam' },
      { startLat: 52.374344, startLng: 4.895439, endLat: 50.1167, endLng: 8.6833, color: 'rgba(255, 193, 7, 0.7)', label: 'Amsterdam to Frankfurt' },
      { startLat: 50.1167, startLng: 8.6833, endLat: 48.860875, endLng: 2.353477, color: 'rgba(233, 30, 99, 0.7)', label: 'Frankfurt to Paris' },
      { startLat: 39.02214, startLng: -77.462555, endLat: 48.860875, endLng: 2.353477, color: 'rgba(76, 175, 80, 0.7)', label: 'Ashburn to Paris' },
      { startLat: 33.9416, startLng: -118.4085, endLat: 35.62161, endLng: 139.74185, color: 'rgba(33, 150, 243, 0.7)', label: 'Los Angeles to Tokyo' },
      { startLat: 35.62161, startLng: 139.74185, endLat: 1.3, endLng: 103.8, color: 'rgba(255, 193, 7, 0.7)', label: 'Tokyo to Singapore' },
      { startLat: 1.3, startLng: 103.8, endLat: 50.1167, endLng: 8.6833, color: 'rgba(233, 30, 99, 0.7)', label: 'Singapore to Frankfurt' },
    ];

    instance
      .pointsData(props.locations || connectLocations)
      // every edge location is one visible orange dot, in the site accent
      .pointColor(() => props.pointColor || '#ff9800')
      .pointAltitude(props.pointAltitude || 0.015)
      .pointRadius(props.pointRadius || 0.7)
      .pointLabel((d) => (d as any).label || '');

    instance
      .arcsData(props.arcs || connectArcs)
      .arcColor(
        (d) => (d as any).color || props.arcColor || 'rgba(255, 255, 255, 0.5)'
      )
      .arcAltitude(props.arcAltitude === undefined ? null : props.arcAltitude) // Allow auto-scaling by default
      .arcAltitudeAutoScale(props.arcAltitudeAutoScale || 0.3) // low arcs stay inside the frame
      .arcStroke(props.arcStroke === undefined ? null : props.arcStroke) // Thin line by default
      .arcDashLength(props.arcDashLength || 0.9)
      .arcDashGap(props.arcDashGap || 0.2)
      .arcDashAnimateTime(still ? 0 : props.arcDashAnimateTime || 2000)
      .arcLabel((d) => (d as any).label || '');

    globeInstance.value = instance;

    // Adapt to container size
    const resizeObserver = new ResizeObserver(() => {
      // the canvas is a square as wide as the column (up to its size), so the canvas never stretches the box
      const size = Math.min(globeContainer.value?.clientWidth || globeWidth, globeWidth);
      instance.width(size);
      instance.height(size);
    });
    if (globeContainer.value) {
      resizeObserver.observe(globeContainer.value);
    }

    onUnmounted(() => {
      if (instance.controls()) {
        instance.controls().dispose();
      }
      instance._destructor(); // globe.gl's way to clean up
      if (globeContainer.value) {
        resizeObserver.unobserve(globeContainer.value);
      }
    });
  }
});

// Watch for prop changes to update the globe
watch(
  () => props.locations,
  (newLocations) => {
    if (globeInstance.value) {
      globeInstance.value.pointsData(newLocations || []);
    }
  }
);

watch(
  () => props.arcs,
  (newArcs) => {
    if (globeInstance.value) {
      globeInstance.value.arcsData(newArcs || []);
    }
  }
);

watch(
  () => props.globeImageUrl,
  (newVal) => {
    if (globeInstance.value && newVal) {
      globeInstance.value.globeImageUrl(newVal);
    }
  }
);

// Add more watchers for other props as needed, for example:
// watch(() => props.atmosphereColor, (newVal) => {
//   if (globeInstance.value && newVal) {
//     // globe.gl doesn't have a direct method to update atmosphereColor after init
//     // Might need to re-initialize or directly manipulate Three.js objects if critical
//     // For now, we'll note that some visual props might require a re-mount or deeper Three.js manipulation
//     console.warn("Changing atmosphereColor after initialization might require a re-mount or direct Three.js manipulation.");
//   }
// });
</script>

<template>
  <ClientOnly>
    <div
      ref="globeContainer"
      :class="props.class"
      :style="{
        // square at any column width, so the globe and its arcs always fit inside the canvas
        width: '100%',
        maxWidth: globeWidth + 'px',
        marginInline: 'auto',
        aspectRatio: '1 / 1',
        overflow: 'hidden',
      }"
    ></div>
  </ClientOnly>
</template>

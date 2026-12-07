import type { NewsCategory, NewsItem, TopicKey } from '../types/news';

export const GENERATED_IMAGES = {
  // AI & Models (Supercomputers, neural studios, optical compute)
  aiDatacenter: '/src/assets/images/hero_ai_datacenter_1796555469235.jpg',
  aiNeuralStudio: '/src/assets/images/ai_neural_studio_1796557886556.jpg',
  aiCyberOps: '/src/assets/images/ai_cyber_operations_1796557888040.jpg',
  wikiAiFrontier: '/src/assets/images/wiki_ai_frontier_cluster.jpg',
  wikiAiSummit: '/src/assets/images/wiki_ai_summit_racks.jpg',
  wikiAiBluegene: '/src/assets/images/wiki_ai_bluegene_datacenter.jpg',

  // World Affairs (Summits, UN, International Courts, Maritime Freight Corridors)
  globalSummit: '/src/assets/images/news_global_summit_1796555469202.jpg',
  worldMaritimePort: '/src/assets/images/world_maritime_port_1796557886489.jpg',
  wikiWorldUnAssembly: '/src/assets/images/wiki_world_un_assembly.jpg',
  wikiWorldPeacePalace: '/src/assets/images/wiki_world_peace_palace.jpg',
  wikiWorldCouncilEurope: '/src/assets/images/wiki_world_council_europe.jpg',
  wikiWorldContainerShip: '/src/assets/images/wiki_world_container_ship.jpg',

  // Tech & Chips (Robotics, Semiconductor Fabs, Lithography Wafers, PCBs, Quantum Hardware)
  roboticsLab: '/src/assets/images/news_robotics_lab_1796555469458.jpg',
  techQuantumBench: '/src/assets/images/tech_quantum_bench_1796557887129.jpg',
  semiconductorWafer: '/src/assets/images/news_semiconductor_wafer_1796555470505.jpg',
  wikiTechWaferEuv: '/src/assets/images/wiki_tech_wafer_euv.jpg',
  wikiTechFab: '/src/assets/images/wiki_tech_semiconductor_fab.jpg',
  wikiTechCircuitBoard: '/src/assets/images/wiki_tech_circuit_board.jpg',

  // Climate & Energy (Fusion Reactors, Solar Thermal, Offshore Wind, Clean Grid Storage)
  fusionEnergy: '/src/assets/images/news_fusion_energy_1796555470773.jpg',
  climateOffshoreWind: '/src/assets/images/climate_offshore_wind_1796557888435.jpg',
  wikiClimateTokamak: '/src/assets/images/wiki_climate_fusion_tokamak.jpg',
  wikiClimateSolarTowers: '/src/assets/images/wiki_climate_solar_towers.jpg',
  wikiClimateWindArray: '/src/assets/images/wiki_climate_wind_array.jpg',
  wikiClimatePowerGrid: '/src/assets/images/wiki_climate_power_grid.jpg',

  // Science & Space (Orbital Satellites, ISS, Hubble, Observatories, Radio Arrays)
  orbitalSatellite: '/src/assets/images/news_orbital_satellite_1796555469908.jpg',
  scienceObservatory: '/src/assets/images/science_observatory_dome_1796557887947.jpg',
  wikiScienceIss: '/src/assets/images/wiki_science_iss_orbit.jpg',
  wikiScienceAlma: '/src/assets/images/wiki_science_alma_array.jpg',
  wikiScienceHubble: '/src/assets/images/wiki_science_hubble_orbit.jpg',
  wikiScienceParanal: '/src/assets/images/wiki_science_paranal_vlt.jpg',
} as const;

export const ALL_GENERATED_IMAGE_LIST: string[] = Object.values(GENERATED_IMAGES);

export const CATEGORY_IMAGE_POOLS: Record<TopicKey, string[]> = {
  ai: [
    GENERATED_IMAGES.aiDatacenter,
    GENERATED_IMAGES.wikiAiFrontier,
    GENERATED_IMAGES.wikiAiSummit,
    GENERATED_IMAGES.aiNeuralStudio,
    GENERATED_IMAGES.wikiAiBluegene,
    GENERATED_IMAGES.aiCyberOps,
  ],
  tech: [
    GENERATED_IMAGES.roboticsLab,
    GENERATED_IMAGES.semiconductorWafer,
    GENERATED_IMAGES.wikiTechWaferEuv,
    GENERATED_IMAGES.wikiTechFab,
    GENERATED_IMAGES.wikiTechCircuitBoard,
    GENERATED_IMAGES.techQuantumBench,
  ],
  world: [
    GENERATED_IMAGES.globalSummit,
    GENERATED_IMAGES.wikiWorldUnAssembly,
    GENERATED_IMAGES.worldMaritimePort,
    GENERATED_IMAGES.wikiWorldCouncilEurope,
    GENERATED_IMAGES.wikiWorldPeacePalace,
    GENERATED_IMAGES.wikiWorldContainerShip,
  ],
  science: [
    GENERATED_IMAGES.orbitalSatellite,
    GENERATED_IMAGES.wikiScienceIss,
    GENERATED_IMAGES.wikiScienceAlma,
    GENERATED_IMAGES.wikiScienceHubble,
    GENERATED_IMAGES.scienceObservatory,
    GENERATED_IMAGES.wikiScienceParanal,
  ],
  climate: [
    GENERATED_IMAGES.fusionEnergy,
    GENERATED_IMAGES.wikiClimateTokamak,
    GENERATED_IMAGES.climateOffshoreWind,
    GENERATED_IMAGES.wikiClimateSolarTowers,
    GENERATED_IMAGES.wikiClimateWindArray,
    GENERATED_IMAGES.wikiClimatePowerGrid,
  ],
};

export const CATEGORY_FALLBACK_IMAGES: Record<TopicKey, string> = {
  ai: GENERATED_IMAGES.aiNeuralStudio,
  tech: GENERATED_IMAGES.semiconductorWafer,
  world: GENERATED_IMAGES.globalSummit,
  science: GENERATED_IMAGES.orbitalSatellite,
  climate: GENERATED_IMAGES.fusionEnergy,
};

export function getSeededFallbackImage(
  topicKey: TopicKey,
  seed: string,
  excludeUrls: Set<string> = new Set(),
): string {
  const pool = CATEGORY_IMAGE_POOLS[topicKey] ?? ALL_GENERATED_IMAGE_LIST;
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }

  for (let offset = 0; offset < pool.length; offset += 1) {
    const candidate = pool[(hash + offset) % pool.length];
    if (!excludeUrls.has(candidate)) {
      return candidate;
    }
  }

  // Strictly stay within the domain's own image pool so unrelated categories never leak across domains
  return pool[hash % pool.length];
}

export const TOPIC_METADATA: Record<
  TopicKey,
  {
    label: string;
    category: Exclude<NewsCategory, 'All'>;
    accentText: string;
    accentBar: string;
    accentRing: string;
  }
> = {
  ai: {
    label: 'Artificial Intelligence',
    category: 'AI & Models',
    accentText: 'text-indigo-600 dark:text-indigo-400',
    accentBar: 'bg-indigo-600 dark:bg-indigo-400',
    accentRing: 'ring-indigo-500/30',
  },
  tech: {
    label: 'Chips & Robotics',
    category: 'Tech & Chips',
    accentText: 'text-teal-700 dark:text-teal-300',
    accentBar: 'bg-teal-600 dark:bg-teal-400',
    accentRing: 'ring-teal-500/30',
  },
  world: {
    label: 'World Affairs',
    category: 'World Affairs',
    accentText: 'text-rose-700 dark:text-rose-400',
    accentBar: 'bg-rose-600 dark:bg-rose-400',
    accentRing: 'ring-rose-500/30',
  },
  science: {
    label: 'Space & Science',
    category: 'Science & Space',
    accentText: 'text-sky-700 dark:text-sky-300',
    accentBar: 'bg-sky-600 dark:bg-sky-400',
    accentRing: 'ring-sky-500/30',
  },
  climate: {
    label: 'Clean Energy',
    category: 'Climate & Energy',
    accentText: 'text-amber-700 dark:text-amber-300',
    accentBar: 'bg-amber-600 dark:bg-amber-400',
    accentRing: 'ring-amber-500/30',
  },
};

export const NEWS_CATEGORIES: NewsCategory[] = [
  'All',
  'AI & Models',
  'Tech & Chips',
  'World Affairs',
  'Science & Space',
  'Climate & Energy',
];

export function getTopicKeyFromCategory(category: Exclude<NewsCategory, 'All'>): TopicKey {
  switch (category) {
    case 'AI & Models':
      return 'ai';
    case 'Tech & Chips':
      return 'tech';
    case 'World Affairs':
      return 'world';
    case 'Science & Space':
      return 'science';
    case 'Climate & Energy':
      return 'climate';
  }
}

export function getEditorialEdition(referenceNowMs: number = Date.now()): NewsItem[] {
  const minsAgo = (m: number) => new Date(referenceNowMs - m * 60_000).toISOString();

  return [
    {
      id: 'ed-ai-optical-clusters',
      title: 'Optical Interconnects Redefine Frontier AI Compute Clusters Across Regional Grids',
      summary: 'Photonic switching fabrics cut inter-rack training latency while trimming cooling water demand across next-generation halls.',
      keyPoints: [
        'Co-packaged optical transceivers double rack-to-rack bandwidth without raising thermal envelopes.',
        'Regional grid operators pair liquid-cooled clusters with dedicated clean baseload contracts.',
        'Open-weight inference benchmarks show 38% lower energy per million generated tokens.',
      ],
      category: 'AI & Models',
      topicKey: 'ai',
      source: 'Meridian Tech Bureau',
      publishedAt: minsAgo(14),
      url: 'https://www.technologyreview.com/topic/artificial-intelligence/',
      imageUrl: GENERATED_IMAGES.aiDatacenter,
      fallbackImageUrl: GENERATED_IMAGES.aiDatacenter,
      mediaType: 'video',
      videoDuration: '02:18',
      reelChapters: [
        {
          highlight: 'Optical Fabric Architecture',
          caption: 'Glass-walled fiber trunks replace copper backplanes across multi-megawatt AI rows.',
          visualUrl: GENERATED_IMAGES.aiDatacenter,
          durationSec: 5,
        },
        {
          highlight: 'Exascale AI Superclusters',
          caption: 'Liquid-cooled compute cabinets sustain parallel trillion-parameter training workloads.',
          visualUrl: GENERATED_IMAGES.wikiAiFrontier,
          durationSec: 5,
        },
        {
          highlight: 'High-Density Neural Racks',
          caption: 'Synchronized cluster switches balance distributed inference latency across regional halls.',
          visualUrl: GENERATED_IMAGES.wikiAiSummit,
          durationSec: 5,
        },
      ],
      isLiveFeed: false,
      keywords: ['ai', 'datacenter', 'compute', 'optical', 'inference', 'models'],
    },
    {
      id: 'ed-world-geneva-accord',
      title: 'Global Ministers Finalize Cross-Border AI Safety & Digital Trade Protocol in Geneva',
      summary: 'Forty-two delegations endorse shared model evaluation standards and resilient subsea cable protection rules.',
      keyPoints: [
        'Signatory nations establish reciprocal compute incident reporting within 24 hours.',
        'Joint maritime patrols expand monitoring along critical trans-oceanic fiber corridors.',
        'Small-island and emerging economies receive open-access weather and health AI grants.',
      ],
      category: 'World Affairs',
      topicKey: 'world',
      source: 'World Desk Wire',
      publishedAt: minsAgo(29),
      url: 'https://www.bbc.com/news/world',
      imageUrl: GENERATED_IMAGES.globalSummit,
      fallbackImageUrl: GENERATED_IMAGES.globalSummit,
      mediaType: 'video',
      videoDuration: '02:06',
      reelChapters: [
        {
          highlight: 'Geneva Plenary Vote',
          caption: 'Delegates ratify joint subsea cable monitoring and digital trade standards.',
          visualUrl: GENERATED_IMAGES.globalSummit,
          durationSec: 5,
        },
        {
          highlight: 'General Assembly Endorsement',
          caption: 'Multilateral envoys formalize reciprocal cyber-resilience and cloud governance norms.',
          visualUrl: GENERATED_IMAGES.wikiWorldUnAssembly,
          durationSec: 5,
        },
        {
          highlight: 'European & Hague Legal Compact',
          caption: 'International arbitration chambers oversee cross-border critical infrastructure compliance.',
          visualUrl: GENERATED_IMAGES.wikiWorldCouncilEurope,
          durationSec: 5,
        },
      ],
      isLiveFeed: false,
      keywords: ['world', 'summit', 'diplomacy', 'policy', 'treaty', 'global'],
    },
    {
      id: 'ed-tech-tactile-robotics',
      title: 'Tactile Vision Robotics Enter Precision Optical Assembly With Sub-Millimeter Feedback',
      summary: 'Dual-sensor robotic hands now adjust delicate glass lenses in real time using embedded micro-force arrays.',
      keyPoints: [
        'Visuotactile fingertips detect surface slip 400 times per second during assembly.',
        'Zero-shot imitation training cuts factory line changeover from three weeks to two hours.',
        'Independent lab trials verify 99.4% alignment accuracy on medical imaging optics.',
      ],
      category: 'Tech & Chips',
      topicKey: 'tech',
      source: 'Engineering Digest',
      publishedAt: minsAgo(44),
      url: 'https://arstechnica.com/gadgets/',
      imageUrl: GENERATED_IMAGES.roboticsLab,
      fallbackImageUrl: GENERATED_IMAGES.roboticsLab,
      mediaType: 'video',
      videoDuration: '01:54',
      reelChapters: [
        {
          highlight: 'Sub-Millimeter Calibration',
          caption: 'Carbon-fiber actuators align multi-element optical lenses under continuous feedback.',
          visualUrl: GENERATED_IMAGES.roboticsLab,
          durationSec: 5,
        },
        {
          highlight: 'Extreme-UV Lithography Wafers',
          caption: 'Low-latency sensor fusion dies originate on precision-etched silicon wafers.',
          visualUrl: GENERATED_IMAGES.wikiTechWaferEuv,
          durationSec: 5,
        },
        {
          highlight: 'Cleanroom Circuit Integration',
          caption: 'High-speed actuator controller boards validate sub-millimeter torque responses.',
          visualUrl: GENERATED_IMAGES.wikiTechCircuitBoard,
          durationSec: 5,
        },
      ],
      isLiveFeed: false,
      keywords: ['robotics', 'hardware', 'automation', 'optics', 'sensors', 'chips'],
    },
    {
      id: 'ed-climate-stellarator-record',
      title: 'Compact Copper-Coil Tokamak Sustains High-Density Plasma Confinement Milestone',
      summary: 'High-temperature superconducting magnets enable steadier magnetic containment inside a smaller reactor footprint.',
      keyPoints: [
        'Segmented copper and rare-earth coils achieve 20-tesla peak magnetic field stability.',
        'Automated AI plasma controllers suppress edge instabilities before wall contact.',
        'Pilot utility consortium targets modular heat-exchange grid testing by late decade.',
      ],
      category: 'Climate & Energy',
      topicKey: 'climate',
      source: 'Energy Frontiers',
      publishedAt: minsAgo(68),
      url: 'https://www.theguardian.com/environment/energy',
      imageUrl: GENERATED_IMAGES.fusionEnergy,
      fallbackImageUrl: GENERATED_IMAGES.fusionEnergy,
      mediaType: 'video',
      videoDuration: '02:42',
      reelChapters: [
        {
          highlight: 'Toroidal Field Engineering',
          caption: 'Precision-wound copper coils surround the vacuum chamber to shape magnetic flux.',
          visualUrl: GENERATED_IMAGES.fusionEnergy,
          durationSec: 5,
        },
        {
          highlight: 'Superconducting Magnet Torus',
          caption: 'Engineers inspect cryostat ports inside the stellarator magnetic confinement hall.',
          visualUrl: GENERATED_IMAGES.wikiClimateTokamak,
          durationSec: 5,
        },
        {
          highlight: 'Zero-Carbon Utility Grid',
          caption: 'Utility battery parks and fusion heat exchangers anchor round-the-clock clean baseload.',
          visualUrl: GENERATED_IMAGES.wikiClimatePowerGrid,
          durationSec: 5,
        },
      ],
      isLiveFeed: false,
      keywords: ['fusion', 'energy', 'climate', 'tokamak', 'clean', 'grid'],
    },
    {
      id: 'ed-science-terra-os-orbit',
      title: 'Next-Gen Earth Observation Constellation Maps Methane Plumes & Ocean Currents Live',
      summary: 'Hyperspectral orbital sensors deliver sub-hour climate telemetry directly to coastal forecasting centers.',
      keyPoints: [
        'Deployable gold-foil thermal arrays stabilize infrared spectrometers across eclipse cycles.',
        'Onboard edge processors compress cloud-free coastal imagery before orbital downlink.',
        'Open scientific data feeds assist flood preparedness across 30 maritime agencies.',
      ],
      category: 'Science & Space',
      topicKey: 'science',
      source: 'Orbital Chronicle',
      publishedAt: minsAgo(95),
      url: 'https://www.nasa.gov/news/all-news/',
      imageUrl: GENERATED_IMAGES.orbitalSatellite,
      fallbackImageUrl: GENERATED_IMAGES.orbitalSatellite,
      mediaType: 'video',
      videoDuration: '01:46',
      reelChapters: [
        {
          highlight: 'Orbital Deployment',
          caption: 'Solar wings and gold thermal blankets unfurl cleanly in sun-synchronous orbit.',
          visualUrl: GENERATED_IMAGES.orbitalSatellite,
          durationSec: 5,
        },
        {
          highlight: 'Low-Earth Orbit Station Relay',
          caption: 'Crewed orbital platforms cross-calibrate atmospheric spectrometer sweeps in real time.',
          visualUrl: GENERATED_IMAGES.wikiScienceIss,
          durationSec: 5,
        },
        {
          highlight: 'Ground Observatory Sync',
          caption: 'High-altitude telescope arrays validate orbital telemetry against deep-sky baselines.',
          visualUrl: GENERATED_IMAGES.wikiScienceAlma,
          durationSec: 5,
        },
      ],
      isLiveFeed: false,
      keywords: ['space', 'satellite', 'orbit', 'science', 'earth', 'nasa'],
    },
    {
      id: 'ed-tech-high-na-lithography',
      title: 'High-NA Photolithography Enters Volume Pilot Runs for Sub-2nm Neuromorphic Chips',
      summary: 'Cleanroom fabs report sharp yield gains on backside-power wafers built for low-wattage edge AI.',
      keyPoints: [
        'Backside power delivery eliminates signal congestion across dense logic layers.',
        'Neuromorphic accelerators cut mobile voice and vision inference draw by half.',
        'Regional fab partnerships diversify specialty packaging capacity across three continents.',
      ],
      category: 'Tech & Chips',
      topicKey: 'tech',
      source: 'Silicon Review',
      publishedAt: minsAgo(125),
      url: 'https://arstechnica.com/information-technology/',
      imageUrl: GENERATED_IMAGES.semiconductorWafer,
      fallbackImageUrl: GENERATED_IMAGES.semiconductorWafer,
      mediaType: 'photo',
      isLiveFeed: false,
      keywords: ['semiconductor', 'wafer', 'lithography', 'chips', 'silicon', 'edge'],
    },
    {
      id: 'ed-ai-multimodal-medical',
      title: 'Multimodal Diagnostic Copilots Pass Multi-Hospital Clinical Triage Benchmarks',
      summary: 'Radiology and pathology vision models reduce emergency scan turnaround while keeping physicians in final command.',
      keyPoints: [
        'Prospective trials across 18 hospitals cut urgent stroke scan review times by 31%.',
        'Local hospital deployment ensures patient scans never leave sovereign clinical networks.',
        'Confidence calibration highlights ambiguous findings for immediate specialist review.',
      ],
      category: 'AI & Models',
      topicKey: 'ai',
      source: 'MedTech Journal',
      publishedAt: minsAgo(160),
      url: 'https://techcrunch.com/category/artificial-intelligence/',
      imageUrl: GENERATED_IMAGES.aiNeuralStudio,
      fallbackImageUrl: GENERATED_IMAGES.aiCyberOps,
      mediaType: 'photo',
      isLiveFeed: false,
      keywords: ['ai', 'medical', 'multimodal', 'vision', 'healthcare', 'models'],
    },
    {
      id: 'ed-world-maritime-corridors',
      title: 'Port Electrification Pact Connects Twelve Major Asian and European Freight Hubs',
      summary: 'Automated shore-power cranes and autonomous yard shuttles trim port emissions ahead of 2028 targets.',
      keyPoints: [
        'Standardized megawatt shore plugs allow container vessels to shut off diesel generators.',
        'Digital twin dispatch schedules cut berth waiting queues by 19% during peak season.',
        'Joint financing backs battery-swapping drayage fleets across inland rail links.',
      ],
      category: 'World Affairs',
      topicKey: 'world',
      source: 'Global Maritime Wire',
      publishedAt: minsAgo(210),
      url: 'https://www.npr.org/sections/world/',
      imageUrl: GENERATED_IMAGES.worldMaritimePort,
      fallbackImageUrl: GENERATED_IMAGES.globalSummit,
      mediaType: 'photo',
      isLiveFeed: false,
      keywords: ['trade', 'ports', 'world', 'electrification', 'shipping', 'logistics'],
    },
    {
      id: 'ed-science-quantum-repeater',
      title: 'Metropolitan Fiber Loop Demonstrates Entanglement Swapping Over 140 Kilometers',
      summary: 'Solid-state quantum memory nodes preserve photon coherence across everyday telecom conduits.',
      keyPoints: [
        'Room-temperature diamond-vacancy repeaters bridge existing urban fiber ducts.',
        'Error-mitigated key distribution secures interbank and hospital telemetry channels.',
        'Researchers publish open hardware blueprints for university testbed replication.',
      ],
      category: 'Science & Space',
      topicKey: 'science',
      source: 'Physics Today Wire',
      publishedAt: minsAgo(255),
      url: 'https://arstechnica.com/science/',
      imageUrl: GENERATED_IMAGES.wikiScienceAlma,
      fallbackImageUrl: GENERATED_IMAGES.scienceObservatory,
      mediaType: 'photo',
      isLiveFeed: false,
      keywords: ['quantum', 'fiber', 'science', 'physics', 'security', 'telecom'],
    },
    {
      id: 'ed-climate-sodium-grid-storage',
      title: 'Sodium-Ion Utility Battery Parks Reach Commercial Parity for Overnight Grid Balancing',
      summary: 'Lithium-free stationary storage installations expand rapidly across solar-heavy regional networks.',
      keyPoints: [
        'Abundant sodium chemistry removes supply bottlenecks and operates safely in extreme heat.',
        'Four-hour discharge blocks smooth evening solar ramps across municipal microgrids.',
        'Recyclable aluminum current collectors lower lifecycle hardware cost by 24%.',
      ],
      category: 'Climate & Energy',
      topicKey: 'climate',
      source: 'Clean Grid Monitor',
      publishedAt: minsAgo(310),
      url: 'https://www.bbc.com/news/science_and_environment',
      imageUrl: GENERATED_IMAGES.climateOffshoreWind,
      fallbackImageUrl: GENERATED_IMAGES.fusionEnergy,
      mediaType: 'photo',
      isLiveFeed: false,
      keywords: ['battery', 'sodium', 'solar', 'grid', 'climate', 'energy'],
    },
    {
      id: 'ed-ai-cryptography-audit',
      title: 'Frontier Model Labs Publish Shared Benchmark Suite for Post-Quantum Key Auditing',
      summary: 'Joint cryptographic red-team evaluation validates automated static scanners across open infrastructure.',
      keyPoints: [
        'Automated reasoning models flag legacy RSA configurations before production rollout.',
        'Cross-lab benchmark tracks false-positive rates across 1,400 open-source repositories.',
        'Maintainers receive reproducible patch templates with zero runtime latency impact.',
      ],
      category: 'AI & Models',
      topicKey: 'ai',
      source: 'Security & AI Wire',
      publishedAt: minsAgo(340),
      url: 'https://techcrunch.com/category/artificial-intelligence/',
      imageUrl: GENERATED_IMAGES.aiCyberOps,
      fallbackImageUrl: GENERATED_IMAGES.aiNeuralStudio,
      mediaType: 'photo',
      isLiveFeed: false,
      keywords: ['ai', 'security', 'cryptography', 'models', 'audit'],
    },
    {
      id: 'ed-science-observatory-exoplanet',
      title: 'High-Altitude Optical Interferometer Resolves Cloud Bands on Nearby Temperate Exoplanet',
      summary: 'Adaptive mirror arrays pierce atmospheric turbulence to capture direct near-infrared spectra.',
      keyPoints: [
        'Dual-dome interferometry sharpens angular resolution fourfold over single-mirror surveys.',
        'Spectral lines indicate water vapor stability along the planet terminator zone.',
        'Public calibration datasets open this month to university astrophysics teams worldwide.',
      ],
      category: 'Science & Space',
      topicKey: 'science',
      source: 'Astrophysics Dispatch',
      publishedAt: minsAgo(375),
      url: 'https://www.theguardian.com/science',
      imageUrl: GENERATED_IMAGES.scienceObservatory,
      fallbackImageUrl: GENERATED_IMAGES.orbitalSatellite,
      mediaType: 'photo',
      isLiveFeed: false,
      keywords: ['astronomy', 'observatory', 'exoplanet', 'space', 'science'],
    },
  ];
}

import type { PalapaFloatingContextType } from '../../lib/enterpriseApi';
import type { SiteLanguage, WorkspaceTab } from '../../types/vtba';

export type MrPalapaAnimationState =
  | 'idle'
  | 'welcome'
  | 'greeting'
  | 'listening'
  | 'thinking'
  | 'explaining'
  | 'confirming'
  | 'error';

export type MrPalapaSurface = 'launcher' | 'header' | 'welcome';

export const MR_PALAPA_POSE_ASSETS = {
  avatar: '/assets/aistudio/mr-palapa-avatar.png',
  welcome: '/assets/aistudio/mr-palapa-welcome.png',
  thumbsup: '/assets/aistudio/mr-palapa-thumbsup.png',
  ok: '/assets/aistudio/mr-palapa-ok.png',
  thinking: '/assets/aistudio/mr-palapa-thinking.png',
  explaining: '/assets/aistudio/mr-palapa-explaining.png',
} as const;

export function getMrPalapaPoseAsset(
  state: MrPalapaAnimationState,
  surface: MrPalapaSurface = 'launcher'
): string {
  if (surface === 'welcome') {
    return MR_PALAPA_POSE_ASSETS.welcome;
  }

  switch (state) {
    case 'thinking':
      return MR_PALAPA_POSE_ASSETS.thinking;
    case 'explaining':
      return MR_PALAPA_POSE_ASSETS.explaining;
    case 'greeting':
    case 'listening':
      return MR_PALAPA_POSE_ASSETS.ok;
    case 'confirming':
      return MR_PALAPA_POSE_ASSETS.thumbsup;
    case 'error':
      return MR_PALAPA_POSE_ASSETS.thinking;
    case 'welcome':
    case 'idle':
    default:
      return surface === 'header'
        ? MR_PALAPA_POSE_ASSETS.thumbsup
        : MR_PALAPA_POSE_ASSETS.avatar;
  }
}

export function getMrPalapaStateMotionClass(state: MrPalapaAnimationState): string {
  switch (state) {
    case 'thinking':
      return 'animate-mr-palapa-think';
    case 'explaining':
      return 'animate-mr-palapa-explain';
    case 'greeting':
    case 'welcome':
      return 'animate-mr-palapa-greet';
    case 'listening':
      return 'animate-mr-palapa-listen';
    case 'confirming':
      return 'animate-mr-palapa-confirm';
    case 'error':
      return '-rotate-1';
    case 'idle':
    default:
      return 'animate-mr-palapa-breathe';
  }
}

export interface MrPalapaSpeechState {
  visible: boolean;
  title: string;
  message: string;
  variant: 'greeting' | 'thinking' | 'success' | 'error';
}

export interface MrPalapaPromptSuggestion {
  label: string;
  prompt: string;
  contextType: PalapaFloatingContextType;
}

const CONTEXTUAL_GREETINGS: Record<SiteLanguage, Record<string, string>> = {
  en: {
    home: 'Welcome to VALNUSA. Looking for industrial maintenance, asset reliability, or IIoT solutions?',
    about: 'Curious about VALNUSA capabilities or how PALAPA integrates with our reliability services?',
    solutions: 'Exploring our 6 solution pillars? Ask me which approach matches your plant objectives.',
    services: 'Exploring VALNUSA services? Ask about reliability audits, PdM, or engineering advisory.',
    'service-detail': 'Reviewing a service scope? I can help map deliverables to your equipment criticality.',
    products: 'Comparing pumps, valves, sensors, or skids? Ask me about sizing, selection, or integration.',
    industries: 'Ask how maintenance and reliability benchmarks adapt to your specific industry sector.',
    technologies: 'Exploring Condition Monitoring, AI, or IIoT? Ask how each technology deploys on-site.',
    insights: 'Need a concise breakdown of an engineering methodology or ISO 55000 / RCM topic?',
    contact: 'Preparing an inquiry or RFQ? I can help scope your technical requirements first.',
    calculators: 'Running an engineering or ROI model? Ask me to interpret inputs or validate assumptions.',
    'digital-workspace': 'Working inside VALNUSA Workspace? Ask about asset health, records, or reports.',
    default: 'How can I assist with your industrial maintenance or reliability question today?',
  },
  id: {
    home: 'Selamat datang di VALNUSA. Sedang mencari solusi pemeliharaan industri, keandalan aset, atau IIoT?',
    about: 'Ingin tahu kapabilitas VALNUSA atau bagaimana PALAPA mendukung layanan keandalan kami?',
    solutions: 'Menjelajahi 6 pilar solusi? Tanyakan pendekatan mana yang paling sesuai untuk pabrik Anda.',
    services: 'Meninjau layanan VALNUSA? Tanyakan audit keandalan, PdM, atau konsultasi rekayasa.',
    'service-detail': 'Meninjau cakupan layanan? Saya dapat membantu memetakan ruang lingkup ke aset kritis Anda.',
    products: 'Membandingkan pompa, valve, sensor, atau skid? Tanyakan seleksi maupun integrasinya.',
    industries: 'Tanyakan bagaimana strategi pemeliharaan & keandalan diterapkan di sektor industri Anda.',
    technologies: 'Menjelajahi Condition Monitoring, AI, atau IIoT? Tanyakan skenario implementasinya di pabrik.',
    insights: 'Butuh ringkasan cepat metodologi rekayasa, RCM, atau manajemen aset ISO 55000?',
    contact: 'Sedang menyiapkan RFQ atau pertanyaan teknis? Saya bantu merapikan kebutuhan Anda lebih dulu.',
    calculators: 'Menggunakan kalkulator teknik/ROI? Tanyakan interpretasi hasil atau parameter masukan.',
    'digital-workspace': 'Sedang bekerja di VALNUSA Workspace? Tanyakan konteks aset atau penyusunan laporan.',
    default: 'Ada yang bisa Mr. Palapa bantu terkait pemeliharaan dan keandalan industri hari ini?',
  },
};

export function getContextualGreeting(tab: WorkspaceTab, siteLang: SiteLanguage): string {
  const dict = CONTEXTUAL_GREETINGS[siteLang] || CONTEXTUAL_GREETINGS.en;
  return dict[tab] || dict.default;
}

export function getContextualStarterPrompts(
  tab: WorkspaceTab,
  siteLang: SiteLanguage,
  activeAssetLabel?: string | null
): MrPalapaPromptSuggestion[] {
  const isId = siteLang === 'id';
  const prompts: MrPalapaPromptSuggestion[] = [];

  if (activeAssetLabel) {
    prompts.push({
      label: isId
        ? `Cek strategi keandalan ${activeAssetLabel}`
        : `Reliability plan for ${activeAssetLabel}`,
      prompt: isId
        ? `Berikan ringkasan strategi pemeliharaan dan pemantauan kondisi awal untuk aset ${activeAssetLabel}.`
        : `Provide an initial maintenance and condition monitoring strategy for asset ${activeAssetLabel}.`,
      contextType: 'asset_health',
    });
  }

  switch (tab) {
    case 'products':
    case 'technologies':
      prompts.push(
        {
          label: isId ? 'Pilih sensor condition monitoring' : 'Select condition monitoring sensors',
          prompt: isId
            ? 'Kriteria apa saja untuk memilih sensor vibrasi & temperatur IIoT untuk pompa sentrifugal kritis?'
            : 'What criteria matter when selecting IIoT vibration & temperature sensors for critical centrifugal pumps?',
          contextType: 'maintenance',
        },
        {
          label: isId ? 'Paket skid vs peralatan terpisah' : 'Skid package vs individual equipment',
          prompt: isId
            ? 'Kapan pabrik sebaiknya memilih paket skid terintegrasi dibanding pengadaan peralatan individual?'
            : 'When should an industrial plant choose an integrated skid package instead of individual equipment procurement?',
          contextType: 'process_engineering',
        }
      );
      break;
    case 'industries':
      prompts.push(
        {
          label: isId ? 'Fokus keandalan sektor industri' : 'Sector reliability priorities',
          prompt: isId
            ? 'Apa saja tantangan keandalan peralatan paling umum di industri proses kontinyu dan cara mengatasinya?'
            : 'What are the most common equipment reliability challenges in continuous process plants and how do we prioritize them?',
          contextType: 'reliability',
        },
        {
          label: isId ? 'Langkah awal Predictive Maintenance' : 'Starting Predictive Maintenance',
          prompt: isId
            ? 'Bagaimana menyusun roadmap bertahap Predictive Maintenance untuk pabrik eksisting dengan anggaran terbatas?'
            : 'How do we structure a phased Predictive Maintenance roadmap for a brownfield plant with constrained budget?',
          contextType: 'maintenance',
        }
      );
      break;
    case 'calculators':
      prompts.push({
        label: isId ? 'Validasi asumsi ROI keandalan' : 'Validate reliability ROI assumptions',
        prompt: isId
          ? 'Bagaimana membedakan penghematan OPEX tunai langsung dan nilai avoided downtime agar model ROI tidak bias?'
          : 'How do we separate direct cash OPEX savings from avoided downtime assumptions in a reliability ROI business case?',
        contextType: 'calculation',
      });
      break;
    default:
      prompts.push(
        {
          label: isId ? 'Layanan keandalan VALNUSA' : 'VALNUSA reliability solutions',
          prompt: isId
            ? 'Jelaskan bagaimana VALNUSA membantu meningkatkan keandalan peralatan dan kinerja pemeliharaan pabrik.'
            : 'How does VALNUSA help industrial plants improve equipment reliability and maintenance performance?',
          contextType: 'general',
        },
        {
          label: isId ? 'Troubleshooting getaran tinggi' : 'High vibration troubleshooting',
          prompt: isId
            ? 'Langkah verifikasi awal apa yang perlu dilakukan jika pompa sentrifugal mengalami peningkatan vibrasi bearing?'
            : 'What initial verification checks should an engineer perform when a centrifugal pump shows rising bearing vibration?',
          contextType: 'troubleshooting',
        },
        {
          label: isId ? 'Tentang platform PALAPA' : 'About PALAPA platform',
          prompt: isId
            ? 'Apa peran PALAPA (mr-palapa.ai.studio) dibandingkan layanan korporat VALNUSA?'
            : 'How does the standalone PALAPA platform (mr-palapa.ai.studio) complement VALNUSA corporate services?',
          contextType: 'general',
        }
      );
      break;
  }

  return prompts.slice(0, 3);
}

export function getPageContextLabel(tab: WorkspaceTab): string {
  switch (tab) {
    case 'home':
      return 'VALNUSA Corporate Home';
    case 'about':
      return 'About VALNUSA';
    case 'solutions':
    case 'services':
    case 'service-detail':
      return 'Solutions & Services';
    case 'products':
      return 'Products, Technologies & Integrated Solutions';
    case 'industries':
      return 'Industries We Serve';
    case 'technologies':
      return 'Industrial Technologies';
    case 'insights':
      return 'Knowledge Center';
    case 'contact':
      return 'Contact & Partnership';
    case 'calculators':
      return 'Engineering & ROI Calculators';
    case 'digital-workspace':
      return 'VALNUSA Workspace';
    default:
      return 'VALNUSA Corporate Website';
  }
}

export function mapTabToDefaultContextType(tab: WorkspaceTab): PalapaFloatingContextType {
  switch (tab) {
    case 'calculators':
      return 'calculation';
    case 'technologies':
      return 'maintenance';
    case 'products':
      return 'process_engineering';
    case 'solutions':
    case 'services':
    case 'service-detail':
      return 'reliability';
    default:
      return 'general';
  }
}

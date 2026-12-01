import React from 'react';
import type { SchematicKind } from '../data/productsCatalog';

interface TechnicalSchematicSvgProps {
  kind: SchematicKind;
  title?: string;
  className?: string;
}

export const TechnicalSchematicSvg: React.FC<TechnicalSchematicSvgProps> = ({
  kind,
  title,
  className = '',
}) => {
  return (
    <div
      className={`relative rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-950 overflow-hidden ${className}`}
    >
      <div className="px-3 py-1.5 border-b border-[#DCE4EE] dark:border-slate-800 flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-[#526477] dark:text-slate-400">
        <span>ISA-5.1 / P&amp;ID SCHEMATIC</span>
        <span>{title || kind.toUpperCase()}</span>
      </div>

      <svg
        viewBox="0 0 360 170"
        className="w-full h-auto block"
        role="img"
        aria-label={title ? `${title} technical schematic` : `${kind} technical schematic`}
      >
        {/* Subtle blueprint grid */}
        <defs>
          <pattern id={`grid-${kind}`} width="20" height="20" patternUnits="userSpaceOnUse">
            <path
              d="M 20 0 L 0 0 0 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.4"
              className="text-slate-300/60 dark:text-slate-800"
            />
          </pattern>
        </defs>
        <rect width="360" height="170" fill={`url(#grid-${kind})`} />

        {kind === 'pump' && (
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            {/* Suction & Discharge pipe */}
            <path d="M 28 96 L 138 96" stroke="#101E3A" className="dark:stroke-slate-300" strokeWidth="2.5" />
            <path d="M 180 62 L 180 38 L 332 38" stroke="#101E3A" className="dark:stroke-slate-300" strokeWidth="2.5" />
            {/* Pump casing */}
            <circle cx="166" cy="96" r="28" fill="#FFFFFF" className="dark:fill-slate-900" stroke="#1686C8" strokeWidth="2.5" />
            <path d="M 180 68 L 180 96" stroke="#1686C8" strokeWidth="2.5" />
            {/* Impeller */}
            <polygon points="154,96 176,83 176,109" fill="#38BDF8" fillOpacity="0.25" stroke="#1686C8" strokeWidth="1.8" />
            {/* Strainer on suction */}
            <polygon points="74,88 94,88 84,108" fill="#FFFFFF" className="dark:fill-slate-900" stroke="#526477" strokeWidth="1.6" />
            {/* Check valve on discharge */}
            <polygon points="222,30 236,38 222,46" fill="#FFFFFF" className="dark:fill-slate-900" stroke="#1686C8" strokeWidth="1.8" />
            <line x1="236" y1="30" x2="236" y2="46" stroke="#1686C8" strokeWidth="1.8" />
            {/* Instrumentation bubbles PT / FT / VI */}
            <line x1="112" y1="96" x2="112" y2="60" stroke="#38BDF8" strokeWidth="1.3" strokeDasharray="3 2" />
            <circle cx="112" cy="48" r="12" fill="#FFFFFF" className="dark:fill-slate-900" stroke="#38BDF8" strokeWidth="1.6" />
            <text x="112" y="51" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="#101E3A" className="dark:fill-slate-200">PT</text>

            <line x1="274" y1="38" x2="274" y2="76" stroke="#38BDF8" strokeWidth="1.3" strokeDasharray="3 2" />
            <circle cx="274" cy="88" r="12" fill="#FFFFFF" className="dark:fill-slate-900" stroke="#38BDF8" strokeWidth="1.6" />
            <text x="274" y="91" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="#101E3A" className="dark:fill-slate-200">FT</text>

            <line x1="166" y1="124" x2="166" y2="140" stroke="#1686C8" strokeWidth="1.3" strokeDasharray="3 2" />
            <rect x="200" y="128" width="94" height="22" rx="4" fill="#101E3A" />
            <text x="247" y="142" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="#FFFFFF">VFD / NPSH / VIB</text>
            <line x1="166" y1="139" x2="200" y2="139" stroke="#1686C8" strokeWidth="1.3" strokeDasharray="3 2" />

            <text x="46" y="114" fontSize="8" fontFamily="monospace" fill="#526477">SUCTION</text>
            <text x="292" y="29" fontSize="8" fontFamily="monospace" fill="#526477">DISCHARGE</text>
          </g>
        )}

        {kind === 'compressor' && (
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M 24 88 L 96 88" stroke="#101E3A" className="dark:stroke-slate-300" strokeWidth="2.5" />
            <path d="M 196 88 L 334 88" stroke="#101E3A" className="dark:stroke-slate-300" strokeWidth="2.5" />
            {/* Knockout scrubber */}
            <rect x="58" y="60" width="24" height="58" rx="6" fill="#FFFFFF" className="dark:fill-slate-900" stroke="#526477" strokeWidth="1.8" />
            {/* ISO Compressor trapezoid */}
            <polygon points="116,54 196,70 196,106 116,122" fill="#FFFFFF" className="dark:fill-slate-900" stroke="#1686C8" strokeWidth="2.5" />
            <text x="156" y="92" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#101E3A" className="dark:fill-slate-100">COMP</text>
            {/* Aftercooler */}
            <circle cx="242" cy="88" r="18" fill="#FFFFFF" className="dark:fill-slate-900" stroke="#1686C8" strokeWidth="2" />
            <path d="M 231 82 L 242 94 L 253 82" stroke="#38BDF8" strokeWidth="1.6" />
            {/* PSV branch */}
            <path d="M 288 88 L 288 54" stroke="#101E3A" className="dark:stroke-slate-300" strokeWidth="1.8" />
            <polygon points="282,54 294,54 288,43" fill="#38BDF8" stroke="#1686C8" strokeWidth="1.4" />
            <text x="302" y="48" fontSize="8" fontFamily="monospace" fill="#1686C8">PSV</text>
            {/* Anti-surge loop */}
            <path d="M 214 88 L 214 140 L 100 140 L 100 88" stroke="#38BDF8" strokeWidth="1.5" strokeDasharray="4 3" />
            <rect x="132" y="130" width="52" height="18" rx="3" fill="#101E3A" />
            <text x="158" y="142" textAnchor="middle" fontSize="7.5" fontFamily="monospace" fill="#FFFFFF">ANTI-SURGE</text>
            <text x="48" y="52" fontSize="7.5" fontFamily="monospace" fill="#526477">SCRUBBER</text>
            <text x="222" y="120" fontSize="7.5" fontFamily="monospace" fill="#526477">COOLER</text>
          </g>
        )}

        {kind === 'thermal' && (
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            {/* Hot stream */}
            <path d="M 28 74 L 116 74" stroke="#1686C8" strokeWidth="2.5" />
            <path d="M 244 74 L 332 74" stroke="#1686C8" strokeWidth="2.5" />
            {/* Exchanger shell */}
            <rect x="116" y="54" width="128" height="58" rx="18" fill="#FFFFFF" stroke="#101E3A" className="dark:fill-slate-900 dark:stroke-slate-300" strokeWidth="2.4" />
            <path d="M 116 83 L 146 66 L 178 100 L 210 66 L 244 83" stroke="#38BDF8" strokeWidth="2" />
            {/* Cold stream */}
            <path d="M 148 24 L 148 54" stroke="#38BDF8" strokeWidth="2" />
            <path d="M 212 112 L 212 146" stroke="#38BDF8" strokeWidth="2" />
            {/* Temp transmitter & modulating control */}
            <circle cx="288" cy="40" r="12" fill="#FFFFFF" className="dark:fill-slate-900" stroke="#1686C8" strokeWidth="1.6" />
            <text x="288" y="43" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="#101E3A" className="dark:fill-slate-200">TT</text>
            <line x1="288" y1="52" x2="288" y2="74" stroke="#1686C8" strokeWidth="1.3" strokeDasharray="3 2" />
            <path d="M 276 40 L 190 40" stroke="#38BDF8" strokeWidth="1.3" strokeDasharray="3 2" />
            <circle cx="148" cy="39" r="6" fill="#FFFFFF" className="dark:fill-slate-900" stroke="#1686C8" strokeWidth="1.5" />
            <text x="40" y="65" fontSize="8" fontFamily="monospace" fill="#526477">PROCESS IN</text>
            <text x="262" y="92" fontSize="8" fontFamily="monospace" fill="#526477">OUTLET</text>
            <text x="158" y="29" fontSize="8" fontFamily="monospace" fill="#1686C8">UTILITY / STEAM</text>
          </g>
        )}

        {kind === 'valve' && (
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M 32 92 L 138 92" stroke="#101E3A" className="dark:stroke-slate-300" strokeWidth="3" />
            <path d="M 222 92 L 328 92" stroke="#101E3A" className="dark:stroke-slate-300" strokeWidth="3" />
            {/* Bowtie valve body */}
            <polygon points="138,70 180,92 138,114" fill="#FFFFFF" className="dark:fill-slate-900" stroke="#1686C8" strokeWidth="2.4" />
            <polygon points="222,70 180,92 222,114" fill="#FFFFFF" className="dark:fill-slate-900" stroke="#1686C8" strokeWidth="2.4" />
            {/* Flanges */}
            <line x1="126" y1="74" x2="126" y2="110" stroke="#101E3A" className="dark:stroke-slate-300" strokeWidth="3" />
            <line x1="234" y1="74" x2="234" y2="110" stroke="#101E3A" className="dark:stroke-slate-300" strokeWidth="3" />
            {/* Stem & Handwheel / Actuator */}
            <line x1="180" y1="92" x2="180" y2="42" stroke="#101E3A" className="dark:stroke-slate-300" strokeWidth="2.2" />
            <rect x="154" y="24" width="52" height="18" rx="3" fill="#101E3A" />
            <text x="180" y="36" textAnchor="middle" fontSize="7.5" fontFamily="monospace" fill="#FFFFFF">ISO 5211</text>
            <circle cx="80" cy="52" r="11" fill="#FFFFFF" className="dark:fill-slate-900" stroke="#38BDF8" strokeWidth="1.5" />
            <text x="80" y="55" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="#101E3A" className="dark:fill-slate-200">PI</text>
            <line x1="80" y1="63" x2="80" y2="92" stroke="#38BDF8" strokeWidth="1.2" strokeDasharray="3 2" />
            <text x="180" y="138" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="#526477">ASME B16.5 FLANGED / ESD READY</text>
          </g>
        )}

        {kind === 'control-valve' && (
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M 32 104 L 138 104" stroke="#101E3A" className="dark:stroke-slate-300" strokeWidth="2.6" />
            <path d="M 222 104 L 328 104" stroke="#101E3A" className="dark:stroke-slate-300" strokeWidth="2.6" />
            <polygon points="138,84 180,104 138,124" fill="#FFFFFF" className="dark:fill-slate-900" stroke="#1686C8" strokeWidth="2.4" />
            <polygon points="222,84 180,104 222,124" fill="#FFFFFF" className="dark:fill-slate-900" stroke="#1686C8" strokeWidth="2.4" />
            {/* Diaphragm actuator */}
            <line x1="180" y1="104" x2="180" y2="54" stroke="#101E3A" className="dark:stroke-slate-300" strokeWidth="2.2" />
            <path d="M 152 54 A 28 24 0 0 1 208 54 Z" fill="#1686C8" fillOpacity="0.2" stroke="#1686C8" strokeWidth="2.2" />
            {/* Smart Positioner */}
            <rect x="218" y="42" width="44" height="22" rx="3" fill="#101E3A" />
            <text x="240" y="56" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="#FFFFFF">POS</text>
            <line x1="208" y1="53" x2="218" y2="53" stroke="#38BDF8" strokeWidth="1.6" />
            {/* Flow transmitter PID */}
            <circle cx="90" cy="54" r="12" fill="#FFFFFF" className="dark:fill-slate-900" stroke="#38BDF8" strokeWidth="1.6" />
            <text x="90" y="57" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="#101E3A" className="dark:fill-slate-200">FIC</text>
            <path d="M 102 54 L 152 54" stroke="#38BDF8" strokeWidth="1.3" strokeDasharray="3 2" />
            <line x1="90" y1="66" x2="90" y2="104" stroke="#38BDF8" strokeWidth="1.3" strokeDasharray="3 2" />
            <text x="180" y="148" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="#526477">4-20 mA + HART · Cv MODULATION</text>
          </g>
        )}

        {kind === 'psv' && (
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            {/* Protected Vessel */}
            <rect x="44" y="64" width="66" height="82" rx="14" fill="#FFFFFF" stroke="#101E3A" className="dark:fill-slate-900 dark:stroke-slate-300" strokeWidth="2.4" />
            <text x="77" y="109" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="#526477">VESSEL</text>
            {/* Inlet pipe up */}
            <path d="M 77 64 L 77 36 L 172 36 L 172 68" stroke="#101E3A" className="dark:stroke-slate-300" strokeWidth="2.4" />
            {/* Angle PSV symbol */}
            <polygon points="160,68 184,68 172,88" fill="#38BDF8" fillOpacity="0.25" stroke="#1686C8" strokeWidth="2" />
            <polygon points="196,76 196,100 176,88" fill="#FFFFFF" className="dark:fill-slate-900" stroke="#1686C8" strokeWidth="2" />
            {/* Spring */}
            <path d="M 172 44 L 172 52 L 166 56 L 178 60 L 166 64 L 172 68" stroke="#101E3A" className="dark:stroke-slate-300" strokeWidth="1.6" />
            {/* Outlet to flare/safe */}
            <path d="M 196 88 L 316 88" stroke="#1686C8" strokeWidth="2.4" />
            <polygon points="310,83 322,88 310,93" fill="#1686C8" />
            <text x="268" y="79" fontSize="8" fontFamily="monospace" fill="#1686C8">SAFE DISCHARGE</text>
            <text x="218" y="128" fontSize="8" fontFamily="monospace" fill="#526477">API 520 / 526 SET PRESSURE</text>
          </g>
        )}

        {kind === 'instrument' && (
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M 32 108 L 328 108" stroke="#101E3A" className="dark:stroke-slate-300" strokeWidth="3" />
            {[
              { x: 84, tag: 'PT', sub: 'PRESSURE' },
              { x: 152, tag: 'TT', sub: 'TEMP' },
              { x: 220, tag: 'FT', sub: 'FLOW' },
              { x: 288, tag: 'AT', sub: 'ANALYTICAL' },
            ].map((item) => (
              <g key={item.tag}>
                <line x1={item.x} y1="108" x2={item.x} y2="68" stroke="#38BDF8" strokeWidth="1.5" strokeDasharray="3 2" />
                <circle cx={item.x} cy="52" r="16" fill="#FFFFFF" className="dark:fill-slate-900" stroke="#1686C8" strokeWidth="2" />
                <line x1={item.x - 15} y1="52" x2={item.x + 15} y2="52" stroke="#DCE4EE" strokeWidth="1" />
                <text x={item.x} y="56" textAnchor="middle" fontSize="9" fontFamily="monospace" fontWeight="bold" fill="#101E3A" className="dark:fill-slate-100">
                  {item.tag}
                </text>
                <text x={item.x} y="128" textAnchor="middle" fontSize="7" fontFamily="monospace" fill="#526477">
                  {item.sub}
                </text>
              </g>
            ))}
            <path d="M 84 36 L 84 22 L 288 22 L 288 36" stroke="#101E3A" className="dark:stroke-slate-400" strokeWidth="1.4" />
            <rect x="132" y="13" width="96" height="16" rx="3" fill="#101E3A" />
            <text x="180" y="24" textAnchor="middle" fontSize="7.5" fontFamily="monospace" fill="#FFFFFF">4-20 mA HART / PLC</text>
          </g>
        )}

        {kind === 'sensor-iiot' && (
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            {/* Asset block */}
            <rect x="34" y="64" width="92" height="54" rx="6" fill="#FFFFFF" stroke="#101E3A" className="dark:fill-slate-900 dark:stroke-slate-300" strokeWidth="2" />
            <text x="80" y="88" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="#101E3A" className="dark:fill-slate-200">ROTATING</text>
            <text x="80" y="100" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="#526477">ASSET</text>
            {/* Sensors */}
            <circle cx="80" cy="54" r="10" fill="#38BDF8" fillOpacity="0.2" stroke="#1686C8" strokeWidth="1.8" />
            <text x="80" y="57" textAnchor="middle" fontSize="7.5" fontFamily="monospace" fill="#101E3A" className="dark:fill-slate-100">VT</text>
            {/* Gateway */}
            <line x1="90" y1="54" x2="156" y2="54" stroke="#38BDF8" strokeWidth="1.8" strokeDasharray="4 2" />
            <rect x="156" y="42" width="76" height="58" rx="6" fill="#101E3A" />
            <text x="194" y="67" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="#38BDF8">EDGE IIoT</text>
            <text x="194" y="80" textAnchor="middle" fontSize="7" fontFamily="monospace" fill="#FFFFFF">OPC UA / MQTT</text>
            {/* Historian */}
            <line x1="232" y1="71" x2="262" y2="71" stroke="#1686C8" strokeWidth="1.8" />
            <rect x="262" y="46" width="68" height="50" rx="6" fill="#FFFFFF" className="dark:fill-slate-900" stroke="#1686C8" strokeWidth="2" />
            <text x="296" y="68" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="#101E3A" className="dark:fill-slate-100">CBM /</text>
            <text x="296" y="80" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="#1686C8">HISTORIAN</text>
            <text x="180" y="142" textAnchor="middle" fontSize="7.5" fontFamily="monospace" fill="#526477">READ-ONLY OT DECOUPLING · IEC 62443</text>
          </g>
        )}

        {kind === 'filtration' && (
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M 28 86 L 106 86" stroke="#101E3A" className="dark:stroke-slate-300" strokeWidth="2.5" />
            <path d="M 254 86 L 332 86" stroke="#101E3A" className="dark:stroke-slate-300" strokeWidth="2.5" />
            {/* Duplex vessels */}
            <rect x="122" y="44" width="40" height="84" rx="10" fill="#FFFFFF" className="dark:fill-slate-900" stroke="#1686C8" strokeWidth="2.2" />
            <line x1="122" y1="68" x2="162" y2="68" stroke="#38BDF8" strokeDasharray="3 2" strokeWidth="1.5" />
            <rect x="198" y="44" width="40" height="84" rx="10" fill="#FFFFFF" className="dark:fill-slate-900" stroke="#526477" strokeWidth="1.8" strokeDasharray="4 2" />
            <path d="M 106 86 L 122 86 M 162 86 L 254 86" stroke="#101E3A" className="dark:stroke-slate-300" strokeWidth="2" />
            {/* DP transmitter */}
            <circle cx="180" cy="24" r="12" fill="#FFFFFF" className="dark:fill-slate-900" stroke="#38BDF8" strokeWidth="1.6" />
            <text x="180" y="27" textAnchor="middle" fontSize="7.5" fontFamily="monospace" fill="#101E3A" className="dark:fill-slate-200">PDT</text>
            <path d="M 88 86 L 88 24 L 168 24" stroke="#38BDF8" strokeWidth="1.2" strokeDasharray="3 2" />
            <path d="M 192 24 L 274 24 L 274 86" stroke="#38BDF8" strokeWidth="1.2" strokeDasharray="3 2" />
            <text x="180" y="148" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="#526477">DUPLEX / COALESCING · ΔP MONITORED</text>
          </g>
        )}

        {kind === 'skid' && (
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            {/* Structural Skid Base Frame */}
            <rect x="34" y="126" width="292" height="12" rx="2" fill="#101E3A" />
            <text x="180" y="152" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="#526477">SINGLE-LIFT STRUCTURAL SKID BASE · BATTERY LIMITS</text>
            {/* Piping Header */}
            <path d="M 18 92 L 342 92" stroke="#101E3A" className="dark:stroke-slate-300" strokeWidth="2.5" />
            {/* Pump (Layer 1) */}
            <circle cx="88" cy="100" r="16" fill="#FFFFFF" className="dark:fill-slate-900" stroke="#1686C8" strokeWidth="2.2" />
            <text x="88" y="103" textAnchor="middle" fontSize="7.5" fontFamily="monospace" fill="#101E3A" className="dark:fill-slate-100">L1</text>
            {/* Exchanger / Filter (Layer 2) */}
            <rect x="134" y="64" width="38" height="48" rx="6" fill="#FFFFFF" className="dark:fill-slate-900" stroke="#1686C8" strokeWidth="2" />
            <text x="153" y="91" textAnchor="middle" fontSize="7.5" fontFamily="monospace" fill="#101E3A" className="dark:fill-slate-100">L2</text>
            {/* Control / PSV (Layer 3) */}
            <polygon points="196,80 218,92 196,104" fill="#FFFFFF" className="dark:fill-slate-900" stroke="#1686C8" strokeWidth="2" />
            <polygon points="240,80 218,92 240,104" fill="#FFFFFF" className="dark:fill-slate-900" stroke="#1686C8" strokeWidth="2" />
            <path d="M 218 92 L 218 64" stroke="#1686C8" strokeWidth="1.8" />
            <text x="218" y="56" textAnchor="middle" fontSize="7.5" fontFamily="monospace" fill="#1686C8">L3</text>
            {/* PLC / IIoT Cabinet (Layer 4) */}
            <rect x="272" y="42" width="44" height="72" rx="4" fill="#1686C8" fillOpacity="0.14" stroke="#38BDF8" strokeWidth="2" />
            <text x="294" y="74" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="#101E3A" className="dark:fill-slate-100">PLC</text>
            <text x="294" y="86" textAnchor="middle" fontSize="7" fontFamily="monospace" fill="#1686C8">L4 IIoT</text>
          </g>
        )}
      </svg>
    </div>
  );
};

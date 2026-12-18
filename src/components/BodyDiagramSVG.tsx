import React from 'react';
import { BodyRegion, BodyView } from '../types/health';

interface BodyDiagramSVGProps {
  view: BodyView;
  selectedRegion: BodyRegion | null;
  selectedSubLocationId?: string;
  onSelectRegion: (region: BodyRegion) => void;
}

const SUB_LOCATION_PIN_COORDS: Record<
  string,
  { x: number; y: number; view?: BodyView }
> = {
  // Head & Neck
  forehead_temples: { x: 110, y: 38, view: 'front' },
  eyes_eyelids: { x: 101, y: 51, view: 'front' },
  nose_sinuses: { x: 110, y: 58, view: 'front' },
  ears_hearing: { x: 78, y: 56 },
  mouth_lips_teeth: { x: 110, y: 71, view: 'front' },
  jaw_cheeks: { x: 124, y: 72, view: 'front' },
  mouth_throat: { x: 110, y: 92, view: 'front' },
  occiput_scalp: { x: 110, y: 52, view: 'back' },
  neck_cervical: { x: 110, y: 98 },

  // Torso & Arms
  heart_chest: { x: 120, y: 145, view: 'front' },
  lungs_breathing: { x: 96, y: 142 },
  ribs_breast: { x: 128, y: 158, view: 'front' },
  abdomen: { x: 110, y: 206, view: 'front' },
  belly_stomach: { x: 110, y: 190, view: 'front' },
  lower_belly: { x: 110, y: 222, view: 'front' },
  pelvic_bladder: { x: 110, y: 234, view: 'front' },
  sides_flanks: { x: 144, y: 196 },
  upper_back_shoulders: { x: 110, y: 140, view: 'back' },
  lower_back_lumbar: { x: 110, y: 208, view: 'back' },
  shoulder_armpit: { x: 162, y: 124 },
  upper_arm_elbow: { x: 176, y: 170 },
  wrist: { x: 182, y: 214 },
  hands_palms: { x: 185, y: 229 },
  fingers_thumbs: { x: 189, y: 242 },
  fingernails: { x: 192, y: 247 },

  // Lower Body
  hip_pelvis: { x: 138, y: 254 },
  glutes_sacrum: { x: 110, y: 266, view: 'back' },
  thigh_quad_hamstring: { x: 136, y: 304 },
  knee_joint: { x: 134, y: 342 },
  shin_calf: { x: 132, y: 382 },
  ankle: { x: 132, y: 422 },
  foot_heel_arch: { x: 136, y: 436 },
  toes_toenails: { x: 144, y: 444 },

  // Whole Body & Blood / Systemic
  blood_circulation: { x: 120, y: 152 },
  lymph_nodes_spleen: { x: 136, y: 174 },
  systemic_b_symptoms: { x: 110, y: 162 },
  widespread_bone_fatigue: { x: 110, y: 260 },
  systemic_skin_jaundice_itching: { x: 86, y: 184 },
  endocrine_metabolic_whole: { x: 110, y: 102 },
};

export const BodyDiagramSVG: React.FC<BodyDiagramSVGProps> = ({
  view,
  selectedRegion,
  selectedSubLocationId,
  onSelectRegion,
}) => {
  const isWholeBody = selectedRegion === 'whole_body';

  const getRegionColors = (region: BodyRegion) => {
    const isSelected = selectedRegion === region;
    if (isWholeBody) {
      return {
        fill: '#FFE4E6',
        stroke: '#E11D48',
        strokeWidth: 2.2,
        detailStroke: '#BE123C',
      };
    }
    return {
      fill: isSelected ? '#BAE6FD' : '#E2E8F0',
      stroke: isSelected ? '#0284C7' : '#64748B',
      strokeWidth: isSelected ? 2.5 : 1.5,
      detailStroke: isSelected ? '#0369A1' : '#94A3B8',
    };
  };

  const headColors = getRegionColors('head');
  const torsoColors = getRegionColors('torso');
  const lowerColors = getRegionColors('lower_body');

  const handleKey = (e: React.KeyboardEvent, region: BodyRegion) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelectRegion(region);
    }
  };

  const activePin = selectedSubLocationId
    ? SUB_LOCATION_PIN_COORDS[selectedSubLocationId]
    : undefined;

  return (
    <div className="relative w-full max-w-[290px] mx-auto select-none">
      <svg
        viewBox="0 0 264 466"
        className="w-full h-auto drop-shadow-xs"
        role="img"
        aria-label={`Interactive human body diagram (${view} view) with Head, Torso & Arms, Lower Body, and Whole Body & Blood regions`}
      >
        {/* Subtle whole-body systemic aura when Whole Body & Blood is active */}
        {isWholeBody && (
          <ellipse
            cx="110"
            cy="235"
            rx="94"
            ry="224"
            fill="#FFE4E6"
            fillOpacity="0.32"
            stroke="#E11D48"
            strokeOpacity="0.45"
            strokeWidth="1.5"
            strokeDasharray="5 4"
            pointerEvents="none"
          />
        )}
        {/* Subtle anatomical midline */}
        <line
          x1="110"
          y1="14"
          x2="110"
          y2="452"
          stroke="currentColor"
          strokeOpacity="0.18"
          strokeDasharray="3 4"
          strokeWidth="1"
        />

        {/* 1. HEAD & NECK REGION (with ears, eyes, nose, mouth landmarks) */}
        <g
          role="button"
          tabIndex={0}
          aria-label="Select Head and Neck region"
          aria-pressed={selectedRegion === 'head'}
          onClick={() => onSelectRegion('head')}
          onKeyDown={(e) => handleKey(e, 'head')}
          className="cursor-pointer focus:outline-none"
        >
          {/* Ears */}
          <ellipse
            cx="78"
            cy="56"
            rx="4"
            ry="8"
            fill={headColors.fill}
            stroke={headColors.stroke}
            strokeWidth={headColors.strokeWidth}
          />
          <ellipse
            cx="142"
            cy="56"
            rx="4"
            ry="8"
            fill={headColors.fill}
            stroke={headColors.stroke}
            strokeWidth={headColors.strokeWidth}
          />

          {/* Cranium & Neck */}
          <path
            d="M110 20 C91 20 80 34 80 54 C80 71 89 85 98 90 L98 106 L122 106 L122 90 C131 85 140 71 140 54 C140 34 129 20 110 20 Z"
            fill={headColors.fill}
            stroke={headColors.stroke}
            strokeWidth={headColors.strokeWidth}
            className="transition-colors duration-150 hover:fill-sky-100"
          />

          {view === 'front' ? (
            <>
              {/* Eyes, Nose & Mouth */}
              <circle cx="99" cy="51" r="2" fill={headColors.detailStroke} />
              <circle cx="121" cy="51" r="2" fill={headColors.detailStroke} />
              <path
                d="M110 51 L108 61 L112 61"
                fill="none"
                stroke={headColors.detailStroke}
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M102 72 Q110 76 118 72"
                fill="none"
                stroke={headColors.detailStroke}
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </>
          ) : (
            <>
              {/* Occipital ridge & cervical spine */}
              <path
                d="M92 64 Q110 70 128 64"
                fill="none"
                stroke={headColors.detailStroke}
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              <line
                x1="110"
                y1="72"
                x2="110"
                y2="104"
                stroke={headColors.detailStroke}
                strokeWidth="1.5"
                strokeDasharray="2 2"
              />
            </>
          )}
        </g>

        {/* 2. TORSO & ARMS REGION (Chest, Heart, Belly, Back, Arms, Wrists, Hands & Fingers) */}
        <g
          role="button"
          tabIndex={0}
          aria-label="Select Torso and Arms region"
          aria-pressed={selectedRegion === 'torso'}
          onClick={() => onSelectRegion('torso')}
          onKeyDown={(e) => handleKey(e, 'torso')}
          className="cursor-pointer focus:outline-none"
        >
          {/* Main torso + arms + shaped hands/fingers */}
          <path
            d="M98 106 L64 114 C52 117 45 128 42 145 L32 216 L24 231 C22 234 25 237 28 235 L33 229 L29 243 C29 246 33 247 35 243 L38 234 L38 247 C38 249 42 249 43 246 L44 233 L47 244 C48 246 51 245 51 242 L49 224 L61 158 L67 156 L68 236 L152 236 L153 156 L159 158 L171 224 L169 242 C169 245 172 246 173 244 L176 233 L177 246 C178 249 182 249 182 247 L182 234 L185 243 C187 247 191 246 191 243 L187 229 L192 235 C195 237 198 234 196 231 L188 216 L178 145 C175 128 168 117 156 114 L122 106 Z"
            fill={torsoColors.fill}
            stroke={torsoColors.stroke}
            strokeWidth={torsoColors.strokeWidth}
            strokeLinejoin="round"
            className="transition-colors duration-150 hover:fill-sky-100"
          />

          {view === 'front' ? (
            <>
              {/* Clavicle, ribcage, heart landmark & belly/navel */}
              <path
                d="M78 124 Q110 132 142 124"
                fill="none"
                stroke={torsoColors.detailStroke}
                strokeWidth="1.3"
                strokeLinecap="round"
              />
              {/* Subtle anatomical heart silhouette on left-center chest */}
              <path
                d="M120 140 C118 137 113 137 113 142 C113 146 120 151 120 151 C120 151 127 146 127 142 C127 137 122 137 120 140 Z"
                fill="none"
                stroke={torsoColors.detailStroke}
                strokeWidth="1.2"
              />
              <path
                d="M80 164 Q110 156 140 164"
                fill="none"
                stroke={torsoColors.detailStroke}
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
              {/* Belly / navel contour */}
              <circle
                cx="110"
                cy="200"
                r="2.2"
                fill={torsoColors.detailStroke}
              />
              <path
                d="M90 192 Q110 185 130 192"
                fill="none"
                stroke={torsoColors.detailStroke}
                strokeWidth="1"
                strokeDasharray="2 3"
              />
            </>
          ) : (
            <>
              {/* Scapulae & thoracic/lumbar spine landmarks */}
              <path
                d="M82 132 C86 148 94 156 98 158 M138 132 C134 148 126 156 122 158"
                fill="none"
                stroke={torsoColors.detailStroke}
                strokeWidth="1.3"
                strokeLinecap="round"
              />
              <line
                x1="110"
                y1="112"
                x2="110"
                y2="232"
                stroke={torsoColors.detailStroke}
                strokeWidth="1.6"
                strokeDasharray="3 3"
              />
            </>
          )}
        </g>

        {/* 3. LOWER BODY REGION (Pelvis, Hips, Thighs, Knees, Calves, Ankles, Feet & Toes) */}
        <g
          role="button"
          tabIndex={0}
          aria-label="Select Lower Body region"
          aria-pressed={selectedRegion === 'lower_body'}
          onClick={() => onSelectRegion('lower_body')}
          onKeyDown={(e) => handleKey(e, 'lower_body')}
          className="cursor-pointer focus:outline-none"
        >
          <path
            d="M68 238 L152 238 L157 272 C158 286 154 316 149 342 L144 418 C144 426 152 434 156 441 C158 446 153 450 145 450 L127 450 C121 450 119 444 120 436 L123 344 L115 280 L105 280 L97 344 L100 436 C101 444 99 450 93 450 L75 450 C67 450 62 446 64 441 C68 434 76 426 76 418 L71 342 C66 316 62 286 63 272 Z"
            fill={lowerColors.fill}
            stroke={lowerColors.stroke}
            strokeWidth={lowerColors.strokeWidth}
            strokeLinejoin="round"
            className="transition-colors duration-150 hover:fill-sky-100"
          />

          {view === 'front' ? (
            <>
              {/* Pelvis, patella, ankle & toe-line landmarks */}
              <path
                d="M78 256 Q110 272 142 256"
                fill="none"
                stroke={lowerColors.detailStroke}
                strokeWidth="1.2"
              />
              <ellipse
                cx="86"
                cy="340"
                rx="7"
                ry="5"
                fill="none"
                stroke={lowerColors.detailStroke}
                strokeWidth="1.2"
              />
              <ellipse
                cx="134"
                cy="340"
                rx="7"
                ry="5"
                fill="none"
                stroke={lowerColors.detailStroke}
                strokeWidth="1.2"
              />
              {/* Subtle toe dividers */}
              <path
                d="M70 449 L70 444 M76 449 L76 444 M82 449 L82 444 M138 449 L138 444 M144 449 L144 444 M150 449 L150 444"
                stroke={lowerColors.detailStroke}
                strokeWidth="1"
                strokeLinecap="round"
              />
            </>
          ) : (
            <>
              {/* Gluteal fold, knees & Achilles/heels */}
              <path
                d="M72 276 Q92 286 106 278 M148 276 Q128 286 114 278"
                fill="none"
                stroke={lowerColors.detailStroke}
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              <line
                x1="78"
                y1="340"
                x2="96"
                y2="340"
                stroke={lowerColors.detailStroke}
                strokeWidth="1.2"
              />
              <line
                x1="124"
                y1="340"
                x2="142"
                y2="340"
                stroke={lowerColors.detailStroke}
                strokeWidth="1.2"
              />
              <path
                d="M84 422 L84 440 M136 422 L136 440"
                stroke={lowerColors.detailStroke}
                strokeWidth="1.3"
                strokeLinecap="round"
              />
            </>
          )}
        </g>

        {/* Systemic Circulatory Vessel Lines (shown when Whole Body & Blood is active) */}
        {isWholeBody && (
          <g pointerEvents="none" opacity="0.72">
            <path
              d="M110 42 L110 245 M110 124 L68 134 L46 210 M110 124 L152 134 L174 210 M110 245 L86 300 L86 425 M110 245 L134 300 L134 425"
              fill="none"
              stroke="#E11D48"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeDasharray="3 3"
            />
            <circle cx="110" cy="144" r="4" fill="#E11D48" />
            <circle cx="96" cy="98" r="2.5" fill="#BE123C" />
            <circle cx="124" cy="98" r="2.5" fill="#BE123C" />
            <circle cx="72" cy="134" r="2.5" fill="#BE123C" />
            <circle cx="148" cy="134" r="2.5" fill="#BE123C" />
            <circle cx="96" cy="242" r="2.5" fill="#BE123C" />
            <circle cx="124" cy="242" r="2.5" fill="#BE123C" />
          </g>
        )}

        {/* Active Sub-Location Visual Hotspot Indicator */}
        {activePin && (!activePin.view || activePin.view === view) && (
          <g pointerEvents="none">
            <circle
              cx={activePin.x}
              cy={activePin.y}
              r="9"
              fill={isWholeBody ? '#E11D48' : '#0D9488'}
              fillOpacity="0.18"
              stroke={isWholeBody ? '#BE123C' : '#0F766E'}
              strokeWidth="1.5"
            />
            <circle
              cx={activePin.x}
              cy={activePin.y}
              r="3.5"
              fill={isWholeBody ? '#BE123C' : '#0F766E'}
            />
          </g>
        )}

        {/* Region Callout Labels */}
        <g pointerEvents="none" className="text-[11px] font-semibold">
          <text
            x="176"
            y="58"
            fill={selectedRegion === 'head' ? '#0284C7' : '#64748B'}
          >
            Head &amp; Face
          </text>
          <text
            x="196"
            y="168"
            fill={selectedRegion === 'torso' ? '#0284C7' : '#64748B'}
          >
            Torso &amp;
          </text>
          <text
            x="196"
            y="182"
            fill={selectedRegion === 'torso' ? '#0284C7' : '#64748B'}
          >
            Hands
          </text>
          <text
            x="172"
            y="344"
            fill={selectedRegion === 'lower_body' ? '#0284C7' : '#64748B'}
          >
            Lower Body
          </text>
          <text
            x="172"
            y="358"
            fill={selectedRegion === 'lower_body' ? '#0284C7' : '#64748B'}
          >
            &amp; Feet/Toes
          </text>
        </g>

        {/* 4. WHOLE BODY & BLOOD INTERACTIVE SELECTOR NODE */}
        <g
          role="button"
          tabIndex={0}
          aria-label="Select Whole Body and Blood systemic region"
          aria-pressed={isWholeBody}
          onClick={() => onSelectRegion('whole_body')}
          onKeyDown={(e) => handleKey(e, 'whole_body')}
          className="cursor-pointer focus:outline-none"
        >
          <rect
            x="164"
            y="398"
            width="94"
            height="48"
            rx="10"
            fill={isWholeBody ? '#FFE4E6' : '#F8FAFC'}
            stroke={isWholeBody ? '#E11D48' : '#94A3B8'}
            strokeWidth={isWholeBody ? 2 : 1.3}
          />
          {/* Blood drop icon */}
          <path
            d="M179 412 C179 412 174 419 174 422.5 C174 425.5 176.2 428 179 428 C181.8 428 184 425.5 184 422.5 C184 419 179 412 179 412 Z"
            fill={isWholeBody ? '#E11D48' : '#DC2626'}
          />
          <text
            x="190"
            y="418"
            className="text-[10.5px] font-bold"
            fill={isWholeBody ? '#9F1239' : '#334155'}
          >
            Whole Body
          </text>
          <text
            x="190"
            y="432"
            className="text-[10px] font-semibold"
            fill={isWholeBody ? '#BE123C' : '#64748B'}
          >
            &amp; Blood
          </text>
        </g>
      </svg>
    </div>
  );
};

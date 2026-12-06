import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, X, Zap } from 'lucide-react';
import { audioEngine } from '../game/audio';

type WireColor = 'red' | 'blue' | 'yellow';

interface WireDef {
  id: WireColor;
  label: string;
  stroke: string;
  highlight: string;
  darkHex: string;
  glow: string;
}

const WIRES: Record<WireColor, WireDef> = {
  red: {
    id: 'red',
    label: 'RED',
    stroke: '#EF4444',
    highlight: '#FCA5A5',
    darkHex: '#991B1B',
    glow: 'rgba(239, 68, 68, 0.45)',
  },
  blue: {
    id: 'blue',
    label: 'BLUE',
    stroke: '#3B82F6',
    highlight: '#93C5FD',
    darkHex: '#1E40AF',
    glow: 'rgba(59, 130, 246, 0.45)',
  },
  yellow: {
    id: 'yellow',
    label: 'YELLOW',
    stroke: '#FACC15',
    highlight: '#FEF08A',
    darkHex: '#A16207',
    glow: 'rgba(250, 204, 21, 0.5)',
  },
};

const LEFT_ORDER: WireColor[] = ['red', 'blue', 'yellow'];
const SHUFFLED_OPTIONS: WireColor[][] = [
  ['blue', 'yellow', 'red'],
  ['yellow', 'red', 'blue'],
  ['blue', 'red', 'yellow'],
  ['yellow', 'blue', 'red'],
];

const ROW_Y = [52, 114, 176];
const LEFT_X = 64;
const RIGHT_X = 296;

interface Props {
  onComplete: () => void;
  onClose: () => void;
}

export const FuseBoxModal: React.FC<Props> = ({ onComplete, onClose }) => {
  const rightOrder = useMemo<WireColor[]>(() => {
    return SHUFFLED_OPTIONS[Math.floor(Math.random() * SHUFFLED_OPTIONS.length)];
  }, []);

  const [connected, setConnected] = useState<Record<WireColor, boolean>>({
    red: false,
    blue: false,
    yellow: false,
  });
  const [selectedLeft, setSelectedLeft] = useState<WireColor | null>(null);
  const [draggingFrom, setDraggingFrom] = useState<{ side: 'left' | 'right'; color: WireColor } | null>(null);
  const [cursorSvg, setCursorSvg] = useState<{ x: number; y: number } | null>(null);
  const [errorHint, setErrorHint] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const allConnected = connected.red && connected.blue && connected.yellow;

  useEffect(() => {
    if (!allConnected) return;
    setSolved(true);
    audioEngine.playBell();
    const timer = window.setTimeout(() => {
      onCompleteRef.current();
    }, 450);
    return () => window.clearTimeout(timer);
  }, [allConnected]);

  const clientToSvg = (clientX: number, clientY: number): { x: number; y: number } => {
    const svg = svgRef.current;
    if (!svg) return { x: 180, y: 114 };
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return { x: 180, y: 114 };
    return {
      x: ((clientX - rect.left) / rect.width) * 360,
      y: ((clientY - rect.top) / rect.height) * 228,
    };
  };

  const tryConnect = (leftColor: WireColor, rightColor: WireColor) => {
    if (solved) return;
    if (connected[leftColor]) return;

    if (leftColor === rightColor) {
      setConnected((prev) => ({ ...prev, [leftColor]: true }));
      setSelectedLeft(null);
      setErrorHint(null);
      audioEngine.playPickup();
    } else {
      audioEngine.playGameOver();
      setErrorHint('Colors do not match! Connect each wire to the same color.');
      setSelectedLeft(null);
    }
  };

  const handleLeftPointerDown = (e: React.PointerEvent, color: WireColor) => {
    e.stopPropagation();
    if (connected[color] || solved) return;
    const pt = clientToSvg(e.clientX, e.clientY);
    setDraggingFrom({ side: 'left', color });
    setSelectedLeft(color);
    setCursorSvg(pt);
    setErrorHint(null);
  };

  const handleRightPointerDown = (e: React.PointerEvent, color: WireColor) => {
    e.stopPropagation();
    if (connected[color] || solved) return;
    if (selectedLeft) {
      tryConnect(selectedLeft, color);
      setDraggingFrom(null);
      setCursorSvg(null);
      return;
    }
    const pt = clientToSvg(e.clientX, e.clientY);
    setDraggingFrom({ side: 'right', color });
    setCursorSvg(pt);
    setErrorHint(null);
  };

  const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingFrom) return;
    setCursorSvg(clientToSvg(e.clientX, e.clientY));
  };

  const handleSvgPointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingFrom) return;
    const pt = clientToSvg(e.clientX, e.clientY);

    if (draggingFrom.side === 'left') {
      // Check if released near any right terminal
      for (let idx = 0; idx < rightOrder.length; idx++) {
        const rColor = rightOrder[idx];
        const ry = ROW_Y[idx];
        if (Math.hypot(pt.x - RIGHT_X, pt.y - ry) < 34) {
          tryConnect(draggingFrom.color, rColor);
          break;
        }
      }
    } else {
      // Check if released near any left terminal
      for (let idx = 0; idx < LEFT_ORDER.length; idx++) {
        const lColor = LEFT_ORDER[idx];
        const ly = ROW_Y[idx];
        if (Math.hypot(pt.x - LEFT_X, pt.y - ly) < 34) {
          tryConnect(lColor, draggingFrom.color);
          break;
        }
      }
    }

    setDraggingFrom(null);
    setCursorSvg(null);
  };

  const buildCurvePath = (x1: number, y1: number, x2: number, y2: number): string => {
    const midX = (x1 + x2) / 2;
    return `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`;
  };

  const activeStartCoords = (() => {
    if (!draggingFrom || !cursorSvg) return null;
    if (draggingFrom.side === 'left') {
      const idx = LEFT_ORDER.indexOf(draggingFrom.color);
      return { x: LEFT_X, y: ROW_Y[idx] };
    }
    const idx = rightOrder.indexOf(draggingFrom.color);
    return { x: RIGHT_X, y: ROW_Y[idx] };
  })();

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#090D1F]/80 p-4">
      <div className="pixel-panel p-4 sm:p-5 max-w-md w-full space-y-3 bg-[#1E0A0D]">
        <div className="h-2 w-full candy-trim" />

        <div className="flex items-center justify-between gap-2 border-b border-[#991B1B] pb-2">
          <div className="flex items-center gap-2">
            <Zap className={`w-5 h-5 ${solved ? 'text-[#4ADE80]' : 'text-[#FEF08A] animate-pulse'}`} />
            <div>
              <h2 className="font-display-pixel text-xs sm:text-sm text-[#FFF8F6]">
                FUSE BOX REPAIR
              </h2>
              <p className="text-[11px] text-[#FCA5A5]">
                Drag or click matching colors to reconnect all 3 wires
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Fuse Box"
            className="pixel-btn-white w-8 h-8 flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Steel Electrical Panel Board */}
        <div className="border-2 border-[#475569] bg-[#0F172A] p-2 shadow-inner">
          <svg
            ref={svgRef}
            viewBox="0 0 360 228"
            onPointerMove={handleSvgPointerMove}
            onPointerUp={handleSvgPointerUp}
            onPointerLeave={() => {
              setDraggingFrom(null);
              setCursorSvg(null);
            }}
            className="w-full h-auto select-none touch-none block bg-[#1E293B] border border-[#334155]"
          >
            {/* Subtle Circuit Panel Grid & Caution Striping */}
            <rect x="0" y="0" width="360" height="10" fill="#FACC15" />
            {[0, 24, 48, 72, 96, 120, 144, 168, 192, 216, 240, 264, 288, 312, 336].map((gx) => (
              <polygon key={gx} points={`${gx},0 ${gx + 12},0 ${gx + 6},10 ${gx - 6},10`} fill="#1E293B" />
            ))}
            <line x1="180" y1="16" x2="180" y2="218" stroke="#334155" strokeWidth="2" strokeDasharray="6 6" />

            {/* Left Side Terminals & Torn Wire Stubs */}
            {LEFT_ORDER.map((color, idx) => {
              const y = ROW_Y[idx];
              const w = WIRES[color];
              const isDone = connected[color];
              const isSelected = selectedLeft === color;

              return (
                <g
                  key={`L_${color}`}
                  onPointerDown={(e) => handleLeftPointerDown(e, color)}
                  className={isDone ? 'cursor-default' : 'cursor-pointer'}
                >
                  {/* Insulated Left Cable */}
                  <rect x="0" y={y - 6} width={LEFT_X - 10} height="12" fill={w.darkHex ?? '#111827'} />
                  <rect x="0" y={y - 5} width={LEFT_X - 8} height="10" fill={w.stroke} />
                  <rect x="0" y={y - 3} width={LEFT_X - 8} height="3" fill={w.highlight} opacity="0.65" />

                  {/* Snapped dangling wire end if not connected */}
                  {!isDone && (
                    <path
                      d={`M ${LEFT_X + 6} ${y} Q ${LEFT_X + 34} ${y + 10} ${LEFT_X + 48} ${y + 20}`}
                      fill="none"
                      stroke={w.stroke}
                      strokeWidth="6"
                      strokeLinecap="round"
                    />
                  )}
                  {!isDone && (
                    <circle cx={LEFT_X + 49} cy={y + 20} r="3" fill="#FDE68A" />
                  )}

                  {/* Terminal Socket Block */}
                  <rect
                    x={LEFT_X - 12}
                    y={y - 12}
                    width="24"
                    height="24"
                    fill="#334155"
                    stroke={isSelected ? '#FEF08A' : isDone ? '#4ADE80' : '#94A3B8'}
                    strokeWidth={isSelected ? '3' : '2'}
                  />
                  <circle cx={LEFT_X} cy={y} r="7" fill={w.stroke} stroke="#0F172A" strokeWidth="2" />
                  <text
                    x="22"
                    y={y + 4}
                    fill="#FFF8F6"
                    fontSize="9"
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    {w.label}
                  </text>
                </g>
              );
            })}

            {/* Right Side Shuffled Terminals & Torn Wire Stubs */}
            {rightOrder.map((color, idx) => {
              const y = ROW_Y[idx];
              const w = WIRES[color];
              const isDone = connected[color];

              return (
                <g
                  key={`R_${color}`}
                  onPointerDown={(e) => handleRightPointerDown(e, color)}
                  className={isDone ? 'cursor-default' : 'cursor-pointer'}
                >
                  {/* Insulated Right Cable */}
                  <rect x={RIGHT_X + 8} y={y - 5} width={360 - RIGHT_X} height="10" fill={w.stroke} />
                  <rect x={RIGHT_X + 8} y={y - 3} width={360 - RIGHT_X} height="3" fill={w.highlight} opacity="0.65" />

                  {/* Snapped dangling wire end if not connected */}
                  {!isDone && (
                    <path
                      d={`M ${RIGHT_X - 6} ${y} Q ${RIGHT_X - 32} ${y - 8} ${RIGHT_X - 46} ${y + 14}`}
                      fill="none"
                      stroke={w.stroke}
                      strokeWidth="6"
                      strokeLinecap="round"
                    />
                  )}
                  {!isDone && (
                    <circle cx={RIGHT_X - 47} cy={y + 14} r="3" fill="#FDE68A" />
                  )}

                  {/* Terminal Socket Block */}
                  <rect
                    x={RIGHT_X - 12}
                    y={y - 12}
                    width="24"
                    height="24"
                    fill="#334155"
                    stroke={isDone ? '#4ADE80' : '#94A3B8'}
                    strokeWidth="2"
                  />
                  <circle cx={RIGHT_X} cy={y} r="7" fill={w.stroke} stroke="#0F172A" strokeWidth="2" />
                  <circle
                    cx={RIGHT_X + 26}
                    cy={y}
                    r="4"
                    fill={isDone ? '#4ADE80' : '#EF4444'}
                    stroke="#0F172A"
                    strokeWidth="1.5"
                  />
                </g>
              );
            })}

            {/* Completed Connected Wires */}
            {LEFT_ORDER.map((color, lIdx) => {
              if (!connected[color]) return null;
              const rIdx = rightOrder.indexOf(color);
              const w = WIRES[color];
              const d = buildCurvePath(LEFT_X, ROW_Y[lIdx], RIGHT_X, ROW_Y[rIdx]);
              return (
                <g key={`CONN_${color}`}>
                  <path d={d} fill="none" stroke={w.glow} strokeWidth="14" strokeLinecap="round" />
                  <path d={d} fill="none" stroke="#0F172A" strokeWidth="10" strokeLinecap="round" />
                  <path d={d} fill="none" stroke={w.stroke} strokeWidth="7" strokeLinecap="round" />
                  <path d={d} fill="none" stroke={w.highlight} strokeWidth="2" strokeLinecap="round" />
                </g>
              );
            })}

            {/* Live Dragging Wire Preview */}
            {draggingFrom && activeStartCoords && cursorSvg && (
              <g pointerEvents="none">
                <path
                  d={buildCurvePath(
                    activeStartCoords.x,
                    activeStartCoords.y,
                    cursorSvg.x,
                    cursorSvg.y
                  )}
                  fill="none"
                  stroke={WIRES[draggingFrom.color].glow}
                  strokeWidth="12"
                  strokeLinecap="round"
                />
                <path
                  d={buildCurvePath(
                    activeStartCoords.x,
                    activeStartCoords.y,
                    cursorSvg.x,
                    cursorSvg.y
                  )}
                  fill="none"
                  stroke={WIRES[draggingFrom.color].stroke}
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                <circle
                  cx={cursorSvg.x}
                  cy={cursorSvg.y}
                  r="5"
                  fill={WIRES[draggingFrom.color].highlight}
                />
              </g>
            )}
          </svg>
        </div>

        {/* Status Footer */}
        <div className="flex items-center justify-between gap-2 text-xs">
          {solved ? (
            <div className="flex items-center gap-1.5 font-bold text-[#4ADE80]">
              <Check className="w-4 h-4" />
              <span>All wires connected! Power restored!</span>
            </div>
          ) : errorHint ? (
            <span className="text-[#FCA5A5] font-bold">{errorHint}</span>
          ) : (
            <span className="text-[#FEF08A]">
              Connected: {[connected.red, connected.blue, connected.yellow].filter(Boolean).length}/3 wires
            </span>
          )}

          <button
            type="button"
            onClick={onClose}
            className="pixel-btn-white px-3 py-1 text-[11px] font-bold cursor-pointer whitespace-nowrap"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

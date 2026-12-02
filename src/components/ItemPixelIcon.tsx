import React from 'react';
import { PlaceableType } from '../game/types';

interface Props {
  type: PlaceableType | 'crate' | 'log';
  className?: string;
}

export const ItemPixelIcon: React.FC<Props> = ({ type, className = 'w-9 h-9' }) => {
  switch (type) {
    case 'tree':
      return (
        <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges">
          <rect x="6" y="0" width="4" height="3" fill="#78350F" />
          <rect x="7" y="1" width="2" height="2" fill="#FACC15" />
          <rect x="5" y="3" width="6" height="2" fill="#072714" />
          <rect x="6" y="3" width="4" height="2" fill="#22C55E" />
          <rect x="3" y="5" width="10" height="3" fill="#072714" />
          <rect x="4" y="5" width="8" height="3" fill="#16A34A" />
          <rect x="1" y="8" width="14" height="4" fill="#072714" />
          <rect x="2" y="8" width="12" height="4" fill="#15803D" />
          <rect x="6" y="12" width="4" height="3" fill="#241006" />
          <rect x="7" y="12" width="2" height="3" fill="#78350F" />
          <rect x="6" y="6" width="1" height="1" fill="#EF4444" />
          <rect x="9" y="7" width="1" height="1" fill="#FEF08A" />
          <rect x="4" y="10" width="1" height="1" fill="#FFFFFF" />
          <rect x="10" y="10" width="1" height="1" fill="#EF4444" />
        </svg>
      );
    case 'sofa':
      return (
        <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges">
          <rect x="0" y="4" width="16" height="9" fill="#241006" />
          <rect x="1" y="5" width="14" height="7" fill="#5C2E12" />
          <rect x="2" y="6" width="12" height="4" fill="#DC2626" />
          <rect x="3" y="7" width="4" height="2" fill="#EF4444" />
          <rect x="9" y="7" width="4" height="2" fill="#EF4444" />
          <rect x="1" y="8" width="2" height="4" fill="#A86231" />
          <rect x="13" y="8" width="2" height="4" fill="#A86231" />
        </svg>
      );
    case 'armchair':
      return (
        <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges">
          <rect x="2" y="3" width="12" height="10" fill="#241006" />
          <rect x="3" y="4" width="10" height="8" fill="#5C2E12" />
          <rect x="4" y="5" width="8" height="5" fill="#A86231" />
          <rect x="5" y="7" width="6" height="3" fill="#DC2626" />
          <rect x="5" y="7" width="6" height="1" fill="#EF4444" />
          <rect x="3" y="8" width="2" height="4" fill="#7C3E18" />
          <rect x="11" y="8" width="2" height="4" fill="#7C3E18" />
        </svg>
      );
    case 'table':
      return (
        <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges">
          <rect x="1" y="4" width="14" height="7" fill="#241006" />
          <rect x="2" y="5" width="12" height="5" fill="#9C5624" />
          <rect x="3" y="6" width="10" height="3" fill="#FFF8F6" />
          <rect x="5" y="6" width="2" height="3" fill="#DC2626" />
          <rect x="9" y="6" width="2" height="3" fill="#DC2626" />
          <rect x="2" y="10" width="3" height="4" fill="#241006" />
          <rect x="3" y="10" width="2" height="4" fill="#5C2E12" />
          <rect x="11" y="10" width="3" height="4" fill="#241006" />
          <rect x="11" y="10" width="2" height="4" fill="#5C2E12" />
        </svg>
      );
    case 'chair':
      return (
        <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges">
          <rect x="4" y="2" width="8" height="7" fill="#241006" />
          <rect x="5" y="3" width="6" height="5" fill="#A86231" />
          <rect x="3" y="7" width="10" height="4" fill="#241006" />
          <rect x="4" y="8" width="8" height="3" fill="#DC2626" />
          <rect x="5" y="11" width="2" height="3" fill="#4A220B" />
          <rect x="9" y="11" width="2" height="3" fill="#4A220B" />
        </svg>
      );
    case 'rug_red':
      return (
        <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges">
          <rect x="0" y="3" width="16" height="10" fill="#450A0A" />
          <rect x="1" y="4" width="14" height="8" fill="#B91C1C" />
          <rect x="2" y="5" width="12" height="6" fill="#FFF8F6" />
          <rect x="3" y="6" width="10" height="4" fill="#DC2626" />
          <rect x="7" y="7" width="2" height="2" fill="#FFF8F6" />
        </svg>
      );
    case 'rug_green':
      return (
        <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges">
          <rect x="0" y="3" width="16" height="10" fill="#072714" />
          <rect x="1" y="4" width="14" height="8" fill="#15803D" />
          <rect x="2" y="5" width="12" height="6" fill="#FACC15" />
          <rect x="3" y="6" width="10" height="4" fill="#16A34A" />
          <rect x="7" y="7" width="2" height="2" fill="#FEF08A" />
        </svg>
      );
    case 'lamp':
      return (
        <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges">
          <rect x="3" y="1" width="10" height="7" fill="#241006" />
          <rect x="4" y="2" width="8" height="5" fill="#FEF08A" />
          <rect x="4" y="2" width="8" height="1" fill="#DC2626" />
          <rect x="7" y="8" width="2" height="5" fill="#78350F" />
          <rect x="4" y="12" width="8" height="3" fill="#241006" />
          <rect x="5" y="13" width="6" height="2" fill="#5C2E12" />
        </svg>
      );
    case 'snowman':
      return (
        <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges">
          <rect x="5" y="0" width="6" height="3" fill="#0F172A" />
          <rect x="4" y="3" width="8" height="1" fill="#1E293B" />
          <rect x="4" y="4" width="8" height="4" fill="#1E293B" />
          <rect x="5" y="4" width="6" height="4" fill="#FFFFFF" />
          <rect x="4" y="8" width="8" height="2" fill="#DC2626" />
          <rect x="3" y="9" width="10" height="6" fill="#1E293B" />
          <rect x="4" y="10" width="8" height="4" fill="#FFFFFF" />
          <rect x="8" y="5" width="2" height="1" fill="#F97316" />
        </svg>
      );
    case 'candy_cane':
      return (
        <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges">
          <rect x="5" y="1" width="7" height="4" fill="#241006" />
          <rect x="5" y="4" width="4" height="11" fill="#241006" />
          <rect x="6" y="2" width="5" height="2" fill="#FFFFFF" />
          <rect x="9" y="4" width="2" height="2" fill="#DC2626" />
          <rect x="6" y="4" width="2" height="10" fill="#FFFFFF" />
          <rect x="6" y="5" width="2" height="2" fill="#DC2626" />
          <rect x="6" y="9" width="2" height="2" fill="#DC2626" />
        </svg>
      );
    case 'gift_pile':
      return (
        <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges">
          <rect x="1" y="5" width="8" height="9" fill="#241006" />
          <rect x="2" y="6" width="6" height="7" fill="#DC2626" />
          <rect x="4" y="6" width="2" height="7" fill="#FFF8F6" />
          <rect x="7" y="3" width="8" height="11" fill="#241006" />
          <rect x="8" y="4" width="6" height="9" fill="#FFF8F6" />
          <rect x="10" y="4" width="2" height="9" fill="#DC2626" />
          <rect x="9" y="2" width="4" height="2" fill="#FACC15" />
        </svg>
      );
    case 'crate':
      return (
        <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges">
          <rect x="1" y="2" width="14" height="12" fill="#1E0F0A" />
          <rect x="2" y="3" width="12" height="10" fill="#991B1B" />
          <rect x="3" y="4" width="10" height="8" fill="#DC2626" />
          <rect x="7" y="4" width="2" height="8" fill="#FFF8F6" />
          <rect x="3" y="7" width="10" height="2" fill="#FFF8F6" />
        </svg>
      );
    case 'log':
      return (
        <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges">
          <rect x="1" y="4" width="14" height="8" fill="#1E0F0A" />
          <rect x="2" y="7" width="12" height="4" fill="#5C3521" />
          <rect x="3" y="5" width="10" height="3" fill="#6B3E26" />
          <rect x="3" y="8" width="3" height="2" fill="#FDE68A" />
          <rect x="4" y="5" width="2" height="2" fill="#FDE68A" />
          <rect x="8" y="5" width="1" height="6" fill="#DC2626" />
        </svg>
      );
  }
};

import React from 'react';
import { ShieldCheck, ShieldAlert, AlertOctagon } from 'lucide-react';

interface QberGaugeProps {
  qberPercentage: number;
  thresholdPercentage?: number;
  theoreticalPercentage?: number;
  isSecure: boolean;
  size?: number;
}

export const QberGauge: React.FC<QberGaugeProps> = ({
  qberPercentage,
  thresholdPercentage = 11.0,
  theoreticalPercentage = 0.0,
  isSecure,
  size = 220,
}) => {
  // Clamp display between 0 and 50%
  const clampedQber = Math.min(Math.max(qberPercentage, 0), 50);
  // Stroke Dash calculations for SVG circle arc (270 degrees total)
  const radius = (size / 2) - 20;
  const circumference = 2 * Math.PI * radius;
  // Arc factor: 270 deg / 360 deg = 0.75
  const arcLength = circumference * 0.75;
  // Percentage relative to 50% max scale
  const progressRatio = clampedQber / 50;
  const strokeDashoffset = arcLength - (progressRatio * arcLength);

  // Threshold angle relative to arc
  const thresholdRatio = thresholdPercentage / 50;
  const thresholdAngle = -225 + (thresholdRatio * 270);

  const gaugeColor = isSecure ? '#10b981' : '#ef4444';
  const glowShadow = isSecure ? 'rgba(16, 185, 129, 0.35)' : 'rgba(239, 68, 68, 0.45)';

  return (
    <div className="flex flex-col items-center justify-center p-4">
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          className="transform rotate-[135deg]"
          style={{ filter: `drop-shadow(0 0 10px ${glowShadow})` }}
        >
          {/* Background Track Arc */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke="#1e293b"
            strokeWidth="12"
            strokeDasharray={`${arcLength} ${circumference}`}
            strokeLinecap="round"
          />

          {/* Threshold Zone (Red zone after 11%) */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke="rgba(239, 68, 68, 0.15)"
            strokeWidth="12"
            strokeDasharray={`${arcLength * (1 - thresholdRatio)} ${circumference}`}
            strokeDashoffset={-arcLength * thresholdRatio}
            strokeLinecap="round"
          />

          {/* Active QBER Progress Arc */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke={gaugeColor}
            strokeWidth="12"
            strokeDasharray={`${arcLength} ${circumference}`}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-700 ease-out"
          />
        </svg>

        {/* Center Readout Content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <div className="text-[10px] font-mono tracking-wider uppercase text-slate-400">
            QUANTUM ERROR RATE
          </div>
          <div className={`text-3xl font-extrabold font-mono tracking-tight my-0.5 ${
            isSecure ? 'text-emerald-400' : 'text-red-400'
          }`}>
            {qberPercentage.toFixed(1)}%
          </div>
          <div className="flex items-center space-x-1 text-[11px] text-slate-400">
            <span>Limit:</span>
            <span className="font-mono text-purple-400 font-semibold">{thresholdPercentage}%</span>
          </div>
        </div>
      </div>

      {/* Decision Status Pill */}
      <div className={`mt-2 px-3 py-1.5 rounded-full border text-xs font-semibold flex items-center space-x-1.5 shadow-md ${
        isSecure
          ? 'bg-emerald-950/60 border-emerald-600/50 text-emerald-300'
          : 'bg-red-950/60 border-red-600/50 text-red-300 animate-pulse'
      }`}>
        {isSecure ? (
          <>
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>SECURE KEY ACCEPTED</span>
          </>
        ) : (
          <>
            <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
            <span>INTERCEPTION DETECTED - KEY REJECTED</span>
          </>
        )}
      </div>

      {/* Theoretical Comparison Note */}
      <div className="mt-2 text-[11px] text-slate-400 font-mono text-center">
        <span>Theoretical expectation: </span>
        <span className="text-cyan-400">{theoreticalPercentage.toFixed(1)}%</span>
      </div>
    </div>
  );
};

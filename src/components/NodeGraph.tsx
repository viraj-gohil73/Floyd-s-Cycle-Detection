import React from 'react';
import { AlgorithmState } from '@/lib/floyd-algorithm';

interface NodeGraphProps {
  state: AlgorithmState;
}

const NODE_RADIUS = 26;

function getNodePositions(count: number, width: number, height: number) {
  const positions: { x: number; y: number }[] = [];
  
  if (count <= 6) {
    // Linear layout with stagger
    const startX = 55;
    const gapX = (width - 110) / Math.max(count - 1, 1);
    const baseY = height / 2;
    for (let i = 0; i < count; i++) {
      const yOffset = i % 2 === 0 ? -22 : 22;
      positions.push({ x: startX + i * gapX, y: baseY + yOffset });
    }
  } else {
    // Circular layout for larger arrays
    const centerX = width / 2;
    const centerY = height / 2;
    const radiusX = (width - 120) / 2;
    const radiusY = (height - 100) / 2;
    for (let i = 0; i < count; i++) {
      const angle = (2 * Math.PI * i) / count - Math.PI / 2;
      positions.push({
        x: centerX + radiusX * Math.cos(angle),
        y: centerY + radiusY * Math.sin(angle),
      });
    }
  }
  return positions;
}

const NodeGraph: React.FC<NodeGraphProps> = ({ state }) => {
  const { nodes, slowIndex, fastIndex, meetingIndex, entryIndex, phase, visitedSlow, visitedFast } = state;
  
  const graphWidth = Math.max(500, nodes.length * 85);
  const graphHeight = nodes.length > 6 ? 360 : 300;
  const clampedWidth = Math.min(graphWidth, 800);
  
  const positions = getNodePositions(nodes.length, clampedWidth, graphHeight);

  const isVisited = (index: number) => (visitedSlow?.includes(index) ?? false) || (visitedFast?.includes(index) ?? false);

  const getNodeStroke = (index: number) => {
    if (phase === 'complete' && index === entryIndex) return 'hsl(var(--meeting))';
    if (index === meetingIndex && (phase === 'found-meeting' || phase === 'finding-entry'))
      return 'hsl(var(--meeting))';
    if (index === slowIndex && index === fastIndex) return 'hsl(var(--meeting))';
    if (index === slowIndex) return 'hsl(var(--tortoise))';
    if (index === fastIndex) return 'hsl(var(--hare))';
    if (isVisited(index)) return 'hsl(var(--primary) / 0.4)';
    return 'hsl(var(--node-border))';
  };

  const getNodeFill = (index: number) => {
    if (phase === 'complete' && index === entryIndex) return 'hsl(var(--meeting) / 0.2)';
    if (index === slowIndex && index === fastIndex) return 'hsl(var(--meeting) / 0.18)';
    if (index === slowIndex) return 'hsl(var(--tortoise) / 0.14)';
    if (index === fastIndex) return 'hsl(var(--hare) / 0.14)';
    if (isVisited(index)) return 'hsl(var(--primary) / 0.06)';
    return 'hsl(var(--node-bg))';
  };

  const getGlow = (index: number) => {
    if (phase === 'complete' && index === entryIndex) return 'url(#glow-meeting)';
    if (index === slowIndex && index === fastIndex) return 'url(#glow-meeting)';
    if (index === slowIndex) return 'url(#glow-tortoise)';
    if (index === fastIndex) return 'url(#glow-hare)';
    return '';
  };

  const getStrokeWidth = (index: number) => {
    if (index === slowIndex || index === fastIndex) return 3;
    if (phase === 'complete' && index === entryIndex) return 3;
    return 1.5;
  };

  return (
    <svg
      viewBox={`0 0 ${clampedWidth} ${graphHeight}`}
      className="w-full h-full"
      style={{ maxHeight: graphHeight }}
    >
      <defs>
        {/* Glow filters */}
        <filter id="glow-tortoise" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" result="blur" />
          <feFlood floodColor="hsl(var(--tortoise))" floodOpacity="0.5" />
          <feComposite in2="blur" operator="in" />
          <feMerge>
            <feMergeNode />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="glow-hare" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" result="blur" />
          <feFlood floodColor="hsl(var(--hare))" floodOpacity="0.5" />
          <feComposite in2="blur" operator="in" />
          <feMerge>
            <feMergeNode />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="glow-meeting" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="8" result="blur" />
          <feFlood floodColor="hsl(var(--meeting))" floodOpacity="0.6" />
          <feComposite in2="blur" operator="in" />
          <feMerge>
            <feMergeNode />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        {/* Arrow markers */}
        <marker id="arrow" markerWidth="10" markerHeight="7" refX="10" refY="3.5" orient="auto">
          <polygon points="0 0, 10 3.5, 0 7" fill="hsl(var(--muted-foreground) / 0.3)" />
        </marker>
        <marker id="arrow-active" markerWidth="10" markerHeight="7" refX="10" refY="3.5" orient="auto">
          <polygon points="0 0, 10 3.5, 0 7" fill="hsl(var(--primary) / 0.8)" />
        </marker>
        <marker id="arrow-visited" markerWidth="10" markerHeight="7" refX="10" refY="3.5" orient="auto">
          <polygon points="0 0, 10 3.5, 0 7" fill="hsl(var(--primary) / 0.35)" />
        </marker>

        {/* Animated dash for active edges */}
        <style>{`
          @keyframes dash-flow {
            to { stroke-dashoffset: -20; }
          }
          .edge-active {
            animation: dash-flow 0.8s linear infinite;
          }
          @keyframes node-pulse {
            0%, 100% { r: ${NODE_RADIUS}; }
            50% { r: ${NODE_RADIUS + 2}; }
          }
          .node-active {
            animation: node-pulse 1.2s ease-in-out infinite;
          }
        `}</style>
      </defs>

      {/* Background grid dots */}
      {Array.from({ length: Math.floor(clampedWidth / 40) }).map((_, xi) =>
        Array.from({ length: Math.floor(graphHeight / 40) }).map((_, yi) => (
          <circle
            key={`dot-${xi}-${yi}`}
            cx={20 + xi * 40}
            cy={20 + yi * 40}
            r={0.8}
            fill="hsl(var(--muted-foreground) / 0.1)"
          />
        ))
      )}

      {/* Edges */}
      {nodes.map((node, i) => {
        const from = positions[i];
        const to = positions[node.nextIndex];
        if (!from || !to) return null;

        const dx = to.x - from.x;
        const dy = to.y - from.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist === 0) return null;
        const nx = dx / dist;
        const ny = dy / dist;

        const startX = from.x + nx * (NODE_RADIUS + 2);
        const startY = from.y + ny * (NODE_RADIUS + 2);
        const endX = to.x - nx * (NODE_RADIUS + 10);
        const endY = to.y - ny * (NODE_RADIUS + 10);

        const isBackward = node.nextIndex <= i;
        const isActive = (i === slowIndex || i === fastIndex) && phase !== 'idle';
        const isEdgeVisited = isVisited(i) && isVisited(node.nextIndex);

        // Control point for curves
        const midX = (startX + endX) / 2;
        const perpX = -(endY - startY);
        const perpY = endX - startX;
        const perpLen = Math.sqrt(perpX * perpX + perpY * perpY);
        const curvature = isBackward ? 0.4 : 0.15;
        const cpx = midX + (perpX / perpLen) * dist * curvature;
        const cpy = (startY + endY) / 2 + (perpY / perpLen) * dist * curvature;

        const marker = isActive ? 'url(#arrow-active)' : isEdgeVisited ? 'url(#arrow-visited)' : 'url(#arrow)';

        return (
          <path
            key={`edge-${i}`}
            d={`M ${startX} ${startY} Q ${cpx} ${cpy} ${endX} ${endY}`}
            fill="none"
            stroke={
              isActive
                ? 'hsl(var(--primary) / 0.7)'
                : isEdgeVisited
                ? 'hsl(var(--primary) / 0.25)'
                : 'hsl(var(--muted-foreground) / 0.15)'
            }
            strokeWidth={isActive ? 2.5 : 1.5}
            markerEnd={marker}
            strokeDasharray={isActive ? '8 6' : undefined}
            className={isActive ? 'edge-active' : ''}
            style={{ transition: 'stroke 0.4s, stroke-width 0.3s' }}
          />
        );
      })}

      {/* Nodes */}
      {nodes.map((node, i) => {
        const pos = positions[i];
        const isPointer = i === slowIndex || i === fastIndex;
        const filterAttr = getGlow(i);

        return (
          <g key={`node-${i}`} filter={filterAttr || undefined}>
            {/* Outer ring for active nodes */}
            {isPointer && phase !== 'idle' && (
              <circle
                cx={pos.x}
                cy={pos.y}
                r={NODE_RADIUS + 6}
                fill="none"
                stroke={getNodeStroke(i)}
                strokeWidth={1}
                strokeOpacity={0.3}
                strokeDasharray="4 3"
                className="node-active"
              />
            )}
            <circle
              cx={pos.x}
              cy={pos.y}
              r={NODE_RADIUS}
              fill={getNodeFill(i)}
              stroke={getNodeStroke(i)}
              strokeWidth={getStrokeWidth(i)}
              style={{ transition: 'fill 0.4s, stroke 0.4s, stroke-width 0.3s' }}
            />
            <text
              x={pos.x}
              y={pos.y - 5}
              textAnchor="middle"
              fill="hsl(var(--foreground))"
              fontSize={nodes.length > 8 ? 11 : 14}
              fontWeight="700"
              fontFamily="'JetBrains Mono', monospace"
            >
              {node.value}
            </text>
            <text
              x={pos.x}
              y={pos.y + 11}
              textAnchor="middle"
              fill="hsl(var(--muted-foreground) / 0.6)"
              fontSize={nodes.length > 8 ? 8 : 9}
              fontFamily="'Inter', sans-serif"
            >
              [{i}]
            </text>
          </g>
        );
      })}

      {/* Pointer labels */}
      {phase !== 'idle' && (
        <>
          {slowIndex !== fastIndex ? (
            <>
              <g>
                <rect
                  x={(positions[slowIndex]?.x ?? 0) - 26}
                  y={(positions[slowIndex]?.y ?? 0) - NODE_RADIUS - 28}
                  width={52}
                  height={18}
                  rx={9}
                  fill="hsl(var(--tortoise) / 0.15)"
                  stroke="hsl(var(--tortoise) / 0.4)"
                  strokeWidth={1}
                />
                <text
                  x={positions[slowIndex]?.x}
                  y={(positions[slowIndex]?.y ?? 0) - NODE_RADIUS - 15}
                  textAnchor="middle"
                  fill="hsl(var(--tortoise))"
                  fontSize="10"
                  fontWeight="700"
                  fontFamily="'Inter', sans-serif"
                >
                  🐢 Slow
                </text>
              </g>
              <g>
                <rect
                  x={(positions[fastIndex]?.x ?? 0) - 24}
                  y={(positions[fastIndex]?.y ?? 0) + NODE_RADIUS + 10}
                  width={48}
                  height={18}
                  rx={9}
                  fill="hsl(var(--hare) / 0.15)"
                  stroke="hsl(var(--hare) / 0.4)"
                  strokeWidth={1}
                />
                <text
                  x={positions[fastIndex]?.x}
                  y={(positions[fastIndex]?.y ?? 0) + NODE_RADIUS + 23}
                  textAnchor="middle"
                  fill="hsl(var(--hare))"
                  fontSize="10"
                  fontWeight="700"
                  fontFamily="'Inter', sans-serif"
                >
                  🐇 Fast
                </text>
              </g>
            </>
          ) : (
            <g>
              <rect
                x={(positions[slowIndex]?.x ?? 0) - 34}
                y={(positions[slowIndex]?.y ?? 0) - NODE_RADIUS - 30}
                width={68}
                height={20}
                rx={10}
                fill="hsl(var(--meeting) / 0.2)"
                stroke="hsl(var(--meeting) / 0.5)"
                strokeWidth={1}
              />
              <text
                x={positions[slowIndex]?.x}
                y={(positions[slowIndex]?.y ?? 0) - NODE_RADIUS - 16}
                textAnchor="middle"
                fill="hsl(var(--meeting))"
                fontSize="10"
                fontWeight="800"
                fontFamily="'Inter', sans-serif"
              >
                🐢🐇 Meet!
              </text>
            </g>
          )}
        </>
      )}
    </svg>
  );
};

export default NodeGraph;

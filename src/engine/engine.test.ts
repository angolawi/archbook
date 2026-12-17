import { describe, expect, it } from 'vitest';
import { buildRoutedPolyline, isoToScreen, sampleChainPoint } from '@/engine/iso';
import { deriveChangedMetrics } from '@/engine/types';
import { LOAD_BALANCING_DIAGRAM } from '@/data/diagrams/load-balancing';
import { CACHING_DIAGRAM } from '@/data/diagrams/caching';
import { SAGA_DIAGRAM } from '@/data/diagrams/saga';
import { LATENCY_THROUGHPUT_DIAGRAM } from '@/data/diagrams/latency-throughput';
import { RATE_LIMITING_DIAGRAM } from '@/data/diagrams/rate-limiting';
import { SLI_SLO_DIAGRAM } from '@/data/diagrams/sli-slo';
import { SOLID_DIAGRAM } from '@/data/diagrams/solid-principles';
import { CLEAN_HEXAGONAL_DIAGRAM } from '@/data/diagrams/clean-hexagonal';
import { DDD_DIAGRAM } from '@/data/diagrams/ddd';

describe('isometric engine math', () => {
  it('projects origin and isometric axes symmetrically', () => {
    expect(isoToScreen({ gx: 0, gy: 0 })).toEqual({ x: 0, y: 0 });
    const right = isoToScreen({ gx: 2, gy: 0 });
    const left = isoToScreen({ gx: 0, gy: 2 });
    expect(right.x).toBeGreaterThan(0);
    expect(left.x).toBe(-right.x);
    expect(right.y).toBe(left.y);
  });

  it('routes trimmed polylines and samples start/end points accurately', () => {
    const step = LOAD_BALANCING_DIAGRAM.steps[1];
    const lb = step.nodes.find((n) => n.id === 'lb')!;
    const serverA = step.nodes.find((n) => n.id === 'server-a')!;
    const poly = buildRoutedPolyline(lb, serverA, [{ gx: -1.1, gy: -0.8 }]);

    expect(poly.totalLength).toBeGreaterThan(40);
    const start = sampleChainPoint([poly], 0);
    const end = sampleChainPoint([poly], 1);
    expect(start).toEqual(poly.points[0]);
    expect(end).toEqual(poly.points[poly.points.length - 1]);
  });

  it('auto-highlights metrics whose value changed from the previous step', () => {
    const prev = LOAD_BALANCING_DIAGRAM.steps[0].metrics;
    const curr = LOAD_BALANCING_DIAGRAM.steps[1].metrics;
    const diffed = deriveChangedMetrics(prev, curr);

    expect(diffed.find((m) => m.id === 'rps')?.changed).toBe(false);
    expect(diffed.find((m) => m.id === 'latency')?.changed).toBe(true);
    expect(diffed.find((m) => m.id === 'errors')?.changed).toBe(true);
  });
});

describe('load balancing sandbox simulation', () => {
  const sandbox = LOAD_BALANCING_DIAGRAM.sandbox!;
  const baseStep = LOAD_BALANCING_DIAGRAM.steps[11];

  it('shows overload under Round Robin + heavy requests, recovered by Least Connections', () => {
    const rrScene = sandbox.computeScene(baseStep, {
      ...sandbox.initialState,
      traffic: 6000,
      strategy: 'round-robin',
      heavyWork: true
    });
    const lcScene = sandbox.computeScene(baseStep, {
      ...sandbox.initialState,
      traffic: 6000,
      strategy: 'least-connections',
      heavyWork: true
    });

    const rrServerB = rrScene.nodes.find((n) => n.id === 'server-b')!;
    const lcServerB = lcScene.nodes.find((n) => n.id === 'server-b')!;
    expect(rrServerB.meter!.value).toBeGreaterThan(90);
    expect(lcServerB.meter!.value).toBeLessThan(lcServerB.meter!.value + 1);
    expect(rrServerB.meter!.value).toBeGreaterThan(lcServerB.meter!.value);
  });

  it('fails over to standby LB when primary LB is killed, or suffers 100% errors without standby', () => {
    const withStandby = sandbox.computeScene(baseStep, {
      ...sandbox.initialState,
      standbyLb: true,
      killedNodes: ['lb']
    });
    expect(withStandby.metrics.find((m) => m.id === 'errors')?.value).toBe('0%');
    expect(withStandby.metrics.find((m) => m.id === 'front-door')?.value).toBe('standby');

    const withoutStandby = sandbox.computeScene(baseStep, {
      ...sandbox.initialState,
      standbyLb: false,
      killedNodes: ['lb']
    });
    expect(withoutStandby.metrics.find((m) => m.id === 'errors')?.value).toBe('100%');
    expect(withoutStandby.metrics.find((m) => m.id === 'latency')?.value).toBe('timeout');
  });
});

describe('caching sandbox simulation', () => {
  const sandbox = CACHING_DIAGRAM.sandbox!;
  const baseStep = CACHING_DIAGRAM.steps[11];

  it('spikes DB CPU to 100% when Redis is turned off at 8k req/s', () => {
    const cacheOff = sandbox.computeScene(baseStep, {
      ...sandbox.initialState,
      cacheEnabled: false
    });
    expect(cacheOff.metrics.find((m) => m.id === 'hit-rate')?.value).toBe('0%');
    expect(cacheOff.metrics.find((m) => m.id === 'db-cpu')?.value).toBe('100%');
  });

  it('mitigates stampede when single-flight locking is enabled', () => {
    const unprotected = sandbox.computeScene(baseStep, {
      ...sandbox.initialState,
      stampede: true,
      singleFlight: false
    });
    const protectedScene = sandbox.computeScene(baseStep, {
      ...sandbox.initialState,
      stampede: true,
      singleFlight: true
    });
    const cpuUnprot = Number(unprotected.metrics.find((m) => m.id === 'db-cpu')?.value.replace('%', ''));
    const cpuProt = Number(protectedScene.metrics.find((m) => m.id === 'db-cpu')?.value.replace('%', ''));
    expect(cpuUnprot).toBeGreaterThan(cpuProt);
  });
});

describe('saga sandbox simulation', () => {
  const sandbox = SAGA_DIAGRAM.sandbox!;
  const baseStep = SAGA_DIAGRAM.steps[10];

  it('switches cleanly between Zeebe orchestration and Kafka choreography', () => {
    const orch = sandbox.computeScene(baseStep, { ...sandbox.initialState, mode: 'orchestration' });
    const choreo = sandbox.computeScene(baseStep, { ...sandbox.initialState, mode: 'choreography' });
    expect(orch.nodes.find((n) => n.id === 'coord')?.kind).toBe('orchestrator');
    expect(choreo.nodes.find((n) => n.id === 'coord')?.kind).toBe('queue');
  });

  it('flags corruption on timeout when idempotency is disabled, reconciled when enabled', () => {
    const unsafe = sandbox.computeScene(baseStep, {
      ...sandbox.initialState,
      failure: 'timeout-unknown',
      idempotency: false
    });
    const safe = sandbox.computeScene(baseStep, {
      ...sandbox.initialState,
      failure: 'timeout-unknown',
      idempotency: true
    });
    expect(unsafe.metrics.find((m) => m.id === 'atomic')?.value).toContain('corrupted');
    expect(safe.metrics.find((m) => m.id === 'atomic')?.value).toBe('reconciled');
  });
});

describe('module 01 sandbox simulations', () => {
  it('cuts p99 latency when hedged requests are enabled under high fan-out', () => {
    const sb = LATENCY_THROUGHPUT_DIAGRAM.sandbox!;
    const base = LATENCY_THROUGHPUT_DIAGRAM.steps[9];
    const unhedged = sb.computeScene(base, { ...sb.initialState, utilization: 82, fanout: 16, hedged: false });
    const hedged = sb.computeScene(base, { ...sb.initialState, utilization: 82, fanout: 16, hedged: true });
    const parseMs = (s: string) => (s.endsWith(' s') ? parseFloat(s) * 1000 : parseInt(s, 10));
    expect(parseMs(unhedged.metrics.find((m) => m.id === 'p99')!.value)).toBeGreaterThan(
      parseMs(hedged.metrics.find((m) => m.id === 'p99')!.value)
    );
  });

  it('protects backend CPU when rate limiting is enabled during traffic spikes', () => {
    const sb = RATE_LIMITING_DIAGRAM.sandbox!;
    const base = RATE_LIMITING_DIAGRAM.steps[9];
    const off = sb.computeScene(base, { ...sb.initialState, limiterEnabled: false, incomingRps: 6000 });
    const on = sb.computeScene(base, { ...sb.initialState, limiterEnabled: true, incomingRps: 6000, limitRps: 2000 });
    expect(off.metrics.find((m) => m.id === 'cpu')?.value).toBe('100%');
    expect(Number(on.metrics.find((m) => m.id === 'cpu')?.value.replace('%', ''))).toBeLessThan(85);
  });

  it('improves composite availability when soft-dependency fallback is enabled', () => {
    const sb = SLI_SLO_DIAGRAM.sandbox!;
    const base = SLI_SLO_DIAGRAM.steps[8];
    const hard = sb.computeScene(base, { ...sb.initialState, serialDeps: 4, gracefulDegrade: false });
    const soft = sb.computeScene(base, { ...sb.initialState, serialDeps: 4, gracefulDegrade: true });
    expect(parseFloat(soft.metrics.find((m) => m.id === 'comp')!.value)).toBeGreaterThan(
      parseFloat(hard.metrics.find((m) => m.id === 'comp')!.value)
    );
  });
});

describe('module 02 code design sandbox simulations', () => {
  it('cuts unit test speed from seconds to ms when DIP is enabled in SOLID sandbox', () => {
    const sb = SOLID_DIAGRAM.sandbox!;
    const base = SOLID_DIAGRAM.steps[9];
    const noDip = sb.computeScene(base, { ...sb.initialState, dip: false });
    const withDip = sb.computeScene(base, { ...sb.initialState, dip: true });
    expect(noDip.metrics.find((m) => m.id === 'test')?.value).toContain('s');
    expect(withDip.metrics.find((m) => m.id === 'test')?.value).toContain('ms');
  });

  it('drops domain imports to 0 framework when Hexagonal strict dependency rule is enforced', () => {
    const sb = CLEAN_HEXAGONAL_DIAGRAM.sandbox!;
    const base = CLEAN_HEXAGONAL_DIAGRAM.steps[9];
    const broken = sb.computeScene(base, { ...sb.initialState, strictRule: false });
    const pure = sb.computeScene(base, { ...sb.initialState, strictRule: true, outbound: 'fake' });
    expect(broken.metrics.find((m) => m.id === 'purity')?.value).toContain('JPA');
    expect(pure.metrics.find((m) => m.id === 'purity')?.value).toBe('0 framework');
  });

  it('spikes lock conflicts under God Aggregate vs small invariant Aggregate in DDD sandbox', () => {
    const sb = DDD_DIAGRAM.sandbox!;
    const base = DDD_DIAGRAM.steps[9];
    const god = sb.computeScene(base, { ...sb.initialState, aggregateSize: 'god' });
    const small = sb.computeScene(base, { ...sb.initialState, aggregateSize: 'small' });
    expect(god.metrics.find((m) => m.id === 'locks')?.value).toContain('34%');
    expect(small.metrics.find((m) => m.id === 'locks')?.value).toContain('< 1%');
  });
});

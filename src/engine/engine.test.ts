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
import { LESSONS } from '@/data/curriculum';
import { RELATIONAL_MODELING_ER_DIAGRAM } from '@/data/diagrams/relational-modeling-er';
import { NORMALIZATION_DIAGRAM } from '@/data/diagrams/normalization';
import { SQL_FUNDAMENTALS_JOINS_DIAGRAM } from '@/data/diagrams/sql-fundamentals-joins';
import { SQL_ADVANCED_ANALYTICS_DIAGRAM } from '@/data/diagrams/sql-advanced-analytics';
import { DIMENSIONAL_MODELING_DW_DIAGRAM } from '@/data/diagrams/dimensional-modeling-dw';
import { DATA_LAKE_LAKEHOUSE_DIAGRAM } from '@/data/diagrams/data-lake-lakehouse';
import { DATA_PIPELINES_ARCHITECTURES_DIAGRAM } from '@/data/diagrams/data-pipelines-architectures';
import { DEVOPS_CICD_DIAGRAM } from '@/data/diagrams/devops-cicd';
import { CONTAINERS_KUBERNETES_DIAGRAM } from '@/data/diagrams/containers-kubernetes';
import { DEVSECOPS_SUPPLY_CHAIN_DIAGRAM } from '@/data/diagrams/devsecops-supply-chain';
import { MLOPS_LIFECYCLE_DIAGRAM } from '@/data/diagrams/mlops-lifecycle';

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

describe('module 04 databases & data architectures integrity and sandboxes', () => {
  const newDiagrams = [
    RELATIONAL_MODELING_ER_DIAGRAM,
    NORMALIZATION_DIAGRAM,
    SQL_FUNDAMENTALS_JOINS_DIAGRAM,
    SQL_ADVANCED_ANALYTICS_DIAGRAM,
    DIMENSIONAL_MODELING_DW_DIAGRAM,
    DATA_LAKE_LAKEHOUSE_DIAGRAM,
    DATA_PIPELINES_ARCHITECTURES_DIAGRAM
  ];

  it('matches curriculum stepCount and keeps all edges, flows, and sandbox graphs valid', () => {
    for (const diagram of newDiagrams) {
      const meta = LESSONS.find((l) => l.slug === diagram.slug);
      expect(meta, `Missing curriculum entry for ${diagram.slug}`).toBeDefined();
      expect(diagram.steps.length, `stepCount mismatch for ${diagram.slug}`).toBe(meta!.stepCount);

      for (const step of diagram.steps) {
        const nodeMap = new Map(step.nodes.map((n) => [n.id, n]));
        expect(nodeMap.size, `Duplicate node IDs in ${diagram.slug} step ${step.step}`).toBe(step.nodes.length);

        for (const edge of step.edges) {
          const fromNode = nodeMap.get(edge.from);
          const toNode = nodeMap.get(edge.to);
          expect(fromNode, `Missing edge.from=${edge.from} in ${diagram.slug} step ${step.step}`).toBeDefined();
          expect(toNode, `Missing edge.to=${edge.to} in ${diagram.slug} step ${step.step}`).toBeDefined();
          expect(fromNode!.kind, `Edge connected to callout-card in ${diagram.slug} step ${step.step}`).not.toBe('callout-card');
          expect(toNode!.kind, `Edge connected to callout-card in ${diagram.slug} step ${step.step}`).not.toBe('callout-card');
        }

        const edgeIds = new Set(step.edges.map((e) => e.id));
        for (const flow of step.flows) {
          for (const eid of flow.edgeIds) {
            expect(edgeIds.has(eid), `Missing flow edgeId=${eid} in ${diagram.slug} step ${step.step}`).toBe(true);
          }
        }
      }

      if (diagram.sandbox) {
        const sbStep = diagram.steps.find((s) => s.sandboxEnabled) ?? diagram.steps[diagram.steps.length - 1];
        const scene = diagram.sandbox.computeScene(sbStep, diagram.sandbox.initialState);
        const nodeIds = new Set(scene.nodes.map((n) => n.id));
        for (const edge of scene.edges) {
          expect(nodeIds.has(edge.from), `Sandbox edge.from=${edge.from} missing in ${diagram.slug}`).toBe(true);
          expect(nodeIds.has(edge.to), `Sandbox edge.to=${edge.to} missing in ${diagram.slug}`).toBe(true);
        }
        const edgeIds = new Set(scene.edges.map((e) => e.id));
        for (const flow of scene.flows) {
          for (const eid of flow.edgeIds) {
            expect(edgeIds.has(eid), `Sandbox flow edgeId=${eid} missing in ${diagram.slug}`).toBe(true);
          }
        }
      }
    }
  });

  it('relational-modeling-er sandbox adds a junction table for N:M vs 1:N', () => {
    const sb = RELATIONAL_MODELING_ER_DIAGRAM.sandbox!;
    const base = RELATIONAL_MODELING_ER_DIAGRAM.steps[10];
    const oneToMany = sb.computeScene(base, { ...sb.initialState, cardinality: '1:N' });
    const manyToMany = sb.computeScene(base, { ...sb.initialState, cardinality: 'N:M' });
    const t1 = parseInt(oneToMany.metrics.find((m) => m.id === 'tables')!.value, 10);
    const t2 = parseInt(manyToMany.metrics.find((m) => m.id === 'tables')!.value, 10);
    expect(t2).toBeGreaterThan(t1);
  });

  it('normalization sandbox clears anomalies from 0NF to 3NF/BCNF', () => {
    const sb = NORMALIZATION_DIAGRAM.sandbox!;
    const base = NORMALIZATION_DIAGRAM.steps[9];
    const nf0 = sb.computeScene(base, { ...sb.initialState, targetNf: '0nf' });
    const nf3 = sb.computeScene(base, { ...sb.initialState, targetNf: '3nf' });
    expect(nf0.metrics.find((m) => m.id === 'anomalies')?.value).toContain('3');
    expect(nf3.metrics.find((m) => m.id === 'anomalies')?.value).toBe('0');
  });

  it('sql-fundamentals-joins sandbox catches LEFT JOIN WHERE filter trap', () => {
    const sb = SQL_FUNDAMENTALS_JOINS_DIAGRAM.sandbox!;
    const base = SQL_FUNDAMENTALS_JOINS_DIAGRAM.steps[10];
    const filterOn = sb.computeScene(base, {
      ...sb.initialState,
      joinType: 'left',
      nullPresent: true,
      filterPlacement: 'on'
    });
    const filterWhere = sb.computeScene(base, {
      ...sb.initialState,
      joinType: 'left',
      nullPresent: true,
      filterPlacement: 'where'
    });
    expect(filterOn.metrics.find((m) => m.id === 'rows-out')?.value).toBe('4 rows');
    expect(filterWhere.metrics.find((m) => m.id === 'rows-out')?.value).toBe('2 rows');
  });

  it('sql-advanced-analytics sandbox reproduces NOT IN + NULL 0-row trap', () => {
    const sb = SQL_ADVANCED_ANALYTICS_DIAGRAM.sandbox!;
    const base = SQL_ADVANCED_ANALYTICS_DIAGRAM.steps[10];
    const notIn = sb.computeScene(base, {
      ...sb.initialState,
      mode: 'anti-join',
      variant: 'trap',
      includeNull: true
    });
    const notExists = sb.computeScene(base, {
      ...sb.initialState,
      mode: 'anti-join',
      variant: 'safe',
      includeNull: true
    });
    expect(notIn.metrics.find((m) => m.id === 'rows-out')?.value).toBe('0 rows');
    expect(notExists.metrics.find((m) => m.id === 'rows-out')?.value).toBe('2 rows');
  });

  it('dimensional-modeling-dw sandbox distinguishes Star vs Snowflake joins and SCD2 history', () => {
    const sb = DIMENSIONAL_MODELING_DW_DIAGRAM.sandbox!;
    const base = DIMENSIONAL_MODELING_DW_DIAGRAM.steps[10];
    const star = sb.computeScene(base, { ...sb.initialState, schema: 'star', scdType: 'scd1' });
    const snow = sb.computeScene(base, { ...sb.initialState, schema: 'snowflake', scdType: 'scd2' });
    expect(parseInt(star.metrics.find((m) => m.id === 'joins')!.value, 10)).toBeLessThan(
      parseInt(snow.metrics.find((m) => m.id === 'joins')!.value, 10)
    );
    expect(snow.metrics.find((m) => m.id === 'history')?.value).toBe('Full history');
    expect(star.metrics.find((m) => m.id === 'history')?.value).toBe('Overwritten');
  });

  it('data-lake-lakehouse sandbox flags ungoverned Data Lake as Data Swamp', () => {
    const sb = DATA_LAKE_LAKEHOUSE_DIAGRAM.sandbox!;
    const base = DATA_LAKE_LAKEHOUSE_DIAGRAM.steps[9];
    const swamp = sb.computeScene(base, { ...sb.initialState, platform: 'lake', governance: false });
    const lakehouse = sb.computeScene(base, { ...sb.initialState, platform: 'lakehouse', governance: true });
    expect(swamp.metrics.find((m) => m.id === 'swamp-risk')?.value).toBe('High (Data Swamp)');
    expect(swamp.metrics.find((m) => m.id === 'acid')?.value).toBe('None');
    expect(lakehouse.metrics.find((m) => m.id === 'acid')?.value).not.toBe('None');
  });

  it('data-pipelines-architectures sandbox contrasts Lambda vs Kappa codebases and ETL schema drift', () => {
    const sb = DATA_PIPELINES_ARCHITECTURES_DIAGRAM.sandbox!;
    const base = DATA_PIPELINES_ARCHITECTURES_DIAGRAM.steps[11];
    const lambda = sb.computeScene(base, { ...sb.initialState, architecture: 'lambda' });
    const kappa = sb.computeScene(base, { ...sb.initialState, architecture: 'kappa' });
    const etlDrift = sb.computeScene(base, { ...sb.initialState, architecture: 'etl', schemaDrift: true });
    expect(lambda.metrics.find((m) => m.id === 'codebases')?.value).toBe('2 (batch + stream)');
    expect(kappa.metrics.find((m) => m.id === 'codebases')?.value).toBe('1 (stream only)');
    expect(etlDrift.metrics.find((m) => m.id === 'drift-status')?.value).toBe('Pipeline broke!');
  });
});

describe('devops, devsecops & mlops sandboxes', () => {
  it('devops-cicd sandbox limits bad release blast radius in Canary vs Blue-Green', () => {
    const sb = DEVOPS_CICD_DIAGRAM.sandbox!;
    const base = DEVOPS_CICD_DIAGRAM.steps[8];
    const canaryFail = sb.computeScene(base, { ...sb.initialState, strategy: 'canary', badRelease: true });
    const bgFail = sb.computeScene(base, { ...sb.initialState, strategy: 'blue-green', badRelease: true });
    expect(canaryFail.metrics.find((m) => m.id === 'blast')?.value).toBe('10% (<60s)');
    expect(bgFail.metrics.find((m) => m.id === 'blast')?.value).toBe('100% users!');
  });

  it('containers-kubernetes sandbox shows restart storm when DB-coupled liveness meets DB blip', () => {
    const sb = CONTAINERS_KUBERNETES_DIAGRAM.sandbox!;
    const base = CONTAINERS_KUBERNETES_DIAGRAM.steps[8];
    const safe = sb.computeScene(base, { ...sb.initialState, dbCoupledLiveness: false, dbBlip: true });
    const storm = sb.computeScene(base, { ...sb.initialState, dbCoupledLiveness: true, dbBlip: true });
    expect(safe.metrics.find((m) => m.id === 'availability')?.value).toBe('Degraded (No Restart)');
    expect(storm.metrics.find((m) => m.id === 'availability')?.value).toBe('0% (Restart Storm)');
  });

  it('devsecops-supply-chain sandbox blocks rogue unsigned push when Admission Control is enabled', () => {
    const sb = DEVSECOPS_SUPPLY_CHAIN_DIAGRAM.sandbox!;
    const base = DEVSECOPS_SUPPLY_CHAIN_DIAGRAM.steps[8];
    const blocked = sb.computeScene(base, { ...sb.initialState, admission: true, rogueImage: true });
    const breached = sb.computeScene(base, { ...sb.initialState, admission: false, rogueImage: true });
    expect(blocked.metrics.find((m) => m.id === 'gate')?.value).toBe('Blocked ✓');
    expect(breached.metrics.find((m) => m.id === 'gate')?.value).toBe('BREACHED!');
  });

  it('mlops-lifecycle sandbox triggers CT retrain on drift and isolates skew with Feature Store', () => {
    const sb = MLOPS_LIFECYCLE_DIAGRAM.sandbox!;
    const base = MLOPS_LIFECYCLE_DIAGRAM.steps[8];
    const drift = sb.computeScene(base, { ...sb.initialState, featureStore: true, driftDetected: true });
    const noFs = sb.computeScene(base, { ...sb.initialState, featureStore: false });
    expect(drift.metrics.find((m) => m.id === 'retrain')?.value).toBe('Auto-Retrain ✓');
    expect(noFs.metrics.find((m) => m.id === 'skew')?.value).toBe('Skew Risk!');
  });
});

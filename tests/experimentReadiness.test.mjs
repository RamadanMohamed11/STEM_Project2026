import assert from 'node:assert/strict'
import test from 'node:test'
import React from 'react'
import { MemoryRouter } from 'react-router'
import { egyptianExperiments } from '../src/features/curriculum/data/egyptianCurriculum.ts'
import {
  getExperimentReadiness,
  canStartExperiment,
} from '../src/features/simulations/lib/experimentReadiness.ts'
import {
  filterExperiments,
  initialCatalogFilters,
} from '../src/features/experiments/lib/catalogSelectors.ts'
import { demoCatalog } from '../src/features/experiments/data/mockExperiments.ts'
import { createServer } from './helpers/routeTestServer.mjs'
import { renderToResolvedMarkup } from './helpers/renderResolved.mjs'

test('all 23 experiments have audited readiness, independently of their raw demo flags', () => {
  const rows = egyptianExperiments.map(getExperimentReadiness)
  assert.equal(rows.length, 23)
  assert.deepEqual(
    rows.filter((r) => r.canStart).map((r) => r.experimentId),
    [
      'exp-salt-water-001',
      'exp-volume-002',
      'exp-ph-003',
      'exp-colloids-004',
      'exp-titration-005',
      'exp-heat-dissolution-006',
      'exp-heat-neutralization-007',
      'exp-flame-tests-008',
      'exp-oxides-009',
      'exp-halogen-displacement-010',
      'exp-conductivity-011',
      'exp-sodium-water-012',
      'exp-ammonia-prep-013',
      'exp-catalysis-014',
      'exp-anions-015',
      'exp-cations-016',
      'exp-volumetric-titration-017',
      'exp-equilibrium-018',
      'exp-daniell-cell-019',
      'exp-electrolysis-020',
      'exp-organic-detection-021',
      'exp-esterification-023',
    ],
  )
  assert.equal(rows.filter((r) => r.stage === 'definition-only').length, 0)
  assert.equal(rows.filter((r) => r.stage === 'identity-conflict').length, 0)
  assert.equal(rows.filter((r) => r.stage === 'planned').length, 1)
  assert.equal(rows.filter((r) => r.declaredStatus === 'demo').length, 22)
  assert.equal(canStartExperiment({ ...egyptianExperiments[0], status: 'planned' }), false)
  assert.equal(canStartExperiment({ ...egyptianExperiments[0], id: 'unknown' }), false)
})

test('available and planned filters partition actual playable adapters, including raw demo prototypes', () => {
  const catalog = { ...demoCatalog, experiments: egyptianExperiments }
  const available = filterExperiments(catalog, { ...initialCatalogFilters, status: 'demo' })
  const planned = filterExperiments(catalog, { ...initialCatalogFilters, status: 'planned' })
  assert.deepEqual(
    available.map((e) => e.id),
    [
      'exp-salt-water-001',
      'exp-volume-002',
      'exp-ph-003',
      'exp-colloids-004',
      'exp-titration-005',
      'exp-heat-dissolution-006',
      'exp-heat-neutralization-007',
      'exp-flame-tests-008',
      'exp-oxides-009',
      'exp-halogen-displacement-010',
      'exp-conductivity-011',
      'exp-sodium-water-012',
      'exp-ammonia-prep-013',
      'exp-catalysis-014',
      'exp-anions-015',
      'exp-cations-016',
      'exp-volumetric-titration-017',
      'exp-equilibrium-018',
      'exp-daniell-cell-019',
      'exp-electrolysis-020',
      'exp-organic-detection-021',
      'exp-esterification-023',
    ],
  )
  assert.equal(planned.length, 1)
  assert.equal(new Set([...available, ...planned].map((e) => e.id)).size, 23)
  assert.equal(
    filterExperiments(catalog, { ...initialCatalogFilters, status: 'demo', search: 'titration' })
      .length,
    2,
  )
  assert.equal(
    filterExperiments(catalog, { ...initialCatalogFilters, status: 'planned', search: 'titration' })
      .length,
    0,
  )
})

test('cards and details agree for every experiment and never offer unsupported lab links', async () => {
  const vite = await createServer({
    server: { middlewareMode: true, hmr: false },
    appType: 'custom',
  })
  try {
    const { ExperimentCard } = await vite.ssrLoadModule(
      '/src/features/experiments/components/ExperimentCard.tsx',
    )
    const { ExperimentOverview } = await vite.ssrLoadModule(
      '/src/features/experiments/components/ExperimentOverview.tsx',
    )
    for (const [index, experiment] of egyptianExperiments.entries()) {
      const wrap = (element) =>
        renderToResolvedMarkup(React.createElement(MemoryRouter, null, element))
      const card = await wrap(React.createElement(ExperimentCard, { experiment, index }))
      const details = await wrap(React.createElement(ExperimentOverview, { experiment }))
      if (canStartExperiment(experiment)) {
        assert.match(card, /Start Experiment/)
        assert.match(details, /Start 3D Experiment/)
      } else {
        assert.match(card, /Coming Soon/)
        assert.match(details, /Coming Soon/)
        assert.doesNotMatch(card, /Start Experiment/)
        assert.doesNotMatch(details, /Start 3D Experiment|Continue Experiment/)
      }
    }
  } finally {
    await vite.close()
  }
})

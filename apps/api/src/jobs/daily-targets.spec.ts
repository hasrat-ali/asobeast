import { PrismaService } from '../prisma/prisma.service';
import {
  DailyTargetsCollector,
  marketListingTargets,
} from './daily-targets.service';

const apps = [
  { id: 'primary', store: 'APP_STORE' as const, primaryAppId: null },
  { id: 'rival_a', store: 'APP_STORE' as const, primaryAppId: 'primary' },
  { id: 'rival_b', store: 'APP_STORE' as const, primaryAppId: 'primary' },
  { id: 'other', store: 'GOOGLE_PLAY' as const, primaryAppId: null },
];

describe('marketListingTargets', () => {
  it('targets the app and every competitor in each market the app tracks keywords in', () => {
    const targets = marketListingTargets(apps, [
      { appId: 'primary', country: 'de' },
      { appId: 'primary', country: 'pl' },
    ]);

    expect(targets).toHaveLength(6);
    expect(
      targets
        .filter((target) => target.country === 'de')
        .map((target) => target.id),
    ).toEqual(['primary', 'rival_a', 'rival_b']);
  });

  it('targets nothing when no market has a keyword', () => {
    expect(marketListingTargets(apps, [])).toEqual([]);
  });

  it('counts a market once however many rows name it', () => {
    const targets = marketListingTargets(apps, [
      { appId: 'primary', country: 'de' },
      { appId: 'primary', country: 'de' },
    ]);

    expect(targets).toHaveLength(3);
  });

  it('skips an app that is no longer tracked', () => {
    expect(
      marketListingTargets(apps, [{ appId: 'gone', country: 'de' }]),
    ).toEqual([]);
  });

  it('keeps the store of each target', () => {
    const [target] = marketListingTargets(apps, [
      { appId: 'other', country: 'de' },
    ]);

    expect(target).toEqual({
      id: 'other',
      store: 'GOOGLE_PLAY',
      country: 'de',
    });
  });
});

describe('DailyTargetsCollector.discoveryApps', () => {
  it('reads the primary apps the store still lists', async () => {
    const findMany = jest
      .fn()
      .mockResolvedValue([
        { id: 'primary', store: 'APP_STORE', country: 'us' },
      ]);
    const collector = new DailyTargetsCollector({
      app: { findMany },
    } as unknown as PrismaService);

    await expect(collector.discoveryApps()).resolves.toEqual([
      { id: 'primary', store: 'APP_STORE', country: 'us' },
    ]);
    expect(findMany).toHaveBeenCalledWith({
      where: { isCompetitor: false, isDraft: false, delistedAt: null },
      select: { id: true, store: true, country: true },
    });
  });
});

describe('DailyTargetsCollector.collect draft exclusion', () => {
  it('excludes draft apps from live refresh, reviews, and market listings while keeping competitors', async () => {
    const collector = new DailyTargetsCollector({
      app: {
        findMany: jest.fn().mockResolvedValue([
          {
            id: 'draft',
            isCompetitor: false,
            isDraft: true,
            store: 'GOOGLE_PLAY',
            country: 'us',
            primaryAppId: null,
          },
          {
            id: 'rival',
            isCompetitor: true,
            isDraft: false,
            store: 'GOOGLE_PLAY',
            country: 'us',
            primaryAppId: 'draft',
          },
          {
            id: 'live',
            isCompetitor: false,
            isDraft: false,
            store: 'APP_STORE',
            country: 'us',
            primaryAppId: null,
          },
        ]),
      },
      trackedKeyword: {
        findMany: jest.fn().mockResolvedValue([
          {
            keywordId: 'kw_1',
            keyword: { store: 'GOOGLE_PLAY' },
          },
        ]),
      },
      $queryRaw: jest
        .fn()
        .mockResolvedValue([{ appId: 'draft', country: 'de' }]),
    } as unknown as PrismaService);

    const targets = await collector.collect();

    expect(targets.apps.map((app) => app.id)).toEqual(['rival', 'live']);
    expect(targets.reviewApps.map((app) => app.id)).toEqual(['live']);
    expect(targets.marketListings.map((target) => target.id)).toEqual([
      'rival',
    ]);
    expect(targets.keywords).toEqual([
      { keywordId: 'kw_1', store: 'GOOGLE_PLAY' },
    ]);
  });
});

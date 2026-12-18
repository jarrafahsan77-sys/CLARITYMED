import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, RotateCw, Search, X } from 'lucide-react';
import {
  BODY_REGION_META,
  BODY_SUB_LOCATIONS,
} from '../data/medicalCatalog';
import { BodyRegion, BodySubLocation, BodyView } from '../types/health';
import { BodyDiagramSVG } from './BodyDiagramSVG';

interface BodySelectorScreenProps {
  selectedRegion: BodyRegion;
  selectedSubLocationId: string;
  bodyView: BodyView;
  onChangeRegion: (region: BodyRegion) => void;
  onChangeSubLocation: (id: string, label: string) => void;
  onChangeBodyView: (view: BodyView) => void;
  onContinue: () => void;
}

const REGION_ORDER: BodyRegion[] = ['head', 'torso', 'lower_body', 'whole_body'];

export const BodySelectorScreen: React.FC<BodySelectorScreenProps> = ({
  selectedRegion,
  selectedSubLocationId,
  bodyView,
  onChangeRegion,
  onChangeSubLocation,
  onChangeBodyView,
  onContinue,
}) => {
  const [partSearch, setPartSearch] = useState('');
  const [activeGroup, setActiveGroup] = useState<string>('All');

  const regionMeta = BODY_REGION_META[selectedRegion];

  const matchingSubLocations = useMemo(
    () => BODY_SUB_LOCATIONS.filter((loc) => loc.region === selectedRegion),
    [selectedRegion]
  );

  const regionGroups = useMemo(() => {
    const seen: string[] = [];
    for (const loc of matchingSubLocations) {
      if (loc.group && !seen.includes(loc.group)) {
        seen.push(loc.group);
      }
    }
    return seen;
  }, [matchingSubLocations]);

  const effectiveGroup =
    activeGroup !== 'All' && regionGroups.includes(activeGroup)
      ? activeGroup
      : 'All';

  const trimmedQuery = partSearch.trim().toLowerCase();

  // When searching, search across ALL 32 body parts so users immediately find belly, hand, finger, toe, ear, nose, heart, etc.
  const searchResults = useMemo(() => {
    if (!trimmedQuery) return [];
    return BODY_SUB_LOCATIONS.filter((loc) => {
      return (
        loc.label.toLowerCase().includes(trimmedQuery) ||
        loc.description.toLowerCase().includes(trimmedQuery) ||
        loc.clinicalArea.toLowerCase().includes(trimmedQuery) ||
        (loc.group || '').toLowerCase().includes(trimmedQuery) ||
        (loc.keywords || []).some((kw) => kw.toLowerCase().includes(trimmedQuery))
      );
    });
  }, [trimmedQuery]);

  // Group locations inside the selected region (optionally filtered by group tab)
  const groupedLocations = useMemo(() => {
    const filtered =
      effectiveGroup === 'All'
        ? matchingSubLocations
        : matchingSubLocations.filter((loc) => loc.group === effectiveGroup);

    const groups = new Map<string, BodySubLocation[]>();
    for (const loc of filtered) {
      const groupName = loc.group || 'Other';
      const list = groups.get(groupName) || [];
      list.push(loc);
      groups.set(groupName, list);
    }
    return Array.from(groups.entries());
  }, [matchingSubLocations, effectiveGroup]);

  const activeSubLocation = BODY_SUB_LOCATIONS.find(
    (loc) => loc.id === selectedSubLocationId
  );

  const handleSelectRegion = (region: BodyRegion) => {
    setActiveGroup('All');
    onChangeRegion(region);
  };

  const handleSelectPart = (loc: BodySubLocation) => {
    onChangeSubLocation(loc.id, loc.label);
    if (!loc.views.includes(bodyView) && loc.views.length === 1) {
      onChangeBodyView(loc.views[0]);
    }
  };

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-24 md:pb-12">
      <div className="mb-6 sm:mb-8">
        <p className="text-xs font-medium text-teal-700 dark:text-teal-400 mb-1">
          Step 1 of 2 · Location Selection
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
          Where are you experiencing a problem?
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-1.5">
          Tap a region on the body diagram (including Whole Body &amp; Blood for internal or blood concerns), or search any specific part (blood, lymph nodes, abdomen, heart, hand, ear, foot).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left: Interactive Human Body Diagram */}
        <section
          aria-label="Interactive human body selector"
          className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6"
        >
          {/* Front / Back View Segmented Control */}
          <div className="flex items-center justify-between gap-3 mb-4">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Anatomical View
            </span>
            <div
              role="group"
              aria-label="Body view orientation"
              className="inline-flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-lg"
            >
              <button
                type="button"
                onClick={() => onChangeBodyView('front')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors min-h-[36px] whitespace-nowrap ${
                  bodyView === 'front'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Front View
              </button>
              <button
                type="button"
                onClick={() => onChangeBodyView('back')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors min-h-[36px] whitespace-nowrap ${
                  bodyView === 'back'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Back View
              </button>
            </div>
          </div>

          <BodyDiagramSVG
            view={bodyView}
            selectedRegion={selectedRegion}
            selectedSubLocationId={selectedSubLocationId}
            onSelectRegion={handleSelectRegion}
          />

          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Showing{' '}
              {bodyView === 'front' ? 'anterior (front)' : 'posterior (back)'}{' '}
              landmarks
            </span>
            <button
              type="button"
              onClick={() =>
                onChangeBodyView(bodyView === 'front' ? 'back' : 'front')
              }
              className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-700 dark:text-sky-400 hover:text-sky-800 dark:hover:text-sky-300 min-h-[36px] px-2 rounded-md"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>Flip Body</span>
            </button>
          </div>
        </section>

        {/* Right: Quick Find + Primary Regions + Grouped Specific Locations */}
        <section className="lg:col-span-7 space-y-5">
          {/* Quick-Find Any Body Part Search */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5">
            <label
              htmlFor="body-part-search"
              className="block font-display text-sm font-semibold text-slate-900 dark:text-white mb-2"
            >
              Quick Find Any Body Part
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="body-part-search"
                type="search"
                value={partSearch}
                onChange={(e) => setPartSearch(e.target.value)}
                placeholder="Type a body part or system: blood, lymph, whole body, abdomen, belly, heart, hand, toe..."
                className="w-full min-h-[44px] pl-10 pr-9 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100 dark:focus:ring-sky-900/40"
              />
              {partSearch && (
                <button
                  type="button"
                  aria-label="Clear body part search"
                  onClick={() => setPartSearch('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* 4 Primary Selectable Regions */}
          {!trimmedQuery && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-3">
                1. Primary Body Region
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {REGION_ORDER.map((regionKey) => {
                  const meta = BODY_REGION_META[regionKey];
                  const isActive = selectedRegion === regionKey;
                  return (
                    <button
                      key={regionKey}
                      type="button"
                      onClick={() => handleSelectRegion(regionKey)}
                      aria-pressed={isActive}
                      className={`min-h-[52px] px-4 py-3 rounded-xl border text-left transition-colors focus-visible:outline-2 focus-visible:outline-sky-600 ${
                        isActive
                          ? 'bg-sky-50 dark:bg-sky-950/60 border-sky-600 dark:border-sky-500 text-slate-900 dark:text-white'
                          : 'bg-white dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display font-semibold text-sm">
                          {meta.label}
                        </span>
                        {isActive && (
                          <Check className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 leading-relaxed">
                {regionMeta.summary}
              </p>
            </div>
          )}

          {/* Specific Sub-Location Picker */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6">
            {trimmedQuery ? (
              <>
                <div className="flex items-baseline justify-between gap-2 mb-3">
                  <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                    Matching Body Parts ({searchResults.length})
                  </h2>
                  <button
                    type="button"
                    onClick={() => setPartSearch('')}
                    className="text-xs font-medium text-sky-700 dark:text-sky-400 hover:underline"
                  >
                    Show all regions
                  </button>
                </div>

                {searchResults.length === 0 ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
                    No matching part found for &ldquo;{partSearch}&rdquo;. Clear
                    search to browse all {BODY_SUB_LOCATIONS.length} body
                    parts.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {searchResults.map((loc) => {
                      const isSelected = loc.id === selectedSubLocationId;
                      return (
                        <button
                          key={loc.id}
                          type="button"
                          onClick={() => handleSelectPart(loc)}
                          aria-pressed={isSelected}
                          className={`min-h-[64px] p-3.5 rounded-xl border text-left transition-colors focus-visible:outline-2 focus-visible:outline-sky-600 ${
                            isSelected
                              ? 'bg-teal-50/70 dark:bg-teal-950/50 border-teal-600 dark:border-teal-500 text-slate-900 dark:text-white'
                              : 'bg-white dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="text-[11px] font-medium text-sky-700 dark:text-sky-400 block">
                                {BODY_REGION_META[loc.region].label} · {loc.group}
                              </span>
                              <span className="font-medium text-sm leading-snug block">
                                {loc.label}
                              </span>
                            </div>
                            {isSelected && (
                              <Check className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5" />
                            )}
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                            {loc.description}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="flex items-baseline justify-between gap-2 mb-3">
                  <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                    2. Specific Part in {regionMeta.label}
                  </h2>
                  <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {matchingSubLocations.length} parts
                  </span>
                </div>

                {/* Group filter bar for easy browsing */}
                {regionGroups.length > 1 && (
                  <div
                    role="group"
                    aria-label="Filter body part category"
                    className="flex flex-wrap gap-1.5 mb-4 pb-3 border-b border-slate-100 dark:border-slate-800"
                  >
                    {['All', ...regionGroups].map((groupName) => {
                      const active = effectiveGroup === groupName;
                      return (
                        <button
                          key={groupName}
                          type="button"
                          onClick={() => setActiveGroup(groupName)}
                          aria-pressed={active}
                          className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                            active
                              ? 'bg-sky-600 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                          }`}
                        >
                          {groupName}
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="space-y-4">
                  {groupedLocations.map(([groupName, locations]) => (
                    <div key={groupName}>
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                        {groupName}
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {locations.map((loc) => {
                          const isSelected = loc.id === selectedSubLocationId;
                          const inCurrentView = loc.views.includes(bodyView);
                          return (
                            <button
                              key={loc.id}
                              type="button"
                              onClick={() => handleSelectPart(loc)}
                              aria-pressed={isSelected}
                              className={`min-h-[64px] p-3.5 rounded-xl border text-left transition-colors focus-visible:outline-2 focus-visible:outline-sky-600 ${
                                isSelected
                                  ? 'bg-teal-50/70 dark:bg-teal-950/50 border-teal-600 dark:border-teal-500 text-slate-900 dark:text-white'
                                  : 'bg-white dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <span className="font-medium text-sm leading-snug">
                                  {loc.label}
                                </span>
                                {isSelected && (
                                  <Check className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5" />
                                )}
                              </div>
                              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                                {loc.description}
                              </p>
                              {!inCurrentView && (
                                <span className="block text-[11px] text-sky-700 dark:text-sky-400 mt-1">
                                  Shown on {loc.views.join(' / ')} view
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Continue Action */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-1">
            <div className="text-xs text-slate-600 dark:text-slate-400">
              Selected:{' '}
              <strong className="text-slate-900 dark:text-white">
                {activeSubLocation
                  ? `${BODY_REGION_META[activeSubLocation.region].label} — ${activeSubLocation.label}`
                  : 'Choose a specific location'}
              </strong>
            </div>
            <button
              type="button"
              onClick={onContinue}
              disabled={!activeSubLocation}
              className="w-full sm:w-auto min-h-[48px] px-6 py-3 bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 dark:disabled:bg-slate-700 text-white rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors focus-visible:outline-2 focus-visible:outline-sky-600 whitespace-nowrap"
            >
              <span>Continue to Patient &amp; Symptom Details</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      </div>
    </main>
  );
};

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CompartmentPanel } from './components/CompartmentPanel';
import { LocalCorrosionPanel, localLens } from './components/LocalCorrosionPanel';
import { FlowNav, type FlowStep } from './components/FlowNav';
import { crackLens, crackSpots } from './lessons/cracks';
import { HomePanel, type Door } from './components/HomePanel';
import { ContentsMenu, type MenuGroup } from './components/ContentsMenu';
import { CHAPTERS } from './lessons/chapters';
import { HOME, parseHash, pathOf, toHash, type Route } from './route';
import { tourLens, tourSteps } from './lessons/tour';
import { CorrosionPanel } from './components/CorrosionPanel';
import { StructurePanel } from './components/StructurePanel';
import { SearchBox } from './components/SearchBox';
import { SectionLibrary } from './components/library/SectionLibrary';
import { APP_TITLE, SHOW_RULES } from './features';
import { InfoCard, InfoContext, type InfoTarget } from './components/InfoCard';
import type { SearchHit } from './data/search';
import { ShipViewer, type ViewMode, Strip } from './components/ShipViewer';
import { SidePanel } from './components/SidePanel';
import { SurveysPanel, type SurveyMode } from './components/SurveysPanel';
import { SURVEY_PAGES, SURVEY_STEPS } from './data/howItWorks';
import { extentLens, surveyLens } from './lenses/surveyLens';
import { LessonPanel } from './components/LessonPanel';
import { GlossaryCard, GlossaryContext } from './components/Glossary';
import { TERM_BY_ID } from './data/glossary';
import { beamLens, loadLens, LOAD_PATHS, type LessonId } from './lessons/lessons';
import { TmPanel } from './components/TmPanel';
import { PartSurveyBox } from './components/PartSurveyBox';
import { compartmentsFor } from './data/compartments';
import { layoutFor } from './model/layouts';
import { modelFor, SHIPS } from './data/ships';
import type { Construction, ShipTypeId } from './data/types';
import { FAMILY_BY_ID, type FamilyId } from './data/sections';
import { corrosionLens, type CorrosionMode } from './lenses/corrosionLens';
import { tmLens, type TmSelection } from './lenses/tmLens';
import { structureLens, tagOfPart, type RefView } from './lenses/structureLens';
import { cellFor, STRUCTURE_BY_TAG } from './data/structures';

type Topic = 'surveys' | 'tm' | 'corrosion' | 'structures';
type Tab = 'learn' | 'rules';
type LearnView = ViewMode | 'library' | 'home';
const TOPICS: Topic[] = ['surveys', 'tm', 'corrosion', 'structures'];
const CORR_MODES: CorrosionMode[] = ['limits', 'global', 'suspect', 'local'];

/** What a web address opens (anything unknown falls back to the home page). */
function viewOf(r: Route) {
  const ship = SHIPS.find((s) => s.id === r.ship) ?? SHIPS[0];
  const partOk = r.part && ship.parts.some((p) => p.id === r.part) ? r.part : null;
  const spaceOk = r.space && compartmentsFor(ship.id).some((c) => c.id === r.space) ? r.space : null;
  const v = {
    tab: 'learn' as Tab,
    learnView: 'home' as LearnView,
    explore: false,
    lesson: null as LessonId | null,
    topic: 'surveys' as Topic,
    surveyMode: SURVEY_PAGES[0]?.id as SurveyMode,
    corrMode: 'limits' as CorrosionMode,
    shipId: ship.id,
    selectedId: null as string | null,
    compId: null as string | null,
    step: r.step,
    libId: null as FamilyId | null,
  };
  if (r.side === 'rules') {
    if (!SHOW_RULES || !TOPICS.includes(r.page as Topic)) return v;
    v.tab = 'rules';
    v.topic = r.page as Topic;
    if (v.topic === 'surveys' && SURVEY_PAGES.some((p) => p.id === r.sub)) v.surveyMode = r.sub as SurveyMode;
    if (v.topic === 'corrosion' && CORR_MODES.includes(r.sub as CorrosionMode)) v.corrMode = r.sub as CorrosionMode;
    v.selectedId = partOk;
    return v;
  }
  if (r.page === 'explore') {
    v.learnView = r.sub === 'block' ? 'block' : 'whole';
    v.explore = true;
    v.selectedId = v.learnView === 'block' ? partOk : null;
    v.compId = v.learnView === 'whole' ? spaceOk : null;
  } else if (r.page === 'lesson' && CHAPTERS.some((c) => c.id === r.sub)) {
    if (r.sub === 'whole') {
      v.learnView = 'whole';
      v.compId = spaceOk;
    } else {
      v.learnView = 'block';
      v.lesson = r.sub as LessonId;
    }
  } else if (r.page === 'sections') {
    v.learnView = 'library';
    v.libId = r.sub && r.sub in FAMILY_BY_ID ? (r.sub as FamilyId) : null;
  }
  return v;
}

export default function App() {
  const [init] = useState(() => viewOf(parseHash(window.location.hash)));
  const [tabState, setTab] = useState<Tab>(init.tab);
  // With the rules side switched off, only Learn exists.
  const tab: Tab = SHOW_RULES ? tabState : 'learn';
  useEffect(() => {
    document.title = APP_TITLE;
  }, []);
  const [learnView, setLearnView] = useState<LearnView>(init.learnView);
  // Whole ship as a free look round (Explore), rather than lesson 1.
  const [explore, setExplore] = useState(init.explore);
  const [menu, setMenu] = useState(false);
  const closeMenu = useCallback(() => setMenu(false), []);
  const [compId, setCompId] = useState<string | null>(init.compId);
  const [topic, setTopic] = useState<Topic>(init.topic);
  const [surveyStep, setSurveyStep] = useState(init.topic === 'surveys' ? init.step : 0);
  const [surveyMode, setSurveyMode] = useState<SurveyMode>(init.surveyMode);
  const [surveyNo, setSurveyNo] = useState(1);
  const [tmSel, setTmSel] = useState<TmSelection>('all');
  const [shipId, setShipId] = useState<ShipTypeId>(init.shipId);
  const [construction, setConstruction] = useState<Construction>('nonCSR');
  const [selectedId, setSelectedId] = useState<string | null>(init.selectedId);
  const [corrMode, setCorrMode] = useState<CorrosionMode>(init.corrMode);
  const [column, setColumn] = useState(SHIPS.find((s) => s.id === init.shipId)!.corrosion.defaultColumn);
  const [refView, setRefView] = useState<RefView>('both');
  const [structTag, setStructTag] = useState<string | null>(null);
  // Learn lessons drawn on the mid-ship block, and the glossary card (null = all terms, undefined = closed).
  const [lesson, setLesson] = useState<LessonId | null>(init.lesson);
  const [loadStepState, setLoadStep] = useState(init.lesson ? init.step : 0);
  const [term, setTerm] = useState<string | null | undefined>(undefined);
  const closeTerm = useCallback(() => setTerm(undefined), []);
  // Part panel → Sections page for that stiffener shape.
  const [libOpen, setLibOpen] = useState<{ id: FamilyId | null; key: number } | null>(init.libId ? { id: init.libId, key: 0 } : null);
  // The shape page open in Sections right now (for the web address).
  const [libPage, setLibPage] = useState<FamilyId | null>(init.libId);
  const libHome = () => setLibOpen((o) => ({ id: null, key: (o?.key ?? 0) + 1 }));
  const [toast, setToast] = useState<{ text: string; key: number } | null>(null);
  const [info, setInfo] = useState<InfoTarget | null>(null);
  const [infoOnTap, setInfoOnTap] = useState(false);
  const closeInfo = useCallback(() => setInfo(null), []);

  const panelRef = useRef<HTMLElement>(null);
  // Start each new view or selection at the top of the side panel.
  // In the structure table, keep the picked row in view instead (the ship may switch under it).
  useEffect(() => {
    if (tab === 'rules' && topic === 'structures') return;
    panelRef.current?.scrollTo({ top: 0 });
  }, [tab, topic, corrMode, tmSel, shipId, selectedId, learnView, compId, lesson]);
  useEffect(() => {
    if (!structTag) return;
    // Scroll up/down only (never sideways), and only when the panel is its own scroll box.
    const panel = panelRef.current;
    const row = panel?.querySelector(`[data-tag="${structTag}"]`);
    if (!panel || !row || panel.scrollHeight <= panel.clientHeight + 1) return;
    const r = row.getBoundingClientRect();
    const p = panel.getBoundingClientRect();
    if (r.top < p.top || r.bottom > p.bottom) panel.scrollBy({ top: r.top - p.top - p.height / 3 });
  }, [structTag, shipId]);
  // "Switched to …" note disappears after a few seconds.
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(t);
  }, [toast]);

  const ship = SHIPS.find((s) => s.id === shipId)!;
  const model = useMemo(() => modelFor(ship), [ship]);
  const layout = useMemo(() => layoutFor(shipId), [shipId]);
  const comps = useMemo(() => compartmentsFor(shipId), [shipId]);
  const comp = comps.find((c) => c.id === compId) ?? null;
  const library = tab === 'learn' && learnView === 'library';
  const inLesson = tab === 'learn' && lesson !== null;
  const mode: ViewMode = inLesson ? 'block' : tab === 'learn' && (learnView === 'whole' || learnView === 'home') ? 'whole' : 'block';
  const onHome = tab === 'learn' && learnView === 'home' && !inLesson;
  // Which lesson is on screen (-1: none). The whole ship is lesson 1 unless you are just exploring.
  const chapterAt =
    tab !== 'learn' || library || onHome
      ? -1
      : lesson
        ? CHAPTERS.findIndex((c) => c.id === lesson)
        : learnView === 'whole' && !explore
          ? 0
          : -1;
  // Explore: the model on its own, whole ship or mid-ship block, no lesson.
  const exploring = tab === 'learn' && !library && !onHome && chapterAt < 0;
  const [lastChapter, setLastChapter] = useState(0);
  useEffect(() => {
    if (chapterAt >= 0) setLastChapter(chapterAt);
  }, [chapterAt]);
  const cracks = useMemo(() => crackSpots(shipId, model), [shipId, model]);
  const lessonLen = lesson === 'cracks' ? cracks.length : lesson === 'tour' ? tourSteps(ship.parts).length : LOAD_PATHS[shipId].length;
  const loadStep = Math.min(loadStepState, lessonLen - 1);
  const parts = ship.parts;
  const corr = ship.corrosion;
  const part = useMemo(() => parts.find((p) => p.id === selectedId) ?? null, [parts, selectedId]);

  // "Back to …": a link that takes you somewhere else remembers where you were, so one tap brings you back.
  type Place = {
    tab: Tab; topic: Topic; learnView: LearnView; explore: boolean; lesson: LessonId | null; loadStep: number;
    selectedId: string | null; compId: string | null; term: string | null | undefined; libId: FamilyId | null;
    surveyStep: number; surveyMode: SurveyMode; corrMode: CorrosionMode; tmSel: TmSelection; info: InfoTarget | null;
    shipId: ShipTypeId; structTag: string | null;
  };
  const [back, setBack] = useState<{ label: string; place: Place } | null>(null);
  const LESSON_NAME: Record<LessonId, string> = { beam: 'The ship as a beam', loads: 'How loads flow', cracks: 'Where cracks start', tour: 'the tour of the mid-ship block' };
  const TOPIC_NAME: Record<Topic, string> = { surveys: 'How surveys work', tm: 'TM forms', corrosion: 'Corrosion limits', structures: 'Structure reference' };
  /** A short name for where you are now. */
  const hereName = () =>
    tab === 'rules'
      ? topic === 'surveys'
        ? (SURVEY_PAGES.find((p) => p.id === surveyMode)?.title ?? TOPIC_NAME.surveys)
        : TOPIC_NAME[topic]
      : term !== undefined
        ? 'the glossary'
        : learnView === 'library'
          ? 'Sections'
          : learnView === 'home' && !lesson
            ? 'Home'
          : lesson
            ? LESSON_NAME[lesson]
            : learnView === 'block'
              ? (part?.name ?? 'the mid-ship block')
              : (comp?.name ?? 'the whole ship');
  const herePlace = (): Place => ({
    tab, topic, learnView, explore, lesson, loadStep: loadStepState, selectedId, compId, term, libId: libOpen?.id ?? null,
    surveyStep, surveyMode, corrMode, tmSel, info, shipId, structTag,
  });
  /** Run a jump, and offer a way back to here. `label`/`at` override the name and place (e.g. a Sections page). */
  const jump = (fn: () => void, over?: { label?: string; at?: Partial<Place> }) => {
    const place = { ...herePlace(), ...over?.at };
    const label = over?.label ?? hereName();
    fn();
    setBack({ label, place });
  };
  const goBack = () => {
    if (!back) return;
    const p = back.place;
    if (p.shipId !== shipId) pickShip(p.shipId);
    setTab(p.tab);
    setTopic(p.topic);
    setLearnView(p.learnView);
    setExplore(p.explore);
    if (p.learnView === 'library') setLibOpen((o) => ({ id: p.libId, key: (o?.key ?? 0) + 1 }));
    setLesson(p.lesson);
    setLoadStep(p.loadStep);
    setSelectedId(p.selectedId);
    setCompId(p.compId);
    setTerm(p.term);
    setSurveyStep(p.surveyStep);
    setSurveyMode(p.surveyMode);
    setCorrMode(p.corrMode);
    setTmSel(p.tmSel);
    setInfo(p.info);
    setStructTag(p.structTag);
    setBack(null);
    window.scrollTo({ top: 0 });
  };
  const backChip = back ? (
    <div className="backchip" role="navigation" aria-label="Go back">
      <button className="backchip-go" onClick={goBack}>
        ‹ Back to {back.label}
      </button>
      <button className="backchip-x" onClick={() => setBack(null)} aria-label="Dismiss">
        ×
      </button>
    </div>
  ) : null;

  const csrPossible = corr.csrApplies;
  const effConstruction: Construction = csrPossible ? construction : 'nonCSR';
  const csrOn = effConstruction === 'CSR';

  const showSurveys = tab === 'rules' && topic === 'surveys';
  const showTm = tab === 'rules' && topic === 'tm';
  const showCorr = tab === 'rules' && topic === 'corrosion';
  const showRef = tab === 'rules' && topic === 'structures';
  const lens = useMemo(
    () =>
      showSurveys
        ? surveyMode === 'age'
          ? extentLens(shipId, surveyNo)
          : surveyMode === 'coating'
            ? surveyLens('ballast', shipId, parts)
            : surveyMode === 'steps'
              ? surveyLens(SURVEY_STEPS[Math.min(surveyStep, SURVEY_STEPS.length - 1)].lens, shipId, parts)
              : undefined
        : showTm
        ? tmLens(ship.tm, tmSel)
        : showCorr
          ? corrMode === 'local'
            ? localLens(parts)
            : corrosionLens(corr, corrMode, column, effConstruction)
          : showRef
            ? structureLens(ship, refView, structTag, construction)
            : inLesson
              ? lesson === 'beam'
                ? beamLens(model)
                : lesson === 'cracks'
                  ? crackLens(crackSpots(shipId, model), loadStep)
                  : lesson === 'tour'
                    ? tourLens(tourSteps(parts), loadStep)
                    : loadLens(shipId, loadStep, model)
              : undefined,
    [showSurveys, surveyStep, surveyMode, surveyNo, parts, inLesson, lesson, model, loadStep, shipId, showTm, showCorr, showRef, ship, tmSel, corr, corrMode, column, effConstruction, refView, structTag, construction],
  );

  const sideMem = useRef<Record<Tab, { sel: string | null; comp: string | null }>>({
    learn: { sel: null, comp: null },
    rules: { sel: null, comp: null },
  });
  const switchSide = (t: Tab) => {
    setBack(null);
    if (t === tab) return;
    sideMem.current[tab] = { sel: selectedId, comp: compId };
    setTab(t);
    setSelectedId(sideMem.current[t].sel);
    setCompId(sideMem.current[t].comp);
    window.scrollTo({ top: 0 });
  };
  const pickShip = (id: ShipTypeId) => {
    const next = SHIPS.find((s) => s.id === id)!;
    setShipId(id);
    setSelectedId(null);
    setCompId(null);
    sideMem.current = { learn: { sel: null, comp: null }, rules: { sel: null, comp: null } };
    setInfo((i) => (i?.partId ? null : i)); // a part card belongs to the old ship
    setTmSel('all');
    setColumn(next.corrosion.defaultColumn);
  };
  /**
   * Structure table: pick a row (or a cell = a row on one exact ship). If the current ship
   * doesn't have that structure, switch the ship menu to the first one that does.
   */
  const pickStructure = (tag: string, onShip?: ShipTypeId) => {
    if (!onShip && tag === structTag) {
      setStructTag(null);
      return;
    }
    const st = STRUCTURE_BY_TAG[tag];
    const has = (s: (typeof SHIPS)[number]) => cellFor(st, s).onShip;
    const target = onShip ?? (has(ship) ? shipId : SHIPS.find(has)?.id);
    setStructTag(tag);
    setSelectedId(null);
    if (target && target !== shipId) {
      pickShip(target);
      setToast((t) => ({ text: `Switched to ${SHIPS.find((s) => s.id === target)!.name}`, key: (t?.key ?? 0) + 1 }));
    }
  };
  // Search result: go to the right ship and view, and select it (the camera follows).
  const pickHit = (h: SearchHit) => jump(() => pickHitNow(h));
  const pickHitNow = (h: SearchHit) => {
    setLesson(null);
    if (h.ship !== shipId) {
      pickShip(h.ship);
      setToast((t) => ({ text: `Switched to ${SHIPS.find((s) => s.id === h.ship)!.name}`, key: (t?.key ?? 0) + 1 }));
    }
    if (h.kind === 'part') {
      setLearnView('block');
      setSelectedId(h.id);
    } else {
      setLearnView('whole');
      setExplore(true);
      setCompId(h.id);
    }
    // Phones: the search box is below the model, so scroll up to show where it is.
    if (window.matchMedia('(max-width: 760px)').matches) window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Tapping a part in the structure view picks its row.
  const onSelectPart = (id: string | null) => {
    // Tapping a part during a lesson leaves the lesson and shows that part.
    if (inLesson && id) jump(() => setLesson(null));
    if (tab === 'rules' && infoOnTap && id) setInfo({ partId: id });
    // TM view filtered to one form, and the tapped part is on another: show that part's form.
    if (showTm && id && tmSel !== 'all' && ship.tm && !ship.tm.forms.find((f) => f.id === tmSel)?.partIds.includes(id)) {
      setTmSel(ship.tm.forms.find((f) => f.partIds.includes(id))?.id ?? 'all');
    }
    if (!showRef) return setSelectedId(id);
    if (id) setStructTag(tagOfPart(ship, id));
  };
  // "Open in Learn" from the card: same part, Learn tab, mid-ship view.
  const openInLearn = (sid: ShipTypeId, partId: string) =>
    jump(() => {
      if (sid !== shipId) pickShip(sid);
      setInfo(null);
      setTab('learn');
      setLesson(null);
      setLearnView('block');
      setSelectedId(partId);
    });
  useEffect(() => {
    if (tab !== 'rules') setInfo(null);
  }, [tab]);

  const pickForm = (f: TmSelection) => {
    setTmSel(f);
    setSelectedId(null);
  };

  // Bottom of the 3D view: TM form picker (others use the lens colour key).
  const formBar =
    showTm && ship.tm ? (
      <Strip title="TM form" hint="Tap one to show only its parts" label="TM form: tap one to show only its parts" count={ship.tm.forms.length + 1}>
        <button className={`vchip${tmSel === 'all' ? ' sel' : ''}`} aria-pressed={tmSel === 'all'} onClick={() => pickForm('all')}>
          All
        </button>
        {ship.tm.forms.map((f) => (
          <button
            key={f.id}
            className={`vchip${tmSel === f.id ? ' sel' : ''}`}
            aria-pressed={tmSel === f.id}
            onClick={() => pickForm(tmSel === f.id ? 'all' : f.id)}
            title={`${f.code}: ${f.title}`}
          >
            <span className="sw" style={{ background: f.color }} />
            TM{f.number}
          </button>
        ))}
      </Strip>
    ) : undefined;

  // Top of the side panel: switches that change what the panel (and model) show.
  const surveyAt = SURVEY_PAGES.findIndex((p) => p.id === surveyMode);
  const goSurveyPage = (i: number) => {
    setBack(null);
    setTopic('surveys');
    setSurveyMode(SURVEY_PAGES[i].id);
    setSelectedId(null);
    window.scrollTo({ top: 0 });
  };
  const panelHead = showSurveys ? (
    <div className="phead">
      <nav className="chapters" aria-label="How surveys work">
        <p className="chapters-at">
          How surveys work, part {surveyAt + 1} of {SURVEY_PAGES.length}: <strong>{SURVEY_PAGES[surveyAt].title}</strong>
        </p>
        <div className="chapters-row">
          {SURVEY_PAGES.map((p, i) => (
            <button
              key={p.id}
              className={`chap${i === surveyAt ? ' on' : ''}`}
              aria-current={i === surveyAt ? 'step' : undefined}
              aria-label={`Part ${i + 1}: ${p.title}`}
              title={p.title}
              onClick={() => goSurveyPage(i)}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </nav>
    </div>
  ) : showCorr ? (
    <div className="phead">
      <div className="seg full" role="group" aria-label="Corrosion view">
        {(
          [
            ['limits', 'Each part'],
            ['global', 'Whole hull'],
            ['suspect', 'Watch list'],
            ['local', 'Pits & edges'],
          ] as const
        ).map(([m, label]) => (
          <button
            key={m}
            className={corrMode === m ? 'on' : ''}
            onClick={() => {
              setCorrMode(m);
              setSelectedId(null);
            }}
          >
            {label}
          </button>
        ))}
      </div>
      {corrMode === 'limits' && !csrOn && corr.columnIds.length > 1 && (
        <div className="phead-row" role="group" aria-label="Contract date">
          <span className="muted">Contract</span>
          {corr.columnIds.map((id) => {
            const c = corr.table.columns.find((x) => x.id === id)!;
            return (
              <button key={id} className={`pill${column === id ? ' on' : ''}`} onClick={() => setColumn(id)} title={c.heading}>
                {c.label.replace(/^Contract /, '')}
              </button>
            );
          })}
        </div>
      )}
    </div>
  ) : showRef ? (
    <div className="phead">
      <div className="seg full" role="group" aria-label="Table shows">
        {(
          [
            ['both', 'Both'],
            ['tm', 'TM forms'],
            ['corr', 'Corrosion'],
          ] as const
        ).map(([v, label]) => (
          <button key={v} className={refView === v ? 'on' : ''} onClick={() => setRefView(v)}>
            {label}
          </button>
        ))}
      </div>
    </div>
  ) : tab === 'learn' ? (
    <div className="phead find">
      {chapterAt >= 0 && (
        <nav className="chapters" aria-label="Lessons">
          <p className="chapters-at">
            Lesson {chapterAt + 1} of {CHAPTERS.length}: <strong>{CHAPTERS[chapterAt].title}</strong>
          </p>
          <div className="chapters-row">
            {CHAPTERS.map((c, i) => (
              <button
                key={c.id}
                className={`chap${i === chapterAt ? ' on' : ''}`}
                aria-current={i === chapterAt ? 'step' : undefined}
                aria-label={`Lesson ${i + 1}: ${c.title}`}
                title={c.title}
                onClick={() => openChapter(i)}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </nav>
      )}
      {exploring && (
        <>
          <p className="crumbs">
            <button className="linklike u" onClick={() => openView('home')}>
              {ship.short}
            </button>{' '}
            › <strong>{mode === 'whole' ? 'Whole ship' : 'Mid-ship block'}</strong>
            {mode === 'block' && part && <> › {part.name}</>}
            {mode === 'whole' && comp && <> › {comp.name}</>}
          </p>
          <div className="seg full" role="group" aria-label="Model">
            <button className={mode === 'whole' ? 'on' : ''} aria-pressed={mode === 'whole'} onClick={() => openExplore('whole')}>
              Whole ship
            </button>
            <button className={mode === 'block' ? 'on' : ''} aria-pressed={mode === 'block'} onClick={() => openExplore('block')}>
              Mid-ship block
            </button>
          </div>
        </>
      )}
      <SearchBox ships={SHIPS} shipId={shipId} onPick={pickHit} />
    </div>
  ) : null;

  // The title block at the bottom of the 3D view, like the one on a ship drawing.
  const sheet = {
    ship: ship.name,
    view:
      tab === 'rules'
        ? { surveys: 'How surveys work', tm: 'TM forms', corrosion: 'Corrosion limits', structures: 'Structure reference' }[topic]
        : inLesson
          ? lesson === 'beam'
            ? 'Lesson: the ship as a beam'
            : lesson === 'cracks'
              ? 'Lesson: where cracks start'
              : lesson === 'tour'
                ? 'Lesson: tour of the block'
                : 'Lesson: how loads flow'
          : onHome
            ? 'Home'
            : mode === 'whole'
            ? 'Whole ship'
            : 'Mid-ship block',
    note: lens?.caption ?? 'Simplified model for learning',
  };

  // Leave a lesson for a Learn view.
  const openView = (v: LearnView) => {
    setBack(null);
    setLesson(null);
    setExplore(false);
    if (v === 'library') libHome();
    if (v === 'whole') setCompId(null);
    setLearnView(v);
    window.scrollTo({ top: 0 });
  };
  /** Explore: the model on its own (whole ship or mid-ship block), from the Learn side. */
  const openExplore = (v: ViewMode) => {
    switchSide('learn');
    setLesson(null);
    setLearnView(v);
    setExplore(true);
    if (v === 'whole') setCompId(null);
    window.scrollTo({ top: 0 });
  };
  /** Mid-ship block with nothing picked: the panel lists every part. */
  const openPartsList = () => {
    openExplore('block');
    setSelectedId(null);
    setTimeout(() => document.getElementById('all-parts')?.scrollIntoView({ block: 'start' }), 60);
  };
  const goHome = () => {
    switchSide('learn');
    openView('home');
  };
  const openLesson = (id: LessonId) => {
    setBack(null);
    setLesson(id);
    setLoadStep(0);
    setSelectedId(null);
    setLearnView('block');
    window.scrollTo({ top: 0 });
  };
  const showTerm = (id: string) => {
    const pid = TERM_BY_ID[id]?.parts?.find((p) => parts.some((x) => x.id === p));
    return pid
      ? () =>
          jump(() => {
            setTerm(undefined);
            setLesson(null);
            setLearnView('block');
            setSelectedId(pid);
          })
      : null;
  };

  // Back / next along each side's path, shown at the bottom of what you are reading.
  const goTopic = (t: Topic) => {
    setBack(null);
    setTopic(t);
    window.scrollTo({ top: 0 });
  };
  const rulesFlow: FlowStep[] = [
    ...SURVEY_PAGES.map((p, i) => ({ name: p.title, go: () => goSurveyPage(i) })),
    { name: 'TM forms', go: () => goTopic('tm') },
    { name: 'Corrosion limits', go: () => goTopic('corrosion') },
    { name: 'Structure reference', go: () => goTopic('structures') },
  ];
  const rulesAt = topic === 'surveys' ? surveyAt : SURVEY_PAGES.length - 1 + ['surveys', 'tm', 'corrosion', 'structures'].indexOf(topic);
  const rulesCounter =
    topic === 'surveys'
      ? `How surveys work, part ${surveyAt + 1} of ${SURVEY_PAGES.length}`
      : `Part 7 rules, page ${['surveys', 'tm', 'corrosion', 'structures'].indexOf(topic) + 1} of 4`;
  // Learn: Start here, then five lessons in order (see lessons/chapters.ts).
  const openChapter = (i: number) => {
    const id = CHAPTERS[i].id;
    if (id === 'whole') openView('whole');
    else openLesson(id);
  };
  const learnFlow: FlowStep[] = CHAPTERS.map((c, i) => ({ name: c.title, go: () => openChapter(i) }));
  const homeStep: FlowStep = { name: 'Home', go: goHome };
  const toRules = SHOW_RULES
    ? {
        name: 'Part 7 rules: How surveys work',
        go: () => {
          switchSide('rules');
          goTopic('surveys');
        },
      }
    : undefined;
  const flowNav =
    tab === 'rules' ? (
      <FlowNav
        steps={rulesFlow}
        at={rulesAt}
        counter={rulesCounter}
        label="Part 7 rules path"
        before={{
          name: 'Learn: Where cracks start',
          go: () => {
            switchSide('learn');
            openLesson('cracks');
          },
        }}
      />
    ) : library ? (
      <FlowNav steps={[homeStep, { name: 'Sections', go: () => {} }]} at={1} label="Learn" counter="" after={{ name: `Lessons: ${CHAPTERS[lastChapter].title}`, go: () => openChapter(lastChapter) }} />
    ) : onHome ? null : exploring ? (
      <FlowNav steps={[homeStep, { name: 'Explore', go: () => {} }]} at={1} label="Explore" counter="" after={{ name: `Lesson 1: ${CHAPTERS[0].title}`, go: () => openChapter(0) }} />
    ) : (
      <FlowNav
        steps={learnFlow}
        at={Math.max(chapterAt, 0)}
        label="Lessons"
        counter={`Lesson ${Math.max(chapterAt, 0) + 1} of ${CHAPTERS.length}`}
        before={homeStep}
        after={toRules}
      />
    );

  // Home page: the ways in.
  const doors: Door[] = [
    { title: 'Explore', blurb: 'The 3D model: the whole ship, or one block of the hull', go: () => openExplore('whole') },
    { title: 'Learn', blurb: 'Five short lessons, in order', go: () => openChapter(0) },
    { title: 'Look up', blurb: 'Every part, steel sections and terms', go: openPartsList },
    ...(SHOW_RULES
      ? [{ title: 'Part 7 rules', blurb: 'Surveys, TM forms and corrosion limits', locked: true, go: () => { switchSide('rules'); goTopic('surveys'); } }]
      : []),
  ];
  // Contents menu: every page, the one on screen marked.
  const toLearn = (fn: () => void) => () => {
    if (tab !== 'learn') switchSide('learn');
    fn();
  };
  const toRulesPage = (fn: () => void) => () => {
    if (tab !== 'rules') switchSide('rules');
    fn();
  };
  const menuGroups: MenuGroup[] = [
    {
      title: '3D model',
      row: true,
      items: [
        { label: 'Whole ship', on: exploring && mode === 'whole', go: () => openExplore('whole') },
        { label: 'Mid-ship block', on: exploring && mode === 'block', go: () => openExplore('block') },
      ],
    },
    { title: 'Lessons', items: CHAPTERS.map((c, i) => ({ label: `${i + 1}. ${c.title}`, on: chapterAt === i, go: toLearn(() => openChapter(i)) })) },
    {
      title: 'Look up',
      row: true,
      items: [
        { label: 'Parts', on: false, go: toLearn(openPartsList) },
        { label: 'Sections', on: library, go: toLearn(() => openView('library')) },
        {
          label: 'Glossary',
          on: tab === 'learn' && term === null,
          go: toLearn(() => {
            if (library) openView('home');
            setTerm(null);
          }),
        },
      ],
    },
    ...(SHOW_RULES
      ? [
          {
            title: 'Part 7 rules: how surveys work',
            items: SURVEY_PAGES.map((p, i) => ({ label: p.title, on: showSurveys && surveyAt === i, go: toRulesPage(() => goSurveyPage(i)) })),
          },
          {
            title: 'Part 7 rules: look up',
            items: (['tm', 'corrosion', 'structures'] as const).map((t) => ({ label: TOPIC_NAME[t], on: tab === 'rules' && topic === t, go: toRulesPage(() => goTopic(t)) })),
          },
        ]
      : []),
  ];

  // The web address follows the page on screen; the browser's back button goes to the last page.
  const route: Route =
    tab === 'rules'
      ? {
          side: 'rules',
          page: topic,
          sub: topic === 'surveys' ? surveyMode : topic === 'corrosion' ? corrMode : null,
          ship: shipId,
          part: selectedId,
          space: null,
          step: showSurveys && surveyMode === 'steps' ? surveyStep : 0,
        }
      : library
        ? { ...HOME, page: 'sections', sub: libPage, ship: shipId }
        : onHome
          ? { ...HOME, ship: shipId }
          : chapterAt >= 0
            ? {
                ...HOME,
                page: 'lesson',
                sub: CHAPTERS[chapterAt].id,
                ship: shipId,
                space: lesson ? null : compId,
                step: lesson ? loadStep : 0,
              }
            : { ...HOME, page: 'explore', sub: mode, ship: shipId, part: mode === 'block' ? selectedId : null, space: mode === 'whole' ? compId : null };
  const hash = toHash(route);
  const fromPop = useRef(false);
  useEffect(() => {
    const now = window.location.hash;
    if (hash === now) {
      fromPop.current = false;
      return;
    }
    // A new page adds a step to the browser's history; a detail (picked part, lesson step) just updates it.
    if (fromPop.current || !now || pathOf(hash) === pathOf(now)) window.history.replaceState(null, '', hash);
    else window.history.pushState(null, '', hash);
    fromPop.current = false;
  }, [hash]);
  const shipRef = useRef(shipId);
  shipRef.current = shipId;
  useEffect(() => {
    const onPop = () => {
      const v = viewOf(parseHash(window.location.hash));
      fromPop.current = true;
      if (v.shipId !== shipRef.current) {
        const next = SHIPS.find((x) => x.id === v.shipId)!;
        setShipId(v.shipId);
        setColumn(next.corrosion.defaultColumn);
        setTmSel('all');
      }
      setMenu(false);
      setTerm(undefined);
      setInfo(null);
      setBack(null);
      setTab(v.tab);
      setLearnView(v.learnView);
      setExplore(v.explore);
      setLesson(v.lesson);
      setLoadStep(v.lesson ? v.step : 0);
      setTopic(v.topic);
      setSurveyMode(v.surveyMode);
      setSurveyStep(v.topic === 'surveys' ? v.step : 0);
      setCorrMode(v.corrMode);
      setSelectedId(v.selectedId);
      setCompId(v.compId);
      if (v.learnView === 'library') setLibOpen((o) => ({ id: v.libId, key: (o?.key ?? 0) + 1 }));
      window.scrollTo({ top: 0 });
      setTimeout(() => (fromPop.current = false), 100);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  return (
    <GlossaryContext.Provider value={tab === 'learn' ? setTerm : null}>
    <InfoContext.Provider value={tab === 'rules' ? setInfo : null}>
    <div className="app">
      <header className={`topbar${tab === 'rules' ? ' rules' : ''}`}>
        <button className="menu-btn" onClick={() => setMenu(true)} aria-label="Open contents" aria-haspopup="dialog" aria-expanded={menu}>
          <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 6h16M4 12h16M4 18h16" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
          <span className="long">Contents</span>
        </button>
        <h1 className="brand">
          <button onClick={goHome}>Ship Structures</button>
        </h1>
        {tab === 'learn' ? (
          <nav className="views" aria-label="Learn view">
            <button className={onHome ? 'on' : ''} aria-current={onHome ? 'page' : undefined} onClick={() => openView('home')}>
              Home
            </button>
            <button className={exploring ? 'on' : ''} aria-current={exploring ? 'page' : undefined} onClick={() => openExplore(exploring ? mode : 'whole')}>
              Explore
            </button>
            <button className={chapterAt >= 0 ? 'on' : ''} aria-current={chapterAt >= 0 ? 'page' : undefined} onClick={() => openChapter(lastChapter)}>
              Lessons
            </button>
            <button className={learnView === 'library' ? 'on' : ''} aria-current={learnView === 'library' ? 'page' : undefined} onClick={() => openView('library')}>
              Sections
            </button>
          </nav>
        ) : (
          <nav className="views" aria-label="Rule topics">
            <button className={topic === 'surveys' ? 'on' : ''} aria-current={topic === 'surveys' ? 'page' : undefined} onClick={() => goTopic('surveys')}>
              <span className="long">How surveys work</span>
              <span className="short">Surveys</span>
            </button>
            <button className={topic === 'tm' ? 'on' : ''} aria-current={topic === 'tm' ? 'page' : undefined} onClick={() => goTopic('tm')}>
              TM forms
            </button>
            <button className={topic === 'corrosion' ? 'on' : ''} aria-current={topic === 'corrosion' ? 'page' : undefined} onClick={() => goTopic('corrosion')}>
              <span className="long">Corrosion limits</span>
              <span className="short">Corrosion</span>
            </button>
            <button className={topic === 'structures' ? 'on' : ''} aria-current={topic === 'structures' ? 'page' : undefined} onClick={() => goTopic('structures')}>
              <span className="long">Structure reference</span>
              <span className="short">Reference</span>
            </button>
          </nav>
        )}
        <label className="shipsel">
          <span className="long">Ship</span>
          <select aria-label="Ship type" value={shipId} onChange={(e) => pickShip(e.target.value as ShipTypeId)}>
            {SHIPS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
        {tab === 'rules' && (csrPossible || topic === 'structures') && (
          <div className="switch csr" role="group" aria-label="Construction rules">
            <button className={construction === 'nonCSR' ? 'on' : ''} aria-pressed={construction === 'nonCSR'} onClick={() => setConstruction('nonCSR')}>
              Non-CSR
            </button>
            <button className={construction === 'CSR' ? 'on' : ''} aria-pressed={construction === 'CSR'} onClick={() => setConstruction('CSR')}>
              CSR
            </button>
          </div>
        )}
        {SHOW_RULES && (
          <div className="switch side" role="group" aria-label="Part of the app">
            <button className={tab === 'learn' ? 'on' : ''} aria-pressed={tab === 'learn'} onClick={() => switchSide('learn')}>
              Learn
            </button>
            <button className={tab === 'rules' ? 'on' : ''} aria-pressed={tab === 'rules'} onClick={() => switchSide('rules')}>
              <span className="long">Part 7 rules</span>
              <span className="short">Rules</span>
            </button>
          </div>
        )}
      </header>
      {menu && <ContentsMenu groups={menuGroups} back={back ? { label: back.label, go: goBack } : null} onHome={goHome} onClose={closeMenu} />}

      {library ? (
        <SectionLibrary
          open={libOpen}
          shipName={ship.name}
          parts={parts}
          profiles={model.profiles}
          onSeeOnShip={(id, fam) =>
            jump(
              () => {
                setLearnView('block');
                setSelectedId(id);
                window.scrollTo({ top: 0 });
              },
              { label: fam.name, at: { libId: fam.id } },
            )
          }
          backChip={backChip}
          footer={flowNav}
          onPage={setLibPage}
        />
      ) : (
      <main className={`layout${showRef ? ' wide-panel' : ''}${onHome ? ' home' : ''}`}>
        <section className="viewer" aria-label="3D model">
          <ShipViewer
            mode={mode}
            shipId={shipId}
            layout={layout}
            comps={comps}
            compId={compId}
            onPickComp={setCompId}
            model={model}
            parts={parts}
            selectedId={selectedId}
            onSelect={onSelectPart}
            lens={lens}
            sheet={sheet}
            bottomBar={formBar}
            onInfo={tab === 'rules' ? (id) => setInfo({ partId: id }) : undefined}
            infoOnTap={infoOnTap}
            onToggleInfoOnTap={tab === 'rules' ? () => setInfoOnTap((v) => !v) : undefined}
            onReset={() => {
              setStructTag(null);
              setTmSel('all');
              setInfo(null);
            }}
          />
          {term !== undefined && tab === 'learn' && <GlossaryCard termId={term} onOpen={setTerm} onClose={closeTerm} showOnModel={showTerm} />}
          {info && tab === 'rules' && <InfoCard ship={ship} target={info} onClose={closeInfo} onOpenLearn={openInLearn} />}
          {backChip}
          {toast && (
            <div key={toast.key} className="toast" role="status">
              {toast.text}
            </div>
          )}
        </section>
        <aside className="panel" ref={panelRef}>
          {panelHead}
          {showSurveys ? (
            <SurveysPanel
              step={surveyStep}
              setStep={setSurveyStep}
              onGoTo={(t) =>
                jump(() => {
                  setSelectedId(null);
                  if (t === 'local') {
                    setCorrMode('local');
                    setTopic('corrosion');
                  } else setTopic(t);
                })
              }
              mode={surveyMode}
              surveyNo={surveyNo}
              setSurveyNo={setSurveyNo}
              ship={ship}
              onPickShip={pickShip}
            />
          ) : showTm ? (
            <TmPanel
              set={ship.tm}
              shipName={ship.name}
              sel={tmSel}
              part={part}
              parts={parts}
              construction={effConstruction}
              onPickForm={pickForm}
              onPickPart={onSelectPart}
            />
          ) : showCorr && corrMode === 'local' && !part ? (
            <LocalCorrosionPanel ship={shipId} construction={effConstruction} />
          ) : showCorr ? (
            <CorrosionPanel
              cfg={corr}
              mode={corrMode}
              column={column}
              construction={effConstruction}
              part={part}
              parts={parts}
              onPickPart={onSelectPart}
            />
          ) : showRef ? (
            <StructurePanel
              ships={SHIPS}
              ship={ship}
              view={refView}
              construction={construction}
              tag={structTag}
              onPick={pickStructure}
              onPickShip={(id) => {
                // A ship heading shows that ship's whole model: clear any picked row.
                setStructTag(null);
                if (id !== shipId) pickShip(id);
              }}
              onPickPart={(id) => setStructTag(tagOfPart(ship, id))}
            />
          ) : inLesson ? (
            <LessonPanel
              lesson={lesson!}
              ship={ship}
              step={loadStep}
              setStep={setLoadStep}
              model={model}
              onExplore={() => openView('block')}
            />
          ) : onHome ? (
            <HomePanel ships={SHIPS} ship={ship} doors={doors} onPickShip={pickShip} onOpenChapter={openChapter} />
          ) : mode === 'whole' ? (
            <CompartmentPanel
              ship={ship}
              comps={comps}
              comp={comp}
              blockComp={layout.block.comp}
              onPick={setCompId}
              onSeeStructure={() =>
                jump(() => {
                  setLearnView('block');
                  setSelectedId(null);
                })
              }
            />
          ) : (
            <SidePanel
              part={part}
              ship={ship}
              profiles={model.profiles}
              onPickPart={(id) => jump(() => setSelectedId(id))}
              cracks={cracks}
              onOpenCracks={(i) =>
                jump(() => {
                  openLesson('cracks');
                  setLoadStep(i);
                })
              }
              survey={
                SHOW_RULES && part ? (
                  <PartSurveyBox
                    ship={ship}
                    partId={part.id}
                    construction={effConstruction}
                    onOpen={(t) =>
                      jump(() => {
                        switchSide('rules');
                        setSelectedId(part.id);
                        if (t === 'surveys') goSurveyPage(SURVEY_PAGES.findIndex((p) => p.id === 'age'));
                        else goTopic(t);
                      })
                    }
                  />
                ) : undefined
              }
              onOpenSection={(id) =>
                jump(() => {
                  setLibOpen((o) => ({ id, key: (o?.key ?? 0) + 1 }));
                  setLearnView('library');
                  window.scrollTo({ top: 0 });
                })
              }
            />
          )}
          {flowNav}
        </aside>
      </main>
      )}
    </div>
    </InfoContext.Provider>
    </GlossaryContext.Provider>
  );
}

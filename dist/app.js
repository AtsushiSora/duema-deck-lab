import {homeInstall} from './home-install.js?v=1';
import {localReview} from './duel-review.js?v=0.722.143';
import {bindDuelBoard,bindDuelOnline,duelPrefs,duelSettings,storeDuelPref,practicePicker,rememberPractice,rewindPractice,modeHeadline,unlockDuelSound,observeDuelFeedback} from './battle-enhancements.js?v=0.722.143';
import {attackOverlayHTML} from './manual-ui.js';
import {selectionProgressModel} from './selection-progress.js';
import {createMatchEffects} from './duel-presentation.js?v=0.722.145';
import {resultFields,resultImage,resultPostText,xIntent,lineIntent,simulationFields,recipeImage,publicPost} from './result-share.js?v=reach4';
import {onlineRecordsHTML,onlineReceipt,publicReportDraft,arenaUsage} from './online-insights.js?v=0.722.145';
import {matchMode,measurementGate,onlineOpening} from './growth.js?v=reach6';
import {homeNotice,tracking,streakGroup,registrationGate} from './insights.js?v=11';
import {nicknameCache,normalizeNickname,cleanProfile,playerCard,playerProfileHTML,profileOptions,setAvatarCards,availableProfile,frameProgress,avatarChoices,smallAvatar,roomAvatars} from './player-profile.js';
import {applyHonors,mergeHonors,legendHonorFacts} from './honor-book.js';
import {honorBadge,honorSyncHTML} from './honor-ui.js';
import {equipHonor,equippedHonor,unlockHonors,findHonor} from './honor-book.js';
import {collectionHTML} from './honor-ui.js';
import {loadCareer,storeCareer,rememberDeck,arrangeDecks,moveDeck,commonPairs,winLine,cpuRank,rankedOpponent,recordCareer,careerMatch,careerSummary,sampleHand,boardCounts} from './lab-career.js?v=0.722.128';
import {libraryStyles,libraryCategories,librarySources,libraryIndex,libraryProfile,libraryScore,libraryMatches,rememberOpponent,recentOpponents,sortLibrary,conquestStatus,conquestProgress} from './deck-library.js?v=0.722.145';
import {readBook,saveBook,startRun,finishRun,updateRun,nextOpponent,deckBest,streakReport} from './endurance.js?v=0.722.145';
import {arenaController} from './arena-client.js';
import {bindOnlineClocks,arenaPanel,arenaBanner,arenaTools,arenaPerson,arenaReport} from './arena-ui.js';
import {matchups,personalBest,recipeComparison} from './lab-career.js';
import {deckAdvice,swapDeck} from './deck-advice.js';
import {adviceHTML,comparisonHTML} from './deck-advice-ui.js?v=0.722.125';
import {simulationPool,simulationLanes} from './simulation-batch.js?v=0.722.145';
import {diagnosticText,diagnosticCounts,reportDiagnostic,duelSummary,canReviewLast,manualReviewSample,onlineReview,publicReportCard,rememberManualCounts,manualSamples,onlineSamples,linkReviewEvents} from './duel-diagnostic.js?v=0.722.145';
import {createSimulationStore} from './simulation-progress.js?v=0.722.145';
import {fit,changedRows,pairedRuns,describeStats} from './guide-lab.js?v=0.722.138';
import {MANA_ORIENTATIONS,readManaOrientation,saveManaOrientation,applyManaOrientation,manaOrientationSettingsHTML} from './battle-mana-orientation.js?v=0.722.90';
import {battleGuideSettingsHTML} from './battle-guide-settings.js';
import {observeBoardOverview,toggleBoardOverview} from './battle-board-overview.js';
import {readCentralCommentary,saveCentralCommentary,bindCentralCommentary} from './battle-commentary.js';
import {createCardFinder,cardFinderHTML,finderCards} from './card-finder.js';
import {createResultCues,resultSnapshot,bindResultCues} from './battle-result-cues.js';
import {quickHandMove,singleAttack,optionalChargePass,mainPass,solePhaseMove,soleTurnEnd,soleDefensePass,nextActionPromptModel,observeNextActionPrompt,matchesNextActionPrompt,consumeNextActionPrompt,createNextActionDrag,readNextActionVisibility,saveNextActionVisibility} from './battle-next-action.js';
import {bindBeginnerArrows} from './beginner-arrows.js';
import {beginnerCPUOptions} from './beginner-cpu.js';
import {nextBattleLayoutMode,readBattleLayoutMode,saveBattleLayoutMode,readGuideIntro,saveGuideIntro,battleLayoutPickerHTML,bindGuideScreen} from './battle-layout-modes.js';
import {captureBattleTrackSelection,bindBattleTracks} from './battle-track-ui.js';
import {HISTORY_BACKUP_LIMIT,HISTORY_BACKUP_MAX_BYTES,makeHistoryBackup,encodeHistoryBackup,decodeHistoryBackup,mergeHistoryBackup,historyBackupFingerprint,historyBackupCounts,historyBackupHTML,storeHistoryRestore} from './history-backup.js';
import {PRACTICE_SCENARIOS,createPracticeBattle} from './practice-scenarios.js';
import {BEGINNER_DECKS,isBeginnerLesson,createBeginnerBattle,beginnerModel,beginnerHintState,beginnerActionReason,readBeginnerProgress,saveBeginnerCompletion,beginnerMenuHTML,beginnerCoachHTML,highlightBeginnerTargets} from './beginner-practice.js?v=0.722.121';
import {virtualRuleChip2761,virtualRuleNote2761,virtualDeckNote2761} from './virtual-rule-info2761.js';
import {externalConditionSettings2750} from './external-condition-settings2750.js';
import {nextPractice,replayTarget,replayReview,riskHTML,pairHTML} from './deck-review.js?v=0.722.138';
import {gameOutcome,outcomeLabel} from './game-outcome.js';
import {QR_ABILITIES2713,QR_ABILITY_SOURCE,qrAbilityReading2713,validQrAbilityReading2713} from './qr-ability2713.js';
import {guideURL,purchaseListURL,guideRecipe} from './guide-link.js?v=0.722.138';
import {cardPrinting,cardPrintings,deckCardArt,deckArtFields,pruneDeckArt,setDeckArt} from './card-printings.js';
import {printingPickerHTML,bindPrintingImages} from './card-printing-ui.js';
import {readTabletopView,saveTabletopView,captureTabletopScroll,restoreTabletopScroll,bindTabletopScreen} from './tabletop-view.js?v=0.722.36-zone-size-20261130';
import {createPlaymatController,createPlaymatStore} from './playmat.js?v=0.722.139';
import {STRONGEST_BUILD_VERSION,strongestDeckKey,buildStrongestCPU,validStrongestBuild,arrangeStrongestCPU,analyzeStrongestTarget,normalizeStrongestLearning,learnStrongestDefeat} from './strongest-cpu.js?v=0.722.145';
import {normalizeDeckTags,deckHasTag} from './deck-tags.js?v=0.722.3';
import {lastMatchSetup,resolveLastMatch,simulationPlan} from './recent-match.js?v=0.722.105-short';
import {RELEASE_NOTES} from './release-notes.js?v=0.722.145';
import {logCardReferences} from './log-card-links.js?v=0.722.42';
import {captureScreenshotReport,screenshotReportFields,screenshotReportFormHTML,screenshotReportPreviewHTML} from './screenshot-report.js?v=0.722.128';
import {createCardDetailsLoader} from './card-details-loader.js?v=0.722.3';
import {readEditorDraft,writeEditorDraft,clearEditorDraft} from './editor-draft.js?v=0.722.38';
import {deckAccountStatus} from './deck-save-status.js?v=0.722.38';
import {battleThemeSettingsHTML,readDisplayPreferences,saveDisplayPreferences,applyDisplayPreferences,applyTextSize} from './display-preferences.js?v=0.722.128';
import {readBattleZoom,saveBattleZoom} from './battle-zoom.js?v=0.722.3';
import {DECK_HISTORY_LIMIT,deckRevisions,deckCardChanges,deckFromRevision,saveDeckWithHistory,forgetDeckRevisions} from './deck-history.js?v=0.722.39';
import {createPlayTimeSync} from './play-time-sync.js?v=0.722.3';
import {manualLayout,PHONE_LANDSCAPE_QUERY} from './battle-layout.js?v=0.227.0';
import {bindBattleZoom} from './battle-zoom.js?v=0.722.3';
import {displayTurn} from './turn-count.js';
import {TOURNAMENT_SIZES,selectTournamentParticipants,createLocalTournament,validLocalTournament,currentTournamentRound,humanTournamentMatch,recordTournamentMatch,localTournamentHTML,tournamentObservationInfo} from './local-tournament.js?v=0.722.42';
import {createPlayTimeTracker,formatPlayTime,playTimeStorageNote} from './play-time.js?v=0.722.3';
import {historicalProfile,historicalMetadata} from './historical-regulations.js';
import {creatureStatusModel,creatureStatusHTML,recordBattleAction,createBattleReport,encodeBattleData,decodeBattleData} from './battle-insights.js?v=0.722.42';
import {APP_VERSION,UPDATE_RESUME_KEY,createUpdateController,updateNoticeHTML,saveUpdateResume,readUpdateResume,validateBattleResume} from './app-updates.js?v=0.722.145';
import {createCardArt} from './card-art.js?v=0.722.145';
import {CHARACTER_ERAS,CHARACTER_NAMES,characterEra,characterCleared,characterEraCleared,characterUnlockState,recordCharacterUnlocks} from './character-roster.js';
import {resolveCharacterDecks,characterCoverId,characterChallengeHTML} from './character-challenge.js';
import {resolveHeroDecks,resolveRivalDecks,challengeOptions,recordHeroResult} from './hero-challenge.js';
import {recordManualVictory,recordManualResult,manualResultSummary,isOpponentDefeated,defeatedBadgeHTML} from './opponent-progress.js';
import {shortEvent,deckNameForDisplay} from './tournament-deck-names.js';
import {resolveChampions,championsHTML,isOriginalChampion} from './champions.js?v=0.722.120';
import {shieldCards} from './shield-state.js';
import {createAIPlayback,aiSpeedLabel,applyAIHighlights,AI_SPEEDS,aiPublicSnapshot,aiResultCues} from './ai-playback.js?v=0.722.145';
import {createOnlineClient} from './online.js';
import {inviteRoom,friendNote,lobbyShortcut,onlineScreenHTML,queueStatus,onlinePrimaryAction,onlinePendingMove,onlineChoiceNeedsReview,onlineBoardAttack,onlineDialogContent} from './online-ui.js?v=reach3';
import {createAccountClient} from './account.js';
import {accountScreenHTML,homeAccountInvite} from './account-ui.js';
import {mergeAccountSnapshot} from './account-data.js';
import {preferredHandFace,handCardModel} from './hand-ui.js?v=0.722.139';
import {bindFittedBoard,pageWindow} from './board-fit.js';
import {attackRoute,previewAttackAction,updateBoardFeedback,bindAttackArrow} from './battle-visuals.js?v=0.722.42';
import {externalConditionStatus2750,setCards,card as battleCard,validateDeck,createDeckValidator,createGame,gameFinished,getLegalActions,attackLocked,chooseAI,step,runGame,runSummary,aggregate,power,manaValue,manaValueAt,playFaces,canCastSpell,effectiveCard,canUntap,shieldGuardSources,exLifeShields,exLifeShieldInfo,evolutionBases,isEvolution,selfTriggersStopped,abilitiesIgnored,genmuActive,peekDeckTop,visibleOpponentHand,RULE_VERSION,ENGINE_VERSION,AI_VERSION} from './engine.js?v=0.722.145';
import {ORIGINAL,ADVANCE,deckFormat,formatLabel,sameDeckFormat,copyExtraDeck,extraDeckKeys,extraDeckZone,extraDeckCopyLimit,EXTRA_DECK_ZONES,requiredMainDeckSize} from './deck-format.js';
import {PRESETS} from './decks.js';
import {prepareManualChoiceReview,manualChoiceReviewAction,manualChoiceNeedsReview,manualSelectionScope,manualZoneCardView,newManualUI,hyperModeModel,manualModel,manualScreenHTML,manualLogHTML,MANUAL_LOG_FILTERS,boardChoice,confirmEndTurn,manualPrimaryAction,manualShieldModel,manaZoneHTML,manaSummonHTML,graveZoneHTML,graveSummonStatusHTML,choiceSelectionModel,choiceDetailCard,rinneActionHTML} from './manual-ui.js?v=0.722.145';
import {resolveEnvironmentDecks,environmentSupport,groupEnvironmentDecks,ENVIRONMENT_TARGET} from './environment.js';
import {resolveStarter25Decks,starter25Matches} from './starter25.js';
import {findMatchingDeck,prepareDeckCopy} from './deck-copy.js';
import {makeSupportGrid,screenshotReview} from './support-import.js';
import {prepareSupportScreenshot,readSupportScreenshot} from './support-reader.js';
import {supportScreenshotHTML} from './support-ui.js';
import {createImageMatcher} from './card-fingerprint.js';
import {parseCandidates} from './recognition.js';
import {parseList} from './deck-import.js';
import {sourceCardCount,sourceCardLabel,cardFaces,cardCivilizations,civilizationLabel,costLabel,typeLabel,primaryCost,matchesCard,searchText,invalidateCardSearch,CARD_SORT_OPTIONS,compareCards} from './card-info.js?v=0.722.3';
import {createCatalogue} from './catalogue.js?v=0.722.39';
const $=s=>document.querySelector(s),root=$('#app'),dialog=$('#dialog');
const nextActionDrag=createNextActionDrag(root,window);
const cardFinder=createCardFinder({storage:appLocalStorage()}),manualResultCues=createResultCues(),onlineResultCues=createResultCues();
let nextPromptEnabled=readNextActionVisibility(appLocalStorage()),centralCommentary=readCentralCommentary(appLocalStorage());
let manaOrientation=readManaOrientation(appLocalStorage());
applyManaOrientation(document,manaOrientation);
let finderScope='all',finderStorageOK=true;
const clone=x=>structuredClone(x),uid=()=>crypto.randomUUID(),esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths={
 mail:'M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z M3 7l9 6.5L21 7',
 issue:'M10 3h9a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z M5 6l-2 .5a1.8 1.8 0 0 0-1.2 2.2L5 20 M14.5 8v5 M14.5 16v.2',
 home:'m3 10 9-7 9 7 M5 9v12h14V9 M9 21v-8h6v8',menu:'M4 6h16 M4 12h16 M4 18h16',shuffle:'M3 7h3c5 0 7 10 12 10h3 M17 13l4 4-4 4 M3 17h3c2 0 3-2 5-5 M13 7c2-2 3-2 5-2h3 M17 1l4 4-4 4',star:'m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9z',account:'M20 21v-2a7 7 0 0 0-14 0v2 M17 7a5 5 0 1 1-10 0 5 5 0 0 1 10 0',draw:'M4 4h11v15H4z M8 1h11v15 M8 8h3 M8 12h3 M16 20h5 M19 17v6',decks:'M5 7h14v14H5z M8 3h10 M3 5v12 M8 11h8 M8 15h5',battle:'m4 3 17 17 M3 4l3-1 2 5-3 1-2-5 M20 3 3 20 M21 4l-3-1-2 5 3 1 2-5',analysis:'M4 20V12h3v8 M11 20V5h3v15 M18 20V9h3v11',history:'M3 11a9 9 0 1 1 2 7 M3 5v6h6 M12 7v6l4 2',plus:'M12 5v14 M5 12h14',chevron:'m9 5 7 7-7 7',back:'m15 5-7 7 7 7',search:'M20 20l-5-5 M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0',check:'m5 12 4 4L19 6',close:'m6 6 12 12 M18 6 6 18',camera:'M3 7h5l2-3h4l2 3h5v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',upload:'M12 16V3 M7 8l5-5 5 5 M4 15v6h16v-6',download:'M12 3v13 M7 11l5 5 5-5 M4 18v3h16v-3',info:'M12 11v6 M12 7h.01 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',lock:'M6 10h12v11H6z M8 10V6a4 4 0 0 1 8 0v4',copy:'M8 8h12v13H8z M16 8V3H3v13h5',edit:'m4 16 12-12 4 4-12 12-5 1z M13 7l4 4',trash:'M3 6h18 M9 6V3h6v3 M6 6l1 15h10l1-15 M10 10v7 M14 10v7',play:'m8 4 12 8-12 8z',pause:'M8 4v16 M16 4v16',refresh:'M20 9a8 8 0 0 0-14-4L3 8 M3 3v5h5 M4 15a8 8 0 0 0 14 4l3-3 M16 16h5v5',bolt:'m14 2-10 12h8l-2 8 10-12h-8z',shield:'m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6z',share:'M16 6 7 11 M16 18 7 13 M20 5a2 2 0 1 1-4 0 2 2 0 0 1 4 0 M8 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0 M20 19a2 2 0 1 1-4 0 2 2 0 0 1 4 0',spark:'m12 3 3 6 6 3-6 3-3 6-3-6-6-3 6-3z',save:'M4 3h13l4 4v14H4z M8 3v6h9V3 M8 21v-7h9v7',eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12 M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',settings:'M4 7h16 M4 17h16 M8 4v6 M16 14v6',help:'M9 8a3 3 0 1 1 4 3c-1 0-1 1-1 3 M12 18h.01 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0'};
const icon=(n,size=20)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[n]||paths.decks}"/></svg>`;
const color={'火':'#cf5144','水':'#358cbd','自然':'#449477','光':'#c0a34b','闇':'#7f649b','無色':'#8b9ba8'};
const key='duema-deck-lab-v1';let storageOK=true;
let battleLayoutMode=readBattleLayoutMode(),tabletopView=battleLayoutMode!=='normal',guideView=battleLayoutMode==='guide',guideHelpVisible=readGuideIntro();
function load(){try{return JSON.parse(localStorage.getItem(key)||'null');}catch{return null;}}
let saved=load()||{decks:[{...clone(PRESETS[0]),id:'my-first-deck',name:'マイデッキ01',category:'自分',created:new Date().toISOString()}],history:[],selected:'my-first-deck',friends:[]};
if(!Array.isArray(saved.decks)||!Array.isArray(saved.history))saved={decks:[],history:[],friends:[]};saved.friends||=[];
let registry=null,battleCards=[],environmentDecks=[],starterDecks=[],heroDecks=[],rivalDecks=[],characterDecks=[],challengeGroup='shobu',starterQuery='',starterPlayableOnly=false,starterPickerRole=null,nameMetadata={},detailsMetadata={cards:[]},cardTypes=[],cardCosts=[];
const card=id=>id?.faceDown?battleCard(id):registry?.get(id)||battleCard(id),registrationErrors=d=>registry.validate(d),coverage=d=>registry.coverage(d),maxCopies=c=>registry.maxCopies(c,edit);
let cards=[],metadata={},view='home',edit=null,editRole='mine',editTab='cards',query='',civ='',costFilter='',typeFilter='',page=0,opponentQuery='',selectedOpp=null,mode='auto',count,first='random',allOpp=false,practice=true,activeRun=null,running=null,worker=null,comparisonId=null,battle=null,battleUndo=[],battleTimer=null,selectedHand=null,photo=null,ocrWorker=null,ocrPromise=null,ocrBusy=false,replayData=null,replayIndex=0,replayTimer=null;
let pendingPracticeStart=null,historyImportPreview=null,historyFileRequest=null;
let beginnerProgress=readBeginnerProgress(appLocalStorage()),beginnerFeedback='',beginnerHint={context:null,level:0};
let accountClient=null,accountState={phase:'idle',user:null,cloud:null,loaded:false,busy:null,error:null},accountDialog=null,accountImportPreview=null;
let deckDeletion=null;
let onlineClient=null,onlineState={room:null,busy:false,connected:false,error:null,loaded:false},onlineDeckId='',onlineCode='',onlineSelected=null,onlinePage=0,onlineActionsOpen=false,onlineHandCollapsed=false,onlineHandScroll=0,onlinePending=null,onlineNumberDraft={context:null,value:''},onlineDialog=null,onlineResignConfirmation=null,onlineActionScope=null;
let homeTag='',homeQuery='',homeOrder='selected',environmentYearFilter='all',environmentPickerRole=null;
let deckViewId=null,deckReturnView='decks',editorReturnView='decks',deckQuery='',deckSort='cost',catalogueSort='name-asc',deckDisplay='grid',editHistory=[];
let appUpdates=null,updateResumeRecovery=null,playtime=null,playtimeSync=null;
let randomOpponent=null,tournamentWorker=null,tournamentCheckpointToken=null,matchOptionsOpen=false;
let tournamentAdvanceTimer=null,tournamentAdvanceOwner=null,tournamentAdvanceGeneration=0;
let tournamentDraft=null,tournamentPickerSlot=null,tournamentDeckQuery='',tournamentPickerSource='all';
let champions=null,championRole='opponent',championYear='all',championSeries='all',championAvailability='all';
let manualZoomDragging=false,manualZoomRenderQueued=false;
let deckHistoryContext=null,manualLogDialogOpen=false;
let screenshotIssue=null,screenshotIssueOwner=null;
let logCardReturnActive=false,logCardReturnContext=null;
let strongestWorker=null,strongestJob=null;
let draftTimer=null,draftOK=true,draftBaseline='',pendingEditorStart=null,reportCardId=null;
let displayPreferences=readDisplayPreferences(appLocalStorage()),detailsLoader=null,detailsError=null,detailsLoading=false;
applyDisplayPreferences(document,displayPreferences);
const playmat=createPlaymatController({doc:document,onChange:refreshDeckPlaymatEntry}),playmatLinks=createPlaymatStore();
let onlineMatScope='',onlineMatDeck=null,onlineMatGeneration=0;
dialog.addEventListener('close',()=>{if(!dialog.open)playmat.clearDeckCards(dialog);if(!returningToParent&&!dialog.open&&routeHistory?.state?.labOverlay)routeHistory.back();historyImportPreview=null;historyFileRequest=null;pendingPracticeStart=null;manualQrPending2713=null;playmat.apply();refreshDeckPlaymatEntry();});
let battleTrackCleanup=()=>{};
let manualUI=newBattleUI(),manualVisualCleanup=()=>{},aiPlayback=null,aiPlaybackBattle=null;
const allDecks=()=>[...saved.decks,...saved.friends,...environmentDecks,...starterDecks,...heroDecks,...rivalDecks,...characterDecks,...(randomOpponent?[randomOpponent]:[])],myDeck=()=>saved.decks.find(d=>d.id===saved.selected)||saved.decks[0];
const opponentDecks=()=>saved.friends;
let selectedFormat=null;
const matchFormat=()=>selectedFormat||deckFormat(myDeck());
const matchesFormat=d=>!!d&&deckFormat(d)===matchFormat();
const matchDeck=()=>matchesFormat(myDeck())?myDeck():saved.decks.find(matchesFormat);
const selectedOpponent=()=>[...opponentDecks(),randomOpponent].find(d=>matchesFormat(d)&&d.id===selectedOpp);
const simulationOpponents=base=>base?base.results.map(r=>r.opponent):allOpp?opponentDecks().filter(matchesFormat):[selectedOpponent()];
const extraCount=(deck,key)=>(deck?.[key]||[]).reduce((n,row)=>n+row.count,0);
const formatArtByScreen={
 editor:{original:'dm25ex2-028',advance:'dmd18-002b'},
 opponent:{original:'dm22rp1-OR1',advance:'dmx08-s01'},
 manual:{original:'dmrp05-s07',advance:'dmr04-v03'},
 spectate:{original:'dmrp15-km1',advance:'dmx07-v01'},
 auto:{original:'dmex13-km2',advance:'dmc68-001'}
};
function formatField(id,format,screen,locked=false){
 const artwork=formatArtByScreen[screen];
 return `<fieldset class="format-control" id="${id}" aria-describedby="${id}-note" ${locked?'disabled':''}>
  <legend>フォーマット</legend>
  <div class="format-options">${[ORIGINAL,ADVANCE].map(value=>`
   <button type="button" class="format-option" data-action="set-${id}" data-format="${value}" aria-pressed="${format===value}">
    <img class="format-art" src="assets/page-creatures/${artwork[value]}.jpg" alt="" width="386" height="540">
    <span class="format-caption"><span class="format-check" aria-hidden="true">✓</span>${value===ADVANCE?'アドバンス':'オリジナル'}</span>
   </button>`).join('')}
  </div>
  <small id="${id}-note" class="format-note">アドバンスの追加ゾーンは超次元のみ対応</small>
 </fieldset>`;
}
function selectFormatOption(id,format){
 if(format!==ORIGINAL&&format!==ADVANCE)return;
 if(id==='deck-format'){
  if(view!=='editor'||!edit||deckFormat(edit)===format)return;
  if(format===ORIGINAL&&extraDeckKeys.some(key=>extraCount(edit,key))){toast('追加ゾーンと対戦開始時カードを外してから切り替えてください');return;}
  edit.format=format;
  refreshEditor();
 }else if(id==='match-format'){
  if(view!=='battle'||saved.history.some(r=>r.id===comparisonId)||matchFormat()===format)return;
  selectedFormat=format;selectedOpp=null;allOpp=false;
  render();
 }
 $(`#${id} [data-format="${format}"]`)?.focus({preventScroll:true});
}
const sum=d=>(d?.cards||[]).reduce((s,r)=>s+r.count,0),fmt=n=>Number(n).toLocaleString('ja-JP'),pct=n=>(n*100).toFixed(1),date=d=>new Intl.DateTimeFormat('ja-JP',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}).format(new Date(d));
function newBattleUI(){return newManualUI(saved.playbackSpeed);}
let masterMenu=null,showAnnouncement=null,insightCount=null;
function publicTemplates(){return [...PRESETS,...BEGINNER_DECKS,...environmentDecks,...starterDecks]}
function startManagement(metrics){
 if(location.origin!=='https://duema-deck-lab.com'||!document.querySelector('meta[name="decklab-activity"]'))return;
 showAnnouncement=homeNotice();
 const basic=(kind,id)=>{
  if(id==='other')return 'その他の商品';
  if(kind==='deck')return publicTemplates().find(d=>d.id===id)?.name||id;
  if(kind==='legend')return CHARACTER_NAMES[id]||id;
  return registry?.get(id)?.name||id;
 };
 const resolveName=async()=>{
  await loadChallengeDecks();
  return (kind,id)=>kind==='legend'?([...heroDecks,...rivalDecks,...characterDecks].find(d=>d.hero?.id===id)?.hero?.name||basic(kind,id)):basic(kind,id);
 };
 resolveName.basic=basic;
 const waiting=async()=>{
  const data=await ensureOnlineClient().arena('status',{tab:'rooms'});
  const counts=data?.lobby?.counts;
  return Array.isArray(counts)?counts.filter(x=>x.mode==='random').length+'人':null;
 };
 let pending,started=false,previous;
 insightCount=tracking(false,metrics.allowed);
 trackRegistration=registrationGate(()=>insightCount);
 let opening=null;
 trackPlayableStart=game=>{
  if(!started){opening??=game;return}
  insightCount?.('player','start');
  insightCount?.('debut',game);
  insightCount?.('xStart');
 };
 function firstView(){
  if(started||!metrics.allowed()||document.hidden)return;
  started=true;
  document.removeEventListener('visibilitychange',firstView);
  insightCount?.('page','app');
  if(opening)trackPlayableStart(opening);
 }
 document.addEventListener('visibilitychange',firstView);
 function onAccess(master){
  if(master)opening=false;
  metrics.resolve(master);
  firstView();
  trackRegistration.access(accountState.user?.uid,master);
 }
 function sync(){
  const {phase,busy,user}=accountState;
  const who=busy==='logout'?null:user?.uid;
  if(busy==='logout'||busy==='login'){
   trackRegistration.reset();
   previous=undefined;
   metrics.pause();
  }else if(phase==='signed-out'&&previous!==null){
   previous=null;
   onAccess(false);
  }else if(who&&previous!==who){
   previous=who;
   metrics.pause();
  }
  if(masterMenu){void masterMenu.identity(who);return}
  if(!who||pending)return;
  pending=import('./master.js?v=17').then(({createMaster})=>{
   masterMenu=createMaster({diagnosticCounts,token:()=>accountClient.getIdToken(),waiting,resolveName,onAccess});
   sync();
  }).catch(()=>{pending=null});
 }
 syncMaster=sync;
 window.addEventListener('pagehide',()=>{void masterMenu?.identity(null)});
 window.addEventListener('pageshow',sync);
 window.addEventListener('online',sync);
}
let syncMaster=null,trackPlayableStart=null,trackRegistration=null;
function recordPublicTemplate(){
 if(!insightCount)return;
 try{
  const key=deckSignature(battle.decks[0]);
  const match=publicTemplates().find(d=>d.id&&deckSignature(d)===key);
  if(match)insightCount('deck',match.id);
  if(battle.challengeId)insightCount(battle.state.winner===0?'victory':'loss',battle.challengeId);
 }catch{/* Never block result saving. */}
}
function appLocalStorage(){try{return localStorage;}catch{return null;}}
function deckTagsHTML(deck){return `<div class="deck-tags">${normalizeDeckTags(deck.tags).map(tag=>`<button class="deck-tag" data-action="filter-deck-tag" data-tag="${esc(tag)}">${esc(tag)}</button>`).join('')}</div>`;}
function releaseBannerHTML(){return saved.seenRelease===APP_VERSION?'':`<div class="release-banner"><button class="details-link" data-action="release-notes">${icon('info',17)} v${APP_VERSION}の更新内容を見る</button><button class="icon-btn" data-action="release-notes-dismiss" aria-label="更新内容の案内を閉じる">${icon('close',18)}</button></div>`;}
function libraryHistory(){return `<h3 class="mt24">白凰・キラとCPUの改善</h3><p class="small mt8">白凰は進化元と守りに必要なブロッカーを残し、キラはターン終了時にアンタップするクリーチャーを攻撃に活かします。ブロッカーを考慮した攻撃順も改善しました。相手が考えている間も、一時停止やカードの確認を操作できます。</p><h3 class="mt24">全カード対応への進捗</h3><div class="support-progress mt16"><strong>対戦対応 ${fmt(battleCards.length)} / ${fmt(cards.length)} 種類</strong><progress max="${cards.length}" value="${battleCards.length}" aria-label="対戦対応カード数"></progress><p class="small">第${metadata.supportExpansion?.phase||0}段階：${metadata.supportExpansion?.newEffectCards||0}種類の効果対応カードを追加しました。カード一覧から検索してデッキに追加し、手動・CPU対戦に使えます。</p><div class="support-additions mt16">${battleCards.filter(c=>c.supportBatch==='phase-'+metadata.supportExpansion?.phase).map(c=>`<button class="btn sm" data-action="card-detail" data-id="${esc(c.id)}">${esc(c.name)}</button>`).join('')}</div><p class="source-note mt16">未対応 ${fmt(cards.length-battleCards.length)}種類。未対応の効果があるカードを能力なしとして対戦させることはありません。</p></div>`;}
function showReleaseNotes(){showDialog('今回の更新内容',`<span class="badge green">v${APP_VERSION}</span><h3 class="mt16">${esc(RELEASE_NOTES.title)}</h3><ul class="release-note-list">${RELEASE_NOTES.items.map(text=>`<li>${esc(text)}</li>`).join('')}</ul>${RELEASE_NOTES.addedCardIds.length?`<h3>追加カード</h3><div class="row wrap mt8">${RELEASE_NOTES.addedCardIds.map(id=>`<button class="btn" data-action="card-detail" data-id="${esc(id)}">${esc(card(id)?.name||id)}</button>`).join('')}</div>`:''}`,`<button class="btn primary" data-action="release-notes-seen">確認しました</button>`);}
function rememberMatchSetup(deck,opponent,options={}){const next=lastMatchSetup({deck,opponent,mode,first,count,practice,allOpp,...options});if(next){saved.lastMatch=next;persist();}}
function showLastMatch(){
 const last=resolveLastMatch(saved,validateDeck);if(!last){toast('前回使った自分のデッキがありません。デッキを選び直してください');return;}
 showDialog('前回の条件で対戦',`<div class="stack"><h3>${esc({manual:'CPUと対戦',spectate:'CPU同士を観戦',auto:'自動シミュレーション'}[last.setup.mode])}</h3><p>自分：${esc(deckTitle(last.deck))}<br>相手：${esc(last.setup.allOpp?'登録した相手すべて':deckTitle(last.opponent)||'未選択')}</p><p class="small">先攻・後攻：${esc({random:last.setup.mode==='auto'?'交互に入れ替え':'ランダム',first:'先攻',second:'後攻'}[last.setup.first])}${last.setup.mode==='auto'?' · '+fmt(last.setup.count)+'戦'+(last.setup.allOpp?'ずつ':''):''}</p><p class="small">デッキは現在の保存内容を使います。削除された相手は前回の構成を使います。次の画面で変更できます。</p>${battle?.state.winner===null?'<p class="notice">中断中の対戦があります。条件を呼び出しても、今の対戦は残ります。</p>':''}${last.error?`<p class="notice">${esc(last.error)}。対戦準備画面で選び直せます。</p>`:''}</div>`,`<button class="btn" data-action="close-dialog">閉じる</button><button class="btn" data-action="prepare-last-match">対戦準備へ</button>${canReplayCPU(last)?'<button class="btn primary" data-action="lab-again">すぐ対戦</button>':''}`);
}
function prepareLastMatch(){
 const last=resolveLastMatch(saved,validateDeck);if(!last){toast('前回の条件を読み込めませんでした');return;}
 saved.selected=last.deck.id;selectedFormat=deckFormat(last.deck);mode=last.setup.mode;first=last.setup.first;count=last.setup.count;practice=last.setup.practice;allOpp=mode==='auto'&&last.setup.allOpp;comparisonId=null;matchOptionsOpen=true;
 if(last.opponent){const friend=saved.friends.find(d=>d.id===last.opponent.id);if(friend)selectedOpp=friend.id;else{randomOpponent=clone(last.opponent);selectedOpp=randomOpponent.id;}}else selectedOpp=null;
 persist();closeDialog();aiPlayback?.suspend();view='battle';render();window.scrollTo(0,0);
}
function openLogCard(id,index){
 if(!battle||view!=='manual'||!Number.isSafeInteger(index))return;const refs=logCardReferences(battle.state,index,{spectator:!!battle.spectator});if(!refs.ids.includes(id))return;
 logCardReturnContext={owner:battle,modal:manualLogDialogOpen&&dialog.open,filter:manualUI.logFilter,limit:manualUI.logLimit,top:manualLogDialogOpen?$('#dialog .dialog-content')?.scrollTop||0:$('.manual-side .manual-log-events')?.scrollTop||0,index,id};
 showCard(id,{returnToLog:true});
}
function returnToManualLog(){
 const c=logCardReturnContext;logCardReturnActive=false;logCardReturnContext=null;if(!c||c.owner!==battle||view!=='manual'){closeDialog();return;}
 manualUI.logFilter=c.filter;manualUI.logLimit=c.limit;
 if(c.modal){showManualLog();const content=$('#dialog .dialog-content');if(content)content.scrollTop=c.top;}
 else{dialog.close();manualUI.logOpen=true;render();const events=$('.manual-side .manual-log-events');if(events)events.scrollTop=c.top;aiPlayback?.start();syncTournamentAutoAdvance();}
 const scope=c.modal?'#dialog':'.manual-side';document.querySelector(`${scope} [data-action="manual-log-card"][data-log-index="${c.index}"]`)?.focus?.({preventScroll:true});
}
function persist(){try{localStorage.setItem(key,JSON.stringify(saved));storageOK=true;}catch{storageOK=false;toast('端末の保存容量が不足しています。デッキを書き出してください');}}
function flushEditorDraft(){
 clearTimeout(draftTimer);if(!edit)return true;const signature=JSON.stringify([edit,editRole,editorReturnView,editTab]);if(signature===draftBaseline)return draftOK;
 draftOK=writeEditorDraft(appLocalStorage(),{deck:edit,role:editRole,returnView:editorReturnView,tab:editTab});if(draftOK)draftBaseline=signature;
 const label=$('[data-draft-status]');if(label)label.textContent=draftOK?'下書きをこの端末に自動保存':'下書きを保存できませんでした。編集を閉じないでください';return draftOK;
}
function resumeEditorDraft(){
 const draft=readEditorDraft(appLocalStorage(),registry);if(!draft){toast('再開できる下書きがありません');return;}
 clearTimeout(draftTimer);edit=clone(draft.deck);editRole=draft.role;editorReturnView=['decks','deck','battle'].includes(draft.returnView)?draft.returnView:'decks';editTab=['deck','cards'].includes(draft.tab)?draft.tab:'deck';editHistory=[];draftBaseline='';pendingEditorStart=null;deckQuery='';query='';civ='';costFilter='';typeFilter='';finderScope='all';page=0;clearPhoto();closeDialog();view='editor';render();window.scrollTo(0,0);
}
function deckSaveStatusHTML(d){
 const role=saved.decks.some(x=>x.id===d.id)?'mine':saved.friends.some(x=>x.id===d.id)?'opponent':null;if(!role)return '';
 const status=deckAccountStatus(d,role,accountState,{localOK:storageOK});return `<span class="deck-save-status ${status.kind}" title="${esc(status.note)}">${esc(status.text)}</span>`;
}
// Only the editor uses these facets. Build both in a single pass on first use.
function refreshCardFilters(){
 const types=new Set(),costs=new Set();
 for(const c of cards)for(const face of cardFaces(c)){
  if(face.typeText)types.add(face.typeText);
  if(Number.isSafeInteger(face.cost))costs.add(face.cost);
 }
 cardTypes=[...types].sort((a,b)=>a.localeCompare(b,'ja'));
 cardCosts=[...costs].sort((a,b)=>a-b);
}
function ensureDetailsForView(){
 if(!detailsLoader||detailsLoader.loaded)return true;
 shell(`<section class="panel details-loading" role="status"><h2>${detailsError?'カード情報を読み込めませんでした':'カード情報を読み込み中…'}</h2><p class="small mt8">${detailsError?'通信を確認して、もう一度お試しください。':'カードの能力・文明・コストを準備しています。'}</p>${detailsError?'<button class="btn primary mt16" data-action="details-retry">再試行</button>':''}<button class="btn mt16" data-action="nav" data-view="home">ホームへ</button></section>`);
 if(!detailsLoading&&!detailsError){detailsLoading=true;detailsLoader.load().then(()=>{detailsLoading=false;render();}).catch(e=>{detailsLoading=false;detailsError=e;render();});}return false;
}
let detailsDialogToken=null;
async function showDetailsForCard(id,options){
 showDialog('カード情報を読み込み中','<p role="status">カードの能力を準備しています。</p>');const token=detailsDialogToken={};logCardReturnActive=!!options?.returnToLog;
 try{await detailsLoader.load();if(detailsDialogToken===token&&dialog.open)showCard(id,options);}catch{if(detailsDialogToken!==token||!dialog.open)return;showDialog('カード情報を読み込めませんでした','<p>通信を確認して、もう一度お試しください。</p>',`<button class="btn primary" data-action="card-detail" data-id="${esc(id)}" ${options?.artId?`data-art-id="${esc(options.artId)}"`: ''}>再試行</button>`);logCardReturnActive=!!options?.returnToLog;}
}

async function showDetailsThenAbout(){showDialog('カード情報を読み込み中','<p role="status">対応状況を準備しています。</p>');const token=detailsDialogToken={};try{await detailsLoader.load();if(detailsDialogToken===token&&dialog.open)showAbout();}catch{if(detailsDialogToken===token&&dialog.open)showDialog('カード情報を読み込めませんでした','<p>通信を確認してください。</p>','<button class="btn" data-action="about">再試行</button>');}}
function displayProfile(){return view==='manual'&&(manualUI.mobile||manualUI.landscape)||window.matchMedia?.('(max-width: 850px)').matches||window.matchMedia?.(PHONE_LANDSCAPE_QUERY).matches?'mobile':'desktop';}
function deckMat(d){return d?.id?` data-deck-mat-id="${esc(d.id)}"`:'';}
function refreshDeckPlaymatEntry(){
 if(root.querySelector('[data-deck-mat-id]'))playmat.mountDeckCards(root);
 if(dialog.open&&dialog.querySelector('[data-deck-mat-id]'))playmat.mountDeckCards(dialog);
 const entry=root.querySelector('[data-deck-playmat-entry]');if(!entry||view!=='editor'||!edit)return;const template=document.createElement('template');template.innerHTML=playmat.deckEntryHTML(edit.name);entry.innerHTML=template.content.firstElementChild.innerHTML;}
function bindPlaymatDecks(own=null,opponent=null){void playmat.setDecks(own,opponent).catch(()=>{});}
function syncPlaymatDecks(){
 if(view==='editor'&&edit){bindPlaymatDecks(edit.id);return;}
 if(view==='manual'&&battle){bindPlaymatDecks(battle.decks[0]?.id,battle.decks[1]?.id);return;}
 const room=view==='online'&&onlineState.room,who=accountState.user?.uid;
 if(room?.game&&who){const scope=JSON.stringify([who,room.code]);if(scope!==onlineMatScope){onlineMatScope=scope;onlineMatDeck=null;const generation=++onlineMatGeneration;void playmatLinks.read('room:'+scope).then(v=>{if(generation===onlineMatGeneration&&onlineMatScope===scope){onlineMatDeck=typeof v?.deckId==='string'?v.deckId:null;if(view==='online'&&onlineState.room?.code===room.code)bindPlaymatDecks(onlineMatDeck);}}).catch(()=>{});}bindPlaymatDecks(onlineMatDeck);return;}
 bindPlaymatDecks();
}
async function rememberOnlinePlaymat(room,deck,who){if(!who||who!==accountState.user?.uid||!room?.code||room.seat<0)return;const scope=JSON.stringify([who,room.code]);try{await playmatLinks.write({deckId:deck.id},'room:'+scope);if(who!==accountState.user?.uid||onlineState.room?.code!==room.code)return;onlineMatGeneration++;onlineMatScope=scope;onlineMatDeck=deck.id;if(view==='online'&&onlineState.room?.code===room.code)bindPlaymatDecks(deck.id);}catch{toast('対戦は開始済みですが、このルームのプレイマット設定を保存できませんでした。');}}
async function showDeckPlaymatSettings(){if(view!=='editor'||!edit)return;const id=edit.id;await playmat.setDecks(id);if(view!=='editor'||edit?.id!==id)return;showDialog('このデッキのプレイマット',playmat.html({deckName:edit.name}),'<button class="btn primary" data-action="close-dialog">デッキ編集に戻る</button>');playmat.mount(dialog.querySelector('[data-playmat-settings]'));}

function showDisplaySettings(){
 const zoom=readBattleZoom(appLocalStorage(),displayProfile());
 showDialog('表示設定',`<div class="display-settings">${battleThemeSettingsHTML(displayPreferences)}<label>カードサイズ（この端末の${displayProfile()==='mobile'?'スマホ':'PC'}表示）<select class="field" data-preference="cards"><option value="${zoom.percent}" selected>${zoom.percent}%（現在）</option>${[60,80,100,120,140,160,200].filter(n=>n!==zoom.percent).map(n=>`<option value="${n}">${n}%</option>`).join('')}</select></label><p class="small">対戦の場と手札のカードを調整します。盤面の拡大ボタンでも細かく変更できます。</p><label>文字サイズ<select class="field" data-preference="textSize">${[['normal','標準'],['large','大きい'],['largest','さらに大きい']].map(([id,label])=>`<option value="${id}" ${displayPreferences.textSize===id?'selected':''}>${label}</option>`).join('')}</select></label><label>演出<select class="field" data-preference="motion">${[['system','端末の設定に合わせる'],['full','通常'],['reduced','短縮（控えめ）'],['light','スキップ（軽量・背景効果も省略）']].map(([id,label])=>`<option value="${id}" ${displayPreferences.motion===id?'selected':''}>${label}</option>`).join('')}</select></label><p class="small">表示設定はこの端末に記憶します。対戦の速さは対戦画面の速さボタンで変更できます。</p><p class="notice" role="status" data-display-status>この文字の大きさで表示します。</p></div>`,`<button class="btn primary" data-action="display-settings-done">設定を閉じる</button>`);
}
function updateDisplaySetting(el){
 const name=el.dataset.preference;
 if(name==='cards'){const percent=Number(el.value);if(!Number.isFinite(percent)||percent<10||percent>200)return;if(!saveBattleZoom(appLocalStorage(),{profile:displayProfile(),percent,mode:'manual'})){el.value=String(readBattleZoom(appLocalStorage(),displayProfile()).percent);toast('カードサイズを保存できませんでした');return;}manualUI.zoom=null;render();}
 else if(name==='textSize'||name==='motion'||name==='battleTheme'){const value={...displayPreferences,[name]:el.value};if(!saveDisplayPreferences(appLocalStorage(),value)){if(name!=='battleTheme')el.value=displayPreferences[name];toast('表示設定を保存できませんでした');if(name==='battleTheme')for(const radio of dialog.querySelectorAll('[data-preference="battleTheme"]'))radio.checked=radio.value===displayPreferences.battleTheme;return;}displayPreferences=readDisplayPreferences(appLocalStorage());applyDisplayPreferences(document,displayPreferences);applyTextSize(root,displayPreferences.textSize);applyTextSize(dialog,displayPreferences.textSize);}
 const status=$('[data-display-status]');if(status)status.textContent=name==='battleTheme'?'対戦画面の色をこの端末に保存しました。':'設定をこの端末に保存しました。';
}
function toast(text){$('#toast').classList.remove('honor-unlock','honor-prism','honor-best');$('#toast').textContent=text;$('#toast').classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('#toast').classList.remove('show'),3500);}
function showDialog(title,html,footer=''){libraryModal=null;libraryRequest++;historyImportPreview=null;historyFileRequest=null;pendingPracticeStart=null;playmat.apply();onlineDialog=null;onlineResignConfirmation=null;logCardReturnActive=false;dialog.classList?.remove('screenshot-report-dialog');detailsDialogToken=null;manualLogDialogOpen=false;cancelTournamentAutoAdvance();aiPlayback?.suspend();starterPickerRole=null;environmentPickerRole=null;dialog.innerHTML=`<div class="dialog-head"><h2>${esc(title)}</h2><button class="icon-btn" data-action="close-dialog" aria-label="閉じる">${icon('close')}</button></div><div class="dialog-content">${html}</div>${footer?`<div class="dialog-actions">${footer}</div>`:''}`;if(!dialog.open){dialog.showModal();pushOverlay();}playmat.mountDeckCards(dialog);applyTextSize(dialog,displayPreferences.textSize);}
function closeDialog(){libraryModal=null;libraryRequest++;historyImportPreview=null;historyFileRequest=null;pendingPracticeStart=null;manualQrPending2713=null;artworkPicker=null;if(logCardReturnActive){returnToManualLog();return;}const clearOnline=!!(onlineDialog||onlineResignConfirmation);onlineDialog=null;onlineResignConfirmation=null;detailsDialogToken=null;manualLogDialogOpen=false;accountDialog=null;accountImportPreview=null;deckDeletion=null;starterPickerRole=null;environmentPickerRole=null;dialog.close();if(clearOnline)dialog.innerHTML='';aiPlayback?.start();syncTournamentAutoAdvance();}
function navItem(v,label){return `<button class="nav-btn ${view===v||(view==='deck'&&v==='decks'||view==='editor'&&v===(editRole==='opponent'?'battle':'decks'))||(v==='analysis'&&view==='replay')||(v==='battle'&&['manual','online','challenge'].includes(view))?'active':''}" data-action="nav" data-view="${v}">${icon(v)}<span>${label}</span></button>`;}
// Never put decks, room codes or battle state into browser history.
const routeHistory=typeof window.history?.pushState==='function'?window.history:null;
const routePages=new Map();
let currentPage=null,routeSerial=Date.now(),restoringPage=false,returningToParent=false;
const onlineInProgress=()=>view==='online'&&(['playing','waiting','matching'].includes(onlineState.room?.phase)||!!arena?.state.data?.waiting);
function leaveOnlineBlocked(){
 if(!onlineInProgress())return false;
 const msg=onlineState.room?.phase==='playing'?'対戦は進行します。':'対戦待ちは続きます。';
 return window.confirm?.('オンライン対戦の画面を離れますか？ '+msg)===false;
}
function routeName(){
 return view+(view==='challenge'?':'+(legendStages?'stages':challengeGroup):
  view==='deck'?':'+deckViewId:view==='battle'?':'+mode:view==='analysis'&&readingRun?':'+activeRun?.id:'');
}
function capturePage(){
 if(!currentPage||currentPage.key!==routeName())return;
 Object.assign(currentPage,{y:window.scrollY||0,deckViewId,deckReturnView,mode,challengeGroup,legendStages,
  homeTag,homeOrder,homeQuery,folderFilter,deckQuery,deckDisplay,deckSort,editTab,finderScope,query,civ,costFilter,typeFilter,
  page,catalogueSort,offlineCategory,offlineEvent,filters:{...pageLibrary.filters},layout:pageLibrary.layout,
  librarySort:pageLibrary.sort,optionsOpen:pageLibrary.optionsOpen,matchOptionsOpen,
  run:readingRun?activeRun?.id:null,expanded:[...root.querySelectorAll('details[data-fold][open]')].map(x=>x.dataset.fold)});
}
function rememberRoute(){
 if(!routeHistory||restoringPage||currentPage?.key===routeName())return;
 const before=currentPage,prev=before&&routePages.get(before.parent);
 if(before&&!returningToParent){
  before.y=window.scrollY||0;
  before.expanded=[...root.querySelectorAll('details[data-fold][open]')].map(x=>x.dataset.fold);
 }
 if(prev?.key===routeName()&&['manual','editor','replay'].includes(before.view)){
  if(!returningToParent){
   returningToParent=true;
   routeHistory.go(routeHistory.state?.labOverlay?-2:-1);
  }
  return;
 }
 currentPage={id:++routeSerial,key:routeName(),view,parent:before?.id,y:0};
 routePages.set(currentPage.id,currentPage);
 if(routePages.size>150)routePages.delete(routePages.keys().next().value);
 routeHistory[!before||routeHistory.state?.labOverlay?'replaceState':'pushState']({labPage:currentPage.id},'');
 capturePage();
}
function askToLeaveBattle(){
 if(battle?.endurance){
  checkpointEndurance();
  if(!manualUI.endurance?.error)showDialog('連勝チャレンジを中断しますか？','<p>ここまでの進行を保存しました。同じデッキで再開できます。</p>','<button class="btn" data-action="close-dialog">対戦を続ける</button><button class="btn primary" data-action="end-battle">中断する</button>');
 }
 else showDialog(battle?.spectator?'観戦を終了しますか？':'対戦を終了しますか？',battle?.tournamentId?'<p class="small">途中経過を保存してトーナメント表へ戻ります。</p>':'<p class="small">現在の対戦は保存されません。</p>',`<button class="btn" data-action="close-dialog">${battle?.spectator?'観戦を続ける':'対戦を続ける'}</button><button class="btn primary" data-action="end-battle">終了する</button>`);
}
// Keep a small, tab-local trail if the browser discards the app while the guide is open.
// Only store the display state built by capturePage, never decks, dialogs or games.
const returnTrailKey='deck-lab.return-trails.v1';
const returnViews=new Set(['home','decks','deck','duel','offline','challenge','records','history','account','strongest','endurance','battle','tournament','beginner','practice','analysis']);
function saveReturnTrail(){
 if(!currentPage||routeHistory?.state?.labPage!==currentPage.id||!returnViews.has(view)||battle||edit)return;
 try{
  capturePage();
  const trail=[];
  for(let row=currentPage;row&&returnViews.has(row.view)&&trail.length<40;row=routePages.get(row.parent)){
   trail.push(row);
  }
  const old=JSON.parse(sessionStorage.getItem(returnTrailKey)||'[]');
  const recent=Array.isArray(old)?old.filter(t=>t?.[0]?.id!==currentPage.id).slice(0,3):[];
  sessionStorage.setItem(returnTrailKey,JSON.stringify([trail,...recent]));
 }catch{/* Storage may be unavailable. In-memory history still works. */}
}
async function restoreReturnTrail(){
 const id=routeHistory?.state?.labPage;
 if(!id||location.hash||updateResumeRecovery||edit||battle||view==='online')return false;
 try{
  const trails=JSON.parse(sessionStorage.getItem(returnTrailKey)||'[]');
  const trail=trails.find(t=>t?.[0]?.id===id);
  if(!Array.isArray(trail)||trail.length>40||!trail.every((row,i)=>
    Number.isSafeInteger(row?.id)&&returnViews.has(row.view)&&typeof row.key==='string'&&
    Number.isFinite(row.y)&&Array.isArray(row.expanded)&&
    (!i||trail[i-1].parent===row.id&&row.id<trail[i-1].id)))return false;
  const target=trail[0];
  if(trail.some(row=>row.view==='challenge'))await loadChallengeDecks();
  if(trail.some(row=>row.view==='deck'))await detailsLoader.load();
  if(routeHistory.state?.labPage!==id)return false;
  for(const row of trail)routePages.set(row.id,row);
  routeSerial=Math.max(routeSerial,id);
  restorePage(target);
  return true;
 }catch{
  currentPage=null;routePages.clear();view='home';
  return false;
 }
}
function pushOverlay(){
 if(routeHistory&&currentPage&&!routeHistory.state?.labOverlay)
   routeHistory.pushState({labPage:currentPage.id,labOverlay:true},'');
}
function goOneBack(){
 if(!routeHistory||!currentPage?.parent||!routePages.has(currentPage.parent))return false;
 routeHistory.back();return true;
}
function restorePage(target){
 clearTimeout(battleTimer);clearInterval(replayTimer);replayTimer=null;aiPlayback?.suspend();
 view=target.view;
 ({deckViewId,deckReturnView,mode,challengeGroup,legendStages,homeTag,homeOrder,homeQuery,folderFilter,
   deckQuery,deckDisplay,deckSort,editTab,finderScope,query,civ,costFilter,typeFilter,page,catalogueSort,offlineCategory,offlineEvent}=target);
 Object.assign(pageLibrary,{filters:{...target.filters},layout:target.layout,sort:target.librarySort,optionsOpen:target.optionsOpen});
 matchOptionsOpen=target.matchOptionsOpen;
 if(view==='analysis'){activeRun=saved.history.find(r=>r.id===target.run)||activeRun;readingRun=!!target.run;}
 if(view==='editor'&&!edit)view='decks';
 if(view==='deck'&&!saved.decks.some(x=>x.id===deckViewId))view='decks';
 if(view==='manual'&&!battle||view==='replay'&&!replayData)view='duel';
 if(target.view!==view)Object.assign(target,{view,key:routeName(),y:0});
 currentPage=target;restoringPage=true;
 try{
  onlineClient?.setActive(view==='online'&&!arena?.state.open);
  if(view==='online')void initOnline();
  if(view==='account')void initAccount();
  render();
  for(const x of root.querySelectorAll('details[data-fold]'))x.open=target.expanded?.includes(x.dataset.fold)??x.open;
  if(view==='manual')scheduleAI();
 }finally{restoringPage=false;}
 const top=target.y||0;
 window.requestAnimationFrame(()=>{if(currentPage!==target)return;
  window.scrollTo(0,top);
  // A lazy list may finish laying out one frame later. Never override a manual scroll.
  const applied=window.scrollY;
  if(applied<top)window.requestAnimationFrame(()=>{
   if(currentPage===target&&window.scrollY===applied&&!dialog.open)window.scrollTo(0,top);
  });});
}
if(routeHistory){
 routeHistory.scrollRestoration='manual';
 window.addEventListener('pageshow',event=>{
  if(event.persisted&&currentPage)window.scrollTo(0,currentPage.y);
 });
 window.addEventListener('scroll',()=>{if(currentPage&&!dialog.open)currentPage.y=window.scrollY;},{passive:true});
 window.addEventListener('click',capturePage,true);
 window.addEventListener('change',()=>queueMicrotask(capturePage));
 window.addEventListener('popstate',event=>{
  returningToParent=false;
  const target=routePages.get(event.state?.labPage);
  if(!currentPage)return;
  const stay=()=>routeHistory.pushState({labPage:currentPage.id},'');
  if(dialog.open){closeDialog();if(target!==currentPage)stay();return;}
  if(!target||target===currentPage){
   if(event.state?.labOverlay)routeHistory.back();
   return;
  }
  if(view==='manual'&&battle&&!gameFinished(battle.state)){
   stay();askToLeaveBattle();return;
  }
  if(leaveOnlineBlocked()){stay();return;}
  if(view==='editor'&&edit){
   if(!flushEditorDraft()){stay();toast('下書きを保存できません。編集中の画面を残しました');return;}
   edit=null;photo=null;editRole='mine';
  }
  restorePage(target);
 });
}
function navigationParent(){if(view==='challenge'&&!legendStages)return 'challenge';return view==='deck'?deckReturnView:view==='editor'?editorReturnView:({home:'home',decks:'home',duel:'home',records:'home',account:'home',battle:'duel',challenge:'duel',endurance:'duel',offline:'duel',strongest:'duel',tournament:'duel',online:'duel',analysis:'records',history:'records',replay:replayParent(),manual:'battle',beginner:'duel',practice:'battle'}[view]||'home');}
function navigationTitle(){return ({home:'デュエマデッキラボ',decks:'マイデッキ',duel:'対戦する',records:'戦績・分析',account:'アカウント',battle:mode==='spectate'?'CPU同士を観戦':mode==='manual'?'CPUと対戦':'自動シミュレーション',editor:'デッキを編集',deck:'デッキの内容',challenge:'レジェンドデュエル',endurance:'連勝チャレンジ',offline:'大会・新弾デッキ',strongest:'最強CPU戦',tournament:'トーナメント',online:'オンライン対戦',analysis:'自動対戦の分析',history:'自動対戦の履歴',manual:'対戦中',beginner:'チュートリアル',practice:'盤面から練習',replay:'対戦リプレイ'}[view]||'デッキラボ');}
// Official card art stays unmirrored; the illustration moves to the side its face suits.
const PAGE_THEMES={decks:'collection',deck:'collection',editor:'collection',duel:'duel',battle:'battle',records:'records',analysis:'records',history:'history',account:'account',tournament:'tournament',challenge:'challenge',endurance:'battle',offline:'battle',strongest:'battle',online:'online',manual:'battle',beginner:'battle',practice:'battle',replay:'records'};
const PAGE_CREATURES={
 endurance:{id:'dm06-s08',crop:'60 150 480 360',side:'right'},
 offline:{id:'dm26rp4-011',folder:'card-previews',crop:'65 130 530 300',side:'right'},
 duel:{id:'dm23rp4-OR2',crop:'95 150 450 390',side:'right'},
 collection:{id:'dmr21-l01',crop:'30 155 450 390',side:'right'},
 battle:{id:'dmc27-004',crop:'100 145 500 410',side:'right'},
 records:{id:'dmr22-l03',crop:'110 145 465 375',side:'right'},
 history:{id:'dm23ex2-017',crop:'85 140 500 400',side:'right'},
 account:{id:'dm06-s08',crop:'85 210 320 340',side:'right'},
 tournament:{id:'dmr21-l02',crop:'65 145 520 375',side:'right'},
 challenge:{id:'dm14-s05',crop:'65 140 530 415',side:'right'},
 online:{id:'dm23ex2-017',crop:'85 140 500 400',side:'right'},
 strongest:{id:'dmrp15-km1',crop:'5 105 620 390',side:'right'},
 manualMenu:{id:'dmr19-l02',crop:'60 130 520 230',side:'right'},
 analysisMenu:{id:'dm15-s01',crop:'90 135 500 420',side:'right'}
};
function pageCreatureArt(theme,kind='page-creature-art'){const c=PAGE_CREATURES[theme];return c?`<svg class="${kind}" viewBox="${c.crop}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><image href="assets/${c.folder||'page-creatures'}/${c.id}.jpg" width="650" height="909"/></svg>`:'';}
let matchEffects;
function activateDuelAudio(){if(view==='manual'||view==='online')unlockDuelSound(appLocalStorage());}
window.addEventListener?.('pointerdown',activateDuelAudio,{passive:true});
window.addEventListener?.('keydown',activateDuelAudio);
function shell(html){
 const folds=currentPage&&currentPage.key===routeName()&&!restoringPage?[...root.querySelectorAll('details[data-fold][open]')].map(x=>x.dataset.fold):[];
 stopOnlineClocks?.();stopOnlineClocks=null;
 rememberRoute();if(arena)updateArenaBanner();if(view!=='analysis')readingRun=false;battleTrackCleanup();battleTrackCleanup=()=>{};syncPlaymatDecks();if(view!=='online')onlineActionScope=null;if(!strongestContextDeck()&&(strongestWorker||strongestJob&&['pending','building'].includes(strongestJob.status)))stopStrongestWorker();applyDisplayPreferences(document,displayPreferences);if(view!=='manual')cancelTournamentAutoAdvance();const pageTheme=PAGE_THEMES[view]||'home',pageArt=view==='strongest'?'strongest':view==='battle'&&mode==='manual'?'manualMenu':view==='battle'&&mode==='spectate'?'analysisMenu':pageTheme,board=view==='manual'||view==='replay'||view==='online'&&!!onlineState.room?.game;document.body.classList.toggle('lab-app',true);document.body.setAttribute?.('data-screen',view);document.body.classList.toggle('lab-screen',view!=='home'&&!board);for(const theme of ['home',...Object.keys(PAGE_CREATURES)])document.body.classList.toggle('theme-'+theme,pageTheme===theme);if(view!=='home'&&!board&&PAGE_CREATURES[pageArt])html=html.replace(/<div class="page-head(?=[\s"])([^"]*)">/,(_,classes)=>`<div class="page-head${classes} creature-head art-${PAGE_CREATURES[pageArt].side}">`+pageCreatureArt(pageArt));manualVisualCleanup();manualVisualCleanup=()=>{};document.body.classList.toggle('expanded-playing',!tabletopView&&(view==='manual'||view==='online'&&!!onlineState.room?.game));document.body.classList.toggle('guide-playing',guideView&&(view==='manual'||view==='online'&&!!onlineState.room?.game));document.body.classList.toggle('tabletop-playing',tabletopView&&(view==='manual'||view==='online'&&!!onlineState.room?.game));document.body.classList.toggle('home-screen',view==='home');document.body.classList.toggle('manual-playing',view==='manual');document.body.classList.toggle('beginner-playing',view==='manual'&&!!battle?.practiceScenario?.beginner);document.body.classList.toggle('manual-spectating',view==='manual'&&!!battle?.spectator);document.body.classList.toggle('online-playing',view==='online'&&!!onlineState.room?.game);root.innerHTML=`<header class="app-header site-header"><div class="site-header-inner">${view==='home'&&!currentPage?.parent?'<img class="site-logo" src="assets/home-card-back.jpg" width="500" height="687" alt="">':`<button class="icon-btn site-back" data-action="${view==='manual'?'leave-battle':'nav'}" data-view="${esc(navigationParent())}" aria-label="前の画面に戻る">${icon('back',21)}</button>`}<span class="site-title">${esc(navigationTitle())}</span>${view==='editor'&&edit?editorProgress():''}<div class="site-header-actions">${view!=='home'?`<button class="icon-btn" data-action="nav" data-view="home" aria-label="ホームへ">${icon('home',20)}</button>`:''}<button class="site-menu-button" data-action="app-menu" aria-label="メニューを開く">${icon('menu',21)}<span>メニュー</span></button></div></div>${board||view==='analysis'&&!readingRun?'':`<div id="simulation-strip">${simulationStrip()}</div>`}</header><div class="app-shell site-shell"><main class="main ${view==='battle'?'match-page':view==='manual'?'manual-page':''}" id="main">${!storageOK?'<div class="data-warning">保存できませんでした。デッキを書き出して保管してください。</div>':''}${html}</main></div>`;
 if(board&&view!=='replay'){
  // The full-screen board hides the site header. Reuse its guarded back control.
  const rail=root.querySelector?.('.tabletop-status'),back=root.querySelector?.('.site-back');
  if(rail&&back){back.classList.add('board-back');rail.prepend(back);}
 }
 playmat.mountDeckCards(root);
 const currentGame=view==='manual'?battle?.state:view==='online'?onlineState.room?.game:null;
 const mySeat=view==='online'?onlineState.room?.seat:0;
 document.body.setAttribute?.('data-initiative',currentGame&&Number.isInteger(currentGame.active)?currentGame.active===mySeat?'self':'rival':'');
 if(root.ownerDocument&&typeof createMatchEffects==='function'){
  matchEffects??=createMatchEffects();
  const remote=view==='online';
  observeDuelFeedback(remote?onlineState.room?.code:battle,currentGame,remote?onlineState.room:null,appLocalStorage());
  matchEffects(root,remote?onlineState.room?.code:battle,currentGame,{
   avatars:()=>remote?roomAvatars(onlineState.room,activeProfile()):battle?.spectator?null:[activeProfile(),{icon:'king'}],
   online:remote,spectator:!remote&&!!battle?.spectator,revision:remote?onlineState.room?.revision:0,seat:mySeat,lookup:battleCard,
   event:remote&&onlineState.feedback?.revision===onlineState.room?.revision?
    onlineState.feedback?.items?.findLast(x=>x.action):null,
   streak:!remote&&!!battle?.enduranceResult?.record,skip:restoringPage||!!(!remote&&battle?.practiceScenario)
  });
 }
 if(folds.length)for(const x of root.querySelectorAll('details[data-fold]'))if(folds.includes(x.dataset.fold))x.open=true;
 if(routeHistory&&!restoringPage)capturePage();
}
function routeCard({title,note,iconName='decks',action='nav',target='',primary=false,creature=''}){return `<button class="route-card ${primary?'route-primary':''} ${creature?'has-creature art-'+PAGE_CREATURES[creature].side:''}" data-action="${action}" ${target?`data-${action==='prepare-match'?'mode':'view'}="${esc(target)}"`:''}>${creature?pageCreatureArt(creature,'route-creature-art'):''}<span class="route-icon">${icon(iconName,25)}</span><span class="route-copy"><strong>${title==='自動シミュレーション'?'自動<span class="route-nowrap">シミュレーション</span>':esc(title)}</strong><small>${esc(note)}</small></span><span class="route-arrow" aria-hidden="true">${icon('chevron',17)}</span></button>`;}
// Crop the approved art sprite in SVG; labels remain real text for zoom and accessibility.
function homeCard({title,note,iconName,target,art,window}){return `<button class="home-card home-card--${art}" data-action="nav" data-view="${target}"><svg class="home-card-art" viewBox="${window}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><image href="assets/home-creatures.webp" width="941" height="1672"/></svg><span class="home-card-copy"><span class="home-card-icon" aria-hidden="true">${icon(iconName,25)}</span><strong>${esc(title)}</strong><small>${esc(note)}</small></span></button>`;}
// Keep the server-rendered introduction when the home screen replaces the splash.
const homeIntro=document.querySelector('.home-intro')?.outerHTML||'';
function guidePage(path){
 const loc=globalThis.location;
 if(loc?.origin==='https://duema-deck-lab.com')return path;
 if(loc?.origin==='https://atsushisora.github.io')return 'https://duema-deck-lab.com'+path;
 if(['localhost','127.0.0.1'].includes(loc?.hostname))return 'http://127.0.0.1:4174'+(path==='/guide/'?'/':path);
 return '';
}
function cardReportLink(c,printing){
 const url=guidePage('/contact/#card-report');
 if(!url)return '';
 const fields=c?'&card='+encodeURIComponent(c.name)+'&number='+encodeURIComponent(printing||c.id):'';
 const home=view==='home';
 const label=c?'このカードの不具合を報告':'カードの不具合を報告';
 return `<a class="card-report-link" href="${esc(url+'?version='+APP_VERSION+fields)}" target="_blank" rel="noopener noreferrer">${home?icon('issue',26):''}<span>${label}</span>${home?icon('chevron',16):'<span aria-hidden="true">↗</span>'}</a>`;
}
// Only the same-origin form can receive a draft. Never put user text or logs in a URL.
function canTransferReport(){
 return location.origin==='https://duema-deck-lab.com'&&typeof BroadcastChannel==='function'&&typeof crypto.randomUUID==='function';
}
function reportFormEntry(source,c,artId){
 const printing=c&&cardPrinting(c.id,artId)?.id;
 if(!canTransferReport())return cardReportLink(c,printing);
 return `<button class="btn full mt16" data-action="issue-open-form" data-source="${source}" data-print="${esc(printing||'')}">報告フォームに引き継ぐ ↗</button><p class="small mt8" role="status" id="report-transfer-status">入力内容と対戦状況（ターン・操作番号など）だけを渡します。対戦ログや手札は含みません。送信前に内容を編集できます。</p>`;
}
function openReportDraft(source,print){
 if(!dialog.open||!battle||view!=='manual'||!['preview','note'].includes(source)||!canTransferReport())return;
 const preview=source==='preview';
 if(preview&&(!screenshotIssue||screenshotIssueOwner!==battle))return;
 const c=!preview&&reportCardId?card(reportCardId):null;
 const fields=preview?screenshotIssue.fields:null;
 const {turn,step,mode,phase}=preview?screenshotIssue.report:captureScreenshotReport(battle,APP_VERSION);
 const label=battle.practiceScenario?.beginner?'チュートリアル':battle.practiceScenario?'盤面練習':mode;
 const name=fields?.card.trim()||c?.name||'';
 const note=$('#battle-report-note')?.value.trim()||'';
 const description=preview?[fields.effect.trim(),fields.memo.trim()].filter(Boolean).join('\n'):
   (name&&note.startsWith(name+'：')?note.slice(name.length+1).trim():note);
 const attachment=preview?(fields.includeBoard?screenshotIssue.report.board:''):($('#lab-include-board')?.checked?boardCounts(battle):'');
 const problem=[description,attachment].filter(Boolean).join('\n');
 const status=$('#report-transfer-status');
 if(problem.length>1200){
  if(status)status.textContent='フォームに引き継げるのは1,200文字までです。メモを短くするか、報告用ファイルに保存してください。';
  return;
 }
 const number=c?(cardPrinting(c.id,print)?.id||c.id):'';
 const draft={card:name,number,problem,scene:battle.tournamentId||battle.spectator?'大会・自動対戦':'CPU対戦',context:label+' · ターン '+turn+' · '+phase+' · 操作 '+step};
 transferReport(draft,status,c,number);
}
function transferReport(draft,status,c,number){
 const key=crypto.randomUUID();
 let channel,expiry;
 try{
  channel=new BroadcastChannel('card-report-'+key);
  if(status)status.textContent='フォームを開いています。元の画面はそのままにしてください。';
  expiry=setTimeout(()=>{
   channel.close();
   if(status)status.innerHTML='引き継げませんでした。内容をコピーしてフォームに貼り付けてください。'+cardReportLink(c,number);
  },30000);
  channel.onmessage=event=>{
   if(event.data!=='ready')return;
   clearTimeout(expiry);
   channel.postMessage(draft);
   channel.close();
   if(status)status.textContent='報告フォームに引き継ぎました。メールの送信はまだです。';
  };
  window.open('/contact/#card-report?version='+APP_VERSION+'&transfer='+key,'_blank','noopener,noreferrer');
 }catch{
  clearTimeout(expiry);
  channel?.close();
  if(status)status.innerHTML='引き継げませんでした。入力内容をコピーしてフォームに貼り付けてください。'+cardReportLink(c,number);
 }
}
function homeHelp(){
 if(!guidePage('/contact/'))return '';
 const link=(path,label,symbol)=>`<a href="${guidePage(path)}" target="_blank" rel="noopener noreferrer">${symbol?icon(symbol,18):''}${label}</a>`;
 return `<nav class="home-help" aria-label="サイト案内・お問い合わせ">
   <div class="home-support">
     ${cardReportLink()}
     ${link('/faq/','よくある質問','help')}
     ${link('/contact/','お問い合わせ','mail')}
   </div>
   <div class="home-policies">${link('/about/','このサイトについて')}${link('/terms/','利用規約')}${link('/privacy/','プライバシー')}</div>
 </nav>`;
}
function guideTarget(){
 return location.origin==='https://duema-deck-lab.com'&&!edit&&!battle&&!dialog.open?'':' target="_blank" rel="noopener noreferrer"';
}
function homeGuideLink(){
 const href=guidePage('/guide/');
 if(!href)return '';
 return `<a class="home-supplies-link" href="${href}"${guideTarget()} aria-label="カード・デッキ・サプライを探す">
   ${icon('decks',24)}<span>カード・デッキ・サプライを探す</span><small>スリーブ・デッキケース・ストレージ・プレイマット</small>
   <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 18 18 6M6 6h12v12"/></svg>
 </a>`;
}
function showAppMenu(){showDialog('メニュー',`<nav class="app-menu-list" aria-label="主要ページ">${[['home','home','ホーム','最初の画面へ'],['duel','battle','対戦する','対戦方法を選ぶ'],['decks','decks','デッキ管理','作成・編集・カード一覧'],['records','analysis','戦績・分析','手動対戦の戦績と自動対戦の記録'],['account','account','アカウント',currentNickname()||'ログイン・デッキ保存・プレイ時間']].map(([v,i,title,note])=>routeCard({title,note,iconName:i,target:v})).join('')}</nav><div class="app-menu-tools">${location.origin==='https://duema-deck-lab.com'?'<a class="details-link" href="/guide/"'+guideTarget()+'>カード・デッキ・サプライを探す →</a>':''}<button class="details-link" data-action="install-help">ホーム画面に追加</button><button class="details-link" data-action="release-notes">今回の更新内容</button><button class="details-link" data-action="display-settings">表示設定</button><button class="details-link" data-action="about">対応カード・ルールについて</button><button class="details-link" data-action="check-update">更新を確認</button><small>v${APP_VERSION} · この端末に保存</small></div>`);}
function manualRecordTotals(){
 const rows={...saved.manualResults};
 for(const [id,value] of Object.entries(saved.heroProgress||{})){
  const key='character:'+id;
  rows[key]={...rows[key],...value};
 }
 const counts={wins:0,losses:0,draws:0,unresolved:0};
 for(const row of Object.values(rows))for(const key of Object.keys(counts)){
  const n=row?.[key];if(Number.isSafeInteger(n)&&n>0)counts[key]+=n;
 }
 const decided=counts.wins+counts.losses;
 return {...counts,total:decided+counts.draws+counts.unresolved,decided};
}
let career=loadCareer(appLocalStorage()),folderFilter='',dragDeckId='';
// Seed from retained matches once, then keep the total beyond the rolling log.
career.onlineWins=Math.max(career.onlineWins,new Set((saved.onlineHistory||[]).filter(r=>r?.result==='勝ち').map(r=>r.code)).size);
function keepCareer(next){
 career=next;
 if(storeCareer(appLocalStorage(),next))return true;
 toast('この端末に保存できないため、今回の変更は画面を閉じるまで有効です');
}
function recentBattle(id){
 if(view!=='home'||dialog.open||edit||updateResumeRecovery||onlineState.room?.phase==='playing'||
    battle&&(!gameFinished(battle.state)||battle.state.phase==='rematch'))return toast('進行中の対戦や編集を先に終えてください');
 const deck=saved.decks.find(d=>d.id===id);
 if(!deck||!career.recent.includes(id))return;
 const options=[...BEGINNER_DECKS,...deckGroups().environment].filter(d=>sameDeckFormat(deck,d));
 const rival=options.find(d=>deckSignature(d)!==deckSignature(deck)&&!matchBlockReason(deck,[d]));
 if(!rival){toast('対戦できる相手を確認してください');return;}
 beginManualBattle(clone(deck),clone(rival),{select:true});
}
function firstDeckSave(state){
 return state.phase==='signed-in'&&state.loaded&&!state.busy&&!state.error&&!state.cloud&&saved.decks.length>0;
}
function playShelf(){
 const recent=career.recent.map(id=>saved.decks.find(d=>d.id===id)).filter(Boolean);
 if(!recent.length)return '';
 const choice=d=>`<div class="recent-choice"><button data-action="view-deck" data-id="${esc(d.id)}"${deckMat(d)}>${esc(deckTitle(d))} ›</button><button class="lab-primary" data-action="recent-battle" data-id="${esc(d.id)}" aria-label="${esc(deckTitle(d))}でCPU対戦">CPU対戦</button></div>`;
 const quick=!book.run&&(!battle||gameFinished(battle.state)&&battle.state.phase!=='rematch');
 const rest=quick?recent.slice(1):recent;
 return `<div class="lab-strip" role="group" aria-label="最近使ったデッキ">
  ${quick?choice(recent[0]):''}
  ${rest.length?`<details><summary>最近使ったデッキ</summary>${rest.map(choice).join('')}</details>`:''}
 </div>`;
}
function canReplayCPU(last){
 return last&&!last.error&&last.setup.mode==='manual'&&!edit&&!updateResumeRecovery&&
  onlineState.room?.phase!=='playing'&&(!battle||gameFinished(battle.state)&&battle.state.phase!=='rematch');
}
function labAgain(){
 const last=resolveLastMatch(saved,validateDeck);
 if(view!=='home'||!canReplayCPU(last))return toast('対戦条件を確認してください');
 closeDialog();beginManualBattle(last.deck,last.opponent,{select:true,practice:last.setup.practice,firstPlayer:last.setup.first==='random'?randomSeed()%2:Number(last.setup.first==='second')});
}
function instantMatch(deck=BEGINNER_DECKS[0],rival=BEGINNER_DECKS[1]){
 if(!['home','duel'].includes(view)||edit||dialog.open||updateResumeRecovery||
    (battle&&(!gameFinished(battle.state)||battle.state.phase==='rematch'))||onlineState.room?.game&&onlineState.room.phase==='playing'){
  toast('進行中の対戦や編集を先に終えてください');return;
 }
 const reason=matchBlockReason(deck,[rival]);
 if(reason){toast(reason);return}
 beginManualBattle(clone(deck),clone(rival),{firstPlayer:0,trial:true});
}
// Remember only that the introductory prompts were retired, never an account identifier.
const guestIntroKey='duema-deck-lab-guest-intro-done';
let guestIntroDone=false;
try{guestIntroDone=appLocalStorage()?.getItem(guestIntroKey)==='1';}catch{}
function showGuestDuel(state){
 return !guestIntroDone&&!state.user&&['signed-out','unconfigured'].includes(state.phase);
}
function guestTrialUI(){
 return !!battle?.trial&&showGuestDuel(accountState);
}
function quickEntry(standaloneLesson=false){
 if(!showGuestDuel(accountState))return '';
 return `<div class="quick-duel"><button type="button" data-action="quick-play">
 <span>${icon('play',20)}</span><span><strong>すぐにCPU対戦</strong><small>登録不要・おすすめの火デッキで先攻</small></span>${icon('chevron',16)}</button>
 ${standaloneLesson?'':'<button type="button" data-action="nav" data-view="beginner">遊び方</button>'}</div>${standaloneLesson?'':'<p class="small guest-steps">まず1枚をマナへ → カードを使う → 攻撃してシールドを割ろう</p>'}`;
}
function homeContinuations(resume,draft,cup){
 const last=!resume&&!draft&&!book.run&&(!cup||cup.champion)&&saved.lastMatch?.mode==='manual'&&resolveLastMatch(saved,validateDeck);
 const replay=canReplayCPU(last);
 const turn=resume&&Number.isSafeInteger(battle.state.turn)?battle.state.turn+'ターン目 · ':'';
 const entries=[
  resume?`<button class="resume-entry" data-action="nav" data-view="manual"${deckMat(battle.decks[0])}><span>${icon('play',20)}</span><span><strong>${battle.state.phase==='rematch'?'再試合へ':battle.spectator?'中断した観戦を再開':'中断した対戦を再開'}</strong><small>${turn}${esc(deckTitle(battle.decks[0]))} vs ${esc(deckTitle(battle.decks[1]))}</small></span>${icon('chevron',16)}</button>`:'',
  !resume&&book.run?`<button class="resume-entry" data-action="nav" data-view="endurance"><span>${icon('play',20)}</span><span><strong>連勝チャレンジの続き</strong><small>${book.run.wins}連勝 ・ ${book.run.checkpoint?'中断した試合へ':'次の対戦へ'}</small></span>${icon('chevron',16)}</button>`:'',
  cup&&!cup.champion?`<button class="resume-entry" data-action="tournament-open"><span>${icon('battle',20)}</span><span><strong>トーナメントの続きから</strong><small>${cup.size}デッキ · ${cup.mode==='cpu'?'すべてCPU':'自分も参加'}</small></span>${icon('chevron',16)}</button>`:'',
  draft?`<button class="resume-entry" data-action="resume-editor-draft"><span>${icon('edit',20)}</span><span><strong>編集中のデッキを再開</strong><small>${esc(draft.deck.name)} · ${sum(draft.deck)}枚</small></span>${icon('chevron',16)}</button>`:'',
  saved.lastMatch?`<div class="last-match-entry${replay?' quick-replay':''}">${replay?`<button class="resume-entry" data-action="lab-again"${deckMat(last.deck)}><span>${icon('play',20)}</span><span><strong>前回の相手とすぐ対戦</strong><small>${{first:'先攻',second:'後攻',random:'先攻ランダム'}[last.setup.first]} · ${esc(deckTitle(last.deck))} vs ${esc(deckTitle(last.opponent))}</small></span></button><button class="last-match-options" data-action="last-match" aria-label="前回の対戦条件を確認・変更" title="対戦条件を確認・変更">${icon('settings',20)}</button>`:`<button class="resume-entry" data-action="last-match"><span>${icon('refresh',20)}</span><span><strong>前回の条件で対戦</strong><small>デッキ・相手・対戦方法を呼び出す</small></span></button>`}<button class="last-match-delete" type="button" data-action="delete-last-match" aria-label="前回の対戦条件を削除" title="前回の対戦条件を削除">${icon('close',20)}</button></div>`:''
 ].filter(Boolean);
 if(!entries.length)return '';
 const primary=entries.shift();
 return `<section class="home-continue" aria-label="続きから遊ぶ">${primary}${entries.length?`<details data-fold="more-resume"><summary>ほかの続き・前回の設定（${entries.length}）</summary>${entries.join('')}</details>`:''}</section>`;
}
function renderHome(){const cup=activeTournament(),resume=battle&&(!gameFinished(battle.state)||battle.state.phase==='rematch'),draft=readEditorDraft(appLocalStorage(),registry);shell(`<h1 class="dashboard-title">デュエマデッキラボ</h1>${homeContinuations(resume,draft,cup)}${releaseBannerHTML()}${!resume&&!draft&&!saved.lastMatch&&!career.games.length&&!cup?quickEntry():''}${showGuestDuel(accountState)?homeAccountInvite(accountState):''}${homeGuideLink()}<section class="dashboard-grid" aria-label="ホームのメニュー">${homeCard({title:'対戦する',note:'CPU・大会・オンライン',iconName:'battle',target:'duel',art:'battle',window:'40 303 400 380'})}${homeCard({title:'デッキ管理',note:'自分だけの40枚を作る',iconName:'decks',target:'decks',art:'decks',window:'501 303 400 380'})}${homeCard({title:'戦績・分析',note:'対戦の結果を振り返る',iconName:'analysis',target:'records',art:'records',window:'40 931 400 345'})}${homeCard({title:'アカウント',note:'ログイン・保存・プレイ時間',iconName:'account',target:'account',art:'account',window:'501 931 400 345'})}</section>${homeInstall.banner()}${playShelf()}${firstDeckSave(accountState)?'<button class="btn full mt8" data-action="account-save">初めての保存　この端末のデッキをアカウントへ ›</button>':''}<div class="dashboard-foot"><span>${icon('decks',17)}保存 <b>${saved.decks.length}</b>デッキ</span><span>${icon('battle',17)}対戦対応 <b>${fmt(battleCards.length)}</b>種類</span></div>${homeHelp()}${!accountState.user?homeIntro:''}`);showAnnouncement?.();masterMenu?.mount();}
let offlineCategory='environment',offlineEvent='',book={},bookError='',enduranceBusy=false;
try{book=readBook(appLocalStorage());}catch{bookError='連勝チャレンジの記録が読み込めません。端末の保存設定を確認してください。';}
function chooseOfflineDeck(d){
 return `<section class="panel circuit-deck"${deckMat(d)}><div><small>自分のデッキ</small><h3>${esc(deckTitle(d)||'未選択')}</h3></div><button class="btn" data-action="select-my-deck">デッキを選ぶ</button></section>`;
}
function deckGroups(){
 return librarySources({environment:environmentDecks,starter:starterDecks,beginner:PRESETS,
  champions:(champions?.records||[]).filter(r=>r.playable&&isOriginalChampion(r)),
  characters:[...heroDecks,...rivalDecks,...characterDecks].filter(characterAvailable),
  saved,signature:deckSignature});
}
function offlineOpponents(){return deckGroups()[offlineCategory]||[];}
function libraryButton(role){
 return `<button class="btn full library-entry" data-action="library-open" data-id="${role}">${icon('decks',18)}デッキライブラリ ${icon('chevron',15)}</button>`;
}
const pageLibrary={role:'offline',filters:{}};
let libraryModal=null,libraryRequest=0;
function libraryMine(){
 return view==='deck'?saved.decks.find(d=>d.id===deckViewId):view==='battle'?matchDeck():myDeck();
}
function libraryCategory(state){return state===pageLibrary?offlineCategory:state.category;}
function libraryRows(state){
 const category=libraryCategory(state),mine=libraryMine(),filters=state.filters;
 const format=view==='battle'?matchFormat():view==='deck'?deckFormat(mine):['offline','strongest','challenge','endurance'].includes(view)?ORIGINAL:null;
 const entries=libraryIndex(deckGroups(),deckSignature,Array.isArray(saved.libraryStars)?saved.libraryStars:[]);
 const rows=entries.filter(row=>(!format||deckFormat(row.deck)===format)&&
  (category==='all'||(category==='favorite'?row.favorite:row.groups.includes(category))));
 for(const row of rows)row.status=conquestStatus(row,saved,registry);
 const events=new Map();
 for(const row of rows)for(const name of row.events)events.set(name,(events.get(name)||0)+1);
 const selected=category==='environment'&&(state===pageLibrary?offlineEvent:state.event);
 const query=norm(filters.query||'');
 const list=[];
 const recent=recentOpponents(appLocalStorage());
 for(const row of rows){
  if(selected&&events.has(selected)&&!row.events.includes(selected))continue;
  const d=row.deck;
  if(query&&!norm([deckSearchText(d),d.hero?.name,...row.events,...row.sources.map(s=>s.label),...d.cards.map(c=>card(c.id)?.name)].join(' ')).includes(query))continue;
  row.profile=libraryProfile(d,card);
  row.score=libraryScore(row,mine,saved.manualResults,registry);
  if(!libraryMatches(row,filters))continue;
  row.recent=recent.indexOf(row.collection?deckSignature(d):row.signature);
  row.reason=characterAvailable(d)?matchBlockReason(d,[d]):'未解放のレジェンドです。';
  list.push(row);
 }
 sortLibrary(list,state.sort);
 return {list,rows,events,selected,mine,category,filters};
}
function librarySelect(key,label,choices,value=''){
 return `<label>${label}<select id="${key}" class="field">${choices.map(([id,name])=>`<option value="${esc(id)}" ${String(id)===String(value)?'selected':''}>${esc(name)}</option>`).join('')}</select></label>`;
}
function libraryScoreText({games,wins,losses,draws,rate}){
 if(!games)return '未対戦';
 const other=games-wins-losses-draws;
 return `${wins}勝 ${losses}敗${draws?' '+draws+'分':''}${other?' 未決着'+other:''}${rate===null?'':' ・ 勝率'+rate+'%'}`;
}
function libraryBadge(row){
 return `<button class="library-star" data-action="library-star" data-id="${esc(row.id)}" aria-pressed="${row.favorite}" aria-label="${esc(deckTitle(row.deck))}をお気に入り${row.favorite?'から外す':'に追加'}">${row.favorite?'★':'☆'}</button>`;
}
function libraryProgressHTML(rows,category,labels){
 if(['mine','friends','favorite'].includes(category))return '';
 const ready=champions&&heroDecks.length&&rivalDecks.length&&characterDecks.length;
 const locked=category==='all'||category==='character'?[...heroDecks,...rivalDecks,...characterDecks].filter(d=>!characterAvailable(d)):[];
 const complete=category==='all'&&ready&&!locked.length;
 const {groups}=conquestProgress(rows,complete);
 if(!groups.size)return '';
 const line=key=>{
  const stat=groups.get(key);
  if(!stat)return '';
  const {wins,total}=stat,pct=Math.floor(100*wins/total);
  return `<span class="library-meter"><span>${key==='all'?'全カテゴリー':esc(labels.get(key))}</span><b>${wins} / ${total} ・ ${pct}%</b><progress max="${total}" value="${wins}" aria-label="${esc(labels.get(key))}の攻略率"></progress></span>`;
 };
 return `<details class="library-progress"><summary>攻略状況　${line(category)}</summary>
 <p class="small">自分の全デッキでの手動対戦を集計。絞り込み前の対戦相手が対象です。</p>
 ${category==='all'?[...groups.keys()].filter(k=>k!=='all').map(line).join(''):'<button class="btn sm" data-action="library-tab" data-id="all">全カテゴリーの攻略率を見る</button>'}
 ${locked.length?`<small>未解放のレジェンド ${locked.length}件は集計外です。</small>`:''}
 ${['all','character','champion'].includes(category)&&!ready?'<small>読み込み済みのデッキのみ集計しています。</small>':''}</details>`;
}
function libraryHTML(state){
 const {list,rows,events,selected,mine,category,filters:f}=libraryRows(state);
 const page=state===pageLibrary;
 const tab=page?'offline-tab':'library-tab',prefix=page?'offline-':'library-';
 const labels=new Map(libraryCategories);
 const options=values=>[['','すべて'],...values.map(x=>[x,x])];
 const years=[...new Set(rows.flatMap(r=>r.years))].sort((a,b)=>b-a);
 const role=state.role,cta=page?'挑む':role==='mine'?'自分用に選択':role==='opponent'?'相手に選択':'コピー編集';
 const mainAction=page?'offline-play':role==='browse'?'library-edit':'library-'+role;
 const warning=page?offlineDeckReason(mine):'';
 const playable=page&&mine&&!warning?list.filter(r=>!r.reason):[];
 const cleared=playable.filter(r=>r.score.wins>0).length;
 const tiles=list.map(row=>{
  const {deck:d,profile:p,score}=row,id=esc(row.id);
  const tags=row.groups.map(g=>labels.get(g)).join(' ・ ');
  const blocked=page?warning||row.reason:role==='browse'?'':row.reason;
  const label=row.groups.length>1?tags:row.sources[0]?.label||tags;
  return `<article class="panel circuit-tile library-tile"${deckMat(row.collection?d:null)}>
   <div class="circuit-cover">${state.layout==='compact'?'':miniDeck(d)}<div>${d.added===20261223?'<span class="library-new">NEW</span>':''}${row.recent>=0?'<span class="library-recent">最近対戦</span>':''}<small>${esc(label)}</small><h3>${esc(deckTitle(d))}</h3></div>${libraryBadge(row)}</div>
   <div class="library-meta">${esc(p.colors.join('・'))}　${p.style} ・ ${p.level}目安${d.historicalId?' ・ 大会当時の制限':''}${d.source&&d.cards.some(c=>c.id.startsWith('dm26rp4-'))?' ・ DM26-RP4採用':''}</div>
   ${state.layout==='compact'?'':`<p>${esc(p.plan)}</p>`}
   ${d.weekly?`<details><summary>CS入賞数 ${d.weeklyRank}位 ・ 対策</summary><small>${esc(d.weeklyPeriod)}</small><p>${esc(d.weeklyAdvice)}</p></details>`:''}
   <small class="library-score"><b class="${row.status==='勝利済み'?'library-win':''}">${row.status}</b>${mine&&score.games?' ・ '+libraryScoreText(score):''}</small>
   ${!warning&&row.reason?notice(esc(row.reason),'amber'):''}
   <div class="circuit-actions"><button class="btn" data-action="${page?'offline-list':'library-list'}" data-id="${id}">${sum(d)}枚を見る</button>
   <button class="btn primary" data-action="${mainAction}" data-id="${id}" ${blocked?'disabled':''}>${page&&score.losses>score.wins?'再挑戦':cta}</button></div>
  </article>`;
 }).join('');
 const primary=[['environment','大会'],['new','新弾'],['media','動画・記事'],['favorite','お気に入り']];
 const other=libraryCategories.filter(([key])=>!primary.some(([id])=>id===key));
 const extra=other.find(([id])=>id===category);
 const hasFilters=Object.values(f).some(Boolean)||!!selected;
 return `<div class="library-shell" aria-label="デッキライブラリ">
  <div class="library-tabs">${primary.map(([key,label])=>`<button class="btn" data-action="${tab}" data-id="${key}" aria-pressed="${category===key}">${label}</button>`).join('')}</div>
  <div class="library-controls simplified-library">
    ${category==='champion'?librarySelect(prefix+'year','優勝した年',[['','すべての年代'],...years.map(y=>[y,y+'年（'+rows.filter(r=>r.years.includes(y)).length+'件）'])],f.year):''}
    <input type="search" class="field" id="${prefix}query" aria-label="デッキ名・カード名" placeholder="デッキ名・カード名で検索" value="${esc(f.query||'')}">
    <details data-fold="library" ${state.optionsOpen?'open':''}>
    <summary>${extra?esc(extra[1])+' ・ ':''}絞り込み・並び順${hasFilters?'（適用中）':''}</summary>
    <div class="library-other">${other.map(([key,label])=>`<button class="btn sm" data-action="${tab}" data-id="${key}" aria-pressed="${key===category}">${esc(label)}</button>`).join('')}</div>
   ${category==='environment'?librarySelect(prefix+'event','大会',[['','すべての大会（'+rows.length+'件）'],...[...events].map(([name,n])=>[name,name+'（'+n+'件）'])],selected):''}
   ${category==='media'?librarySelect(prefix+'media','紹介元',[['','すべて'],['video','YouTube'],['web','記事・投稿サイト']],f.media):''}
   ${category==='media'?'<p class="small">動画で取り上げられた製品の標準構成と、記事・投稿で公開された40枚です。「40枚を見る」から出典を確認できます。</p>':''}
   ${category==='character'?'<p class="small">レジェンドデュエルで解放済みの相手を表示します。</p>':''}
    <div class="library-filters">
    ${librarySelect(prefix+'color','文明',options(['光','水','闇','火','自然','無色']),f.color)}
    ${librarySelect(prefix+'style','戦い方',options(libraryStyles),f.style)}
    ${category==='champion'?'':librarySelect(prefix+'year','年代',options(years),f.year)}
    ${librarySelect(prefix+'level','難易度',options(['初級','中級','上級']),f.level)}
    ${librarySelect(prefix+'record','対戦経験',[['','すべて'],['unplayed','未対戦'],['unwon','未勝利'],['played','対戦済み'],['behind','負け越し']],f.record)}
    <button class="btn" data-action="library-clear">条件を解除</button></div>
    <p class="small">戦い方と難易度はデッキ名・コスト・構成からの目安です。年代は大会や商品の年が分かるものに限ります。</p>
  <div class="library-view">
   ${librarySelect(prefix+'sort','並び順',[['recent','最近対戦した順'],['new','新着順'],['place','大会入賞順'],['wins','勝率が高い順']],state.sort||'recent')}
   ${librarySelect(prefix+'layout','表示',[['image','画像'],['compact','コンパクト']],state.layout||'image')}
  </div>${state.sort==='place'?'<small>大会の順位が分かるものを上位から表示します。週間の入賞数とは別の順位です。</small>':''}</details></div>
  <div class="library-count"><b>${list.length}件</b><button class="btn sm" data-action="library-random" ${list.some(x=>!x.reason)?'':'disabled'}>${icon('shuffle',16)} この中からランダム</button></div>
  <details data-fold="progress" class="simple-fold"><summary>攻略状況${playable.length?'　'+cleared+' / '+playable.length:''}</summary>
  ${libraryProgressHTML(rows,category,labels)}
  <p class="small">${mine?esc(deckTitle(mine))+' での手動対戦。勝率は勝敗がついた試合のみ。':'マイデッキを選ぶと対戦成績を確認できます。'}</p></details>
  ${warning?notice(esc(warning),'amber'):''}
  <section class="circuit-grid${state.layout==='compact'?' library-compact':''}">${tiles||`<p class="small">${category==='favorite'&&!hasFilters?'各デッキの☆を押すと、ここに表示されます。':'該当するデッキがありません。別のカテゴリーや条件をお試しください。'}</p>`}</section>
 </div>`;
}
// Include locked legends in the checklist. Only playable rows may launch a game.
function conquestEntries(){
 const {mine,friends,...groups}=deckGroups();
 groups.character=[...heroDecks,...rivalDecks,...characterDecks];
 const rows=libraryIndex(groups,deckSignature);
 for(const row of rows){
  row.status=conquestStatus(row,saved,registry);
  if(!characterAvailable(row.deck)&&row.status!=='勝利済み')row.status='未解放';
 }
 return rows;
}
async function showConquest(filter='すべて',page=0){
 if(view!=='offline')return;
 if(!champions||!characterDecks.length){
  await loadTournamentSources();
  if(view!=='offline')return;
 }
 const rows=conquestEntries(),available=!!champions&&!!characterDecks.length;
 const filters=['すべて','未対戦','挑戦中','勝利済み','未解放'];
 if(!filters.includes(filter))filter='すべて';
 const list=rows.filter(row=>filter==='すべて'||row.status===filter);
 const wins=rows.filter(r=>r.status==='勝利済み').length;
 const total=Math.max(1,Math.ceil(list.length/10));
 page=Math.min(total-1,Math.max(0,Math.trunc(page)||0));
 const labels=new Map(libraryCategories);
 const button=(key,n,label,disabled=false)=>`<button class="btn sm" data-action="conquest-page" data-id="${key}" data-index="${n}" ${disabled?'disabled':''}>${label}</button>`;
 const tiles=list.slice(page*10,page*10+10).map(row=>{
  const blocked=!characterAvailable(row.deck)||offlineDeckReason(myDeck())||!sameDeckFormat(myDeck(),row.deck);
  return `<li><div><small>${esc(labels.get(row.groups[0]))} ・ ${row.status}</small><strong>${esc(row.deck.name)}</strong></div>
    <button class="btn sm" data-action="conquest-play" data-id="${esc(row.id)}" ${blocked?'disabled':''}>${row.status==='未解放'?'未解放':'挑む'}</button></li>`;
 }).join('');
 showDialog('全デッキ撃破一覧',`<div class="lab-conquest"><h3>${available?'全デッキ':'読込済み'}　${wins} / ${rows.length} 撃破</h3>
 <p class="small">同じ40枚の構成は1件で集計。未解放のボスも含みます。マイデッキと登録した相手は対象外です。</p>
 ${available?'':'<p role="alert">一部のデッキを読み込めませんでした。開き直すと再試行します。</p>'}
 ${offlineDeckReason(myDeck())?'<p>対戦可能なデッキを選ぶと挑戦できます。</p>':''}
 <div class="lab-status">${filters.map(key=>`<button class="btn sm" data-action="conquest-page" data-id="${key}" data-index="0" aria-pressed="${filter===key}">${key} ${key==='すべて'?rows.length:rows.filter(r=>r.status===key).length}</button>`).join('')}</div>
 <ul>${tiles||'<li>該当するデッキはありません。</li>'}</ul>
 ${total>1?`<div class="honor-pager">${button(filter,page-1,'前へ',!page)}${page+1} / ${total}${button(filter,page+1,'次へ',page+1>=total)}</div>`:''}</div>`);
 dialog.scrollTop=0;
}
function eventUpdate(opened=false){
 const ids=deckGroups().environment.filter(d=>d.event&&d.id).map(d=>d.id);
 if(!ids.length)return '';
 try{
  const key='decklab.events.seen',storage=appLocalStorage();
  const seen=JSON.parse(storage?.getItem(key)||'null');
  if(opened){storage?.setItem(key,JSON.stringify(ids));return '';}
  if(!Array.isArray(seen))return '';
  const known=new Set(seen),count=ids.filter(id=>!known.has(id)).length;
  return count?'大会デッキを'+count+'件追加しました':'';
 }catch{return '';}
}
function latestEventNote(){
 const dates=deckGroups().environment.flatMap(row=>{
  const match=row.event?.match(/^(\d{4})年(\d{1,2})月(\d{1,2})日/);
  return match?[Number(match[1])*10000+Number(match[2])*100+Number(match[3])]:[];
 });
 if(!dates.length)return '';
 const date=Math.max(...dates);
 return `<p class="small">掲載中の最新大会　${Math.floor(date/10000)}年${Math.floor(date/100)%100}月${date%100}日 ・ 入賞${dates.filter(n=>n===date).length}デッキ　<a href="/decks/collections/" target="_blank" rel="noopener">優勝レシピと新弾の採用例 ↗</a></p>`;
}
function renderOffline(){
 eventUpdate(true);
 shell(`${pageHead('<span class="offline-title">大会・新弾デッキ</span>','','','DECK MATCH')}${latestEventNote()}${chooseOfflineDeck(myDeck())}<button class="btn full lab-clear" data-action="conquest-page">全デッキ撃破一覧　›</button>${libraryHTML(pageLibrary)}`);
}
function refreshLibrary(state){
 if(state===pageLibrary){render();return;}
 showDialog('デッキライブラリ',libraryHTML(state));
 libraryModal=state;
}
async function switchLibrary(state,category){
 if(!libraryCategories.some(([key])=>key===category))return;
 const origin=view,request=++libraryRequest;
 if(['all','favorite','character','champion'].includes(category)&&(!champions||!characterDecks.length)){
  await loadTournamentSources();
  if(request!==libraryRequest||origin!==view||state!==pageLibrary&&!dialog.open)return;
 }
 state.filters={};state.optionsOpen=false;state.event='';
 if(state===pageLibrary){offlineCategory=category;}
 else state.category=category;
 refreshLibrary(state);
 if(state!==pageLibrary)dialog.scrollTop=0;
}
function libraryDetails(state,row){
 const {deck:d,profile:p,score}=row,id=esc(row.id);
 const hostname=location.hostname;
 const guide=purchaseListURL('deck',d,hostname,x=>card(x)&&!card(x).deckSelectionError);
 const rows=['cards',...extraDeckKeys].map(zone=>{
  if(!d[zone]?.length)return '';
  return `<h3 class="mt16">${zone==='cards'?'メインデッキ':EXTRA_DECK_ZONES[zone].label} ・ ${d[zone].reduce((n,c)=>n+c.count,0)}枚</h3>`+
   d[zone].map(c=>{
    const info=card(c.id);
    return `<div class="deck-list-row"><span class="grow">${esc(info?.name||c.id)}${cardGuide(c.id,deckCardArt(d,c.id))}</span><strong>${c.count}枚</strong></div>`;
   }).join('');
 }).join('');
 const sources=row.sources.map(({label,url,link})=>`<p class="small">${esc(label)} ${url?.startsWith('https://')?`<a class="library-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(link||'出典を見る')} ↗</a>`:''}</p>`).join('');
 const actions=[['mine','自分用に選択'],['opponent','相手に選択'],['edit','コピーして編集']];
 const html=`<div class="library-detail">
  <div class="library-count"${deckMat(row.collection?d:null)}><button class="btn sm" data-action="library-back">一覧に戻る</button>${libraryBadge(row)}</div>
  ${sources}
  ${libraryMine()?`<small class="library-score">${esc(deckTitle(libraryMine()))} での手動対戦 ・ ${libraryScoreText(score)}</small>`:''}
  <p>${esc(row.groups.map(g=>new Map(libraryCategories).get(g)).join(' ・ '))}</p>
  <p class="library-meta">${esc(p.colors.join('・'))}　${p.style} ・ ${p.level}（目安）</p>
  <p><b>特徴</b>　コスト3以下が${p.low}枚、6以上が${p.big}枚。${d.historicalId?'大会当時の使用制限を適用。':''}</p>
  <p><b>使い方</b>　${esc(p.plan)}</p><p><b>弱点の目安</b>　${esc(p.risk)}</p>
  ${d.weeklyAdvice?`<p><b>対策</b>　${esc(d.weeklyAdvice)}</p>`:''}
  ${row.reason?notice(esc(row.reason),'amber'):''}
  <div class="library-options">${actions.map(([action,name])=>`<button class="btn" data-action="library-${action}" data-id="${id}" ${row.reason&&action!=='edit'?'disabled':''}>${name}</button>`).join('')}
  ${state===pageLibrary?`<button class="btn primary" data-action="offline-play" data-id="${id}" ${offlineDeckReason(myDeck())||row.reason?'disabled':''}>この相手に挑む</button>`:''}</div>
  ${guide?`<a class="library-link" target="_blank" rel="noopener noreferrer" href="${esc(guide)}">採用カードを手持ちと比べる・購入先を見る ↗</a>`:''}
  ${rows}</div>`;
 showDialog(deckTitle(d),html);libraryModal=state;dialog.scrollTop=0;
}
function toggleLibraryStar(row){
 const next={...saved};
 if(row.collection)next[row.collection]=saved[row.collection].map(d=>d.id===row.deck.id?{...d,favorite:!row.favorite}:d);
 else{
  const stars=new Set(Array.isArray(saved.libraryStars)?saved.libraryStars:[]);
  if(row.favorite)row.aliases.forEach(id=>stars.delete(id));else stars.add(row.id);
  next.libraryStars=[...stars];
 }
 return commitDeckSnapshot(next,'お気に入りを保存できませんでした。端末の空き容量をご確認ください。');
}
function libraryUse(row,action){
 const d=displayDeck(row.deck);
 if(!characterAvailable(d))return;
 if(action==='library-edit'){
  const copy={...clone(d),id:uid(),name:d.name+' コピー',category:'自分',favorite:false,created:new Date().toISOString(),templateId:d.id};
  delete copy.hero;
  closeDialog();startEdit(copy,{tab:'deck'});return;
 }
 if(row.reason)throw Error(row.reason);
 if(action==='offline-play'){
  const mine=myDeck(),reason=offlineDeckReason(mine)||matchBlockReason(mine,[d]);
  if(reason)throw Error(reason);
  closeDialog();beginManualBattle(mine,d,{offline:true});return;
 }
 if(action==='library-mine'){
  if(row.collection!=='decks'){
   const copy={...d,favorite:false};delete copy.hero;
   saveCopiedDeck(copy,'mine',{nextView:['deck','decks'].includes(view)?'decks':view});return;
  }
  if(!commitDeckSnapshot({...saved,selected:d.id}))return;
  if(view==='battle')selectedFormat=deckFormat(d);
  closeDialog();render();return;
 }
 if(action==='library-opponent'){
  const mine=libraryMine();
  if(view==='deck'&&mine&&!commitDeckSnapshot({...saved,selected:mine.id}))return;
  randomOpponent={...clone(d),id:uid(),category:'相手'};
  selectedOpp=randomOpponent.id;selectedFormat=deckFormat(d);allOpp=false;opponentQuery='';
  prepareMatch(view==='battle'?mode:'manual');
 }
}
async function libraryAction(action,id){
 if(!['offline','battle','decks','deck','challenge','strongest','endurance'].includes(view))return;
 if(action==='library-open'){
  const category=view==='battle'&&matchFormat()===ADVANCE?'mine':id==='browse'?'all':'environment';
  const state={role:id,category,filters:{}};
  if(category==='all')showDialog('デッキライブラリ','<p role="status">デッキを読み込んでいます…</p>');
  return switchLibrary(state,category);
 }
 const state=dialog.open?libraryModal:view==='offline'?pageLibrary:null;
 if(!state)return;
 if(action==='library-tab'||action==='offline-tab')return switchLibrary(state,id);
 if(action==='library-back'){
  if(state===pageLibrary)closeDialog();else refreshLibrary(state);
  dialog.scrollTop=state.offset||0;return;
 }
 if(action==='library-search'||action==='library-clear'){
  if(action==='library-clear'){state.filters={};state.event='';if(state===pageLibrary)offlineEvent='';}
  else state.filters.query=$(state===pageLibrary?'#offline-query':'#library-query')?.value.trim()||'';
  refreshLibrary(state);return;
 }
 const {list}=libraryRows(state);
 if(action==='library-random'){
  const options=list.filter(row=>!row.reason);
  if(!options.length)return;
  id=options[randomSeed()%options.length].id;
  action=state.role==='opponent'?'library-opponent':'library-list';
 }
 const row=list.find(row=>row.id===id);
 if(!row)return;
 if(action==='library-star'){
  const offset=dialog.scrollTop;
  if(!toggleLibraryStar(row))return;
  if(state===pageLibrary)render();
  if(row.favorite&&libraryCategory(state)==='favorite'&&dialog.open){if(state===pageLibrary)closeDialog();else refreshLibrary(state);return;}
  if(dialog.open&&dialog.querySelector?.('.library-detail'))libraryDetails(state,row);
  else if(state!==pageLibrary)refreshLibrary(state);
  dialog.scrollTop=offset;return;
 }
 if(action==='library-list'||action==='offline-list'){
  state.offset=dialog.scrollTop;libraryDetails(state,row);return;
 }
 libraryUse(row,action);
}
async function libraryChange(e){
 const [prefix,key]=e.id.split('-'),state=prefix==='offline'?pageLibrary:libraryModal;
 if(!state)return;
 if(key==='category')return switchLibrary(state,e.value);
 state.optionsOpen=true;
 if(key==='event'){if(state===pageLibrary)offlineEvent=e.value;else state.event=e.value;}
 else if(key==='sort'||key==='layout')state[key]=e.value;
 else state.filters[key]=e.value;
 const query=$('#'+prefix+'-query');
 if(typeof query?.value==='string')state.filters.query=query.value.trim();
 refreshLibrary(state);
 $('#'+e.id)?.focus({preventScroll:true});
}
function endurancePool(d){
 // Only curated decks: never include a user's unpublished decks or imported friends.
 const pool=new Map();
 const {mine:own,friends,...catalogue}=deckGroups();
 for(const group of Object.values(catalogue)){
  for(const o of group){
   if(!sameDeckFormat(d,o)||matchBlockReason(d,[o]))continue;
   const id=deckSignature(o);
   if(!pool.has(id))pool.set(id,displayDeck(o));
  }
 }
 return [...pool.values()];
}
function offlineDeckReason(d){
 if(!d)return 'まずは自分のデッキを登録してください。';
 if(deckFormat(d)!=='original')return 'オリジナルのデッキを選んでください。';
 return matchBlockReason(d,[d]);
}
function streakSides(history=[]){
 const rows=[0,1].map(side=>{
  const games=history.filter(r=>r?.first===side);
  if(!games.length)return '';
  const n=result=>games.filter(r=>r.result===result).length;
  return (side?'後攻':'先攻')+' '+n('勝利')+'勝'+n('敗北')+'敗'+(n('引き分け')?' '+n('引き分け')+'分':'');
 });
 return rows.filter(Boolean).join(' ／ ');
}
function renderEndurance(){
 const {run,best,last}=book,d=run?.deck||myDeck(),reason=bookError||offlineDeckReason(d);
 const rival=run&&nextOpponent(run),trend=streakReport(book.history);
 shell(`${pageHead('連勝チャレンジ','デッキ固定 ・ 相手は毎回ランダム ・ 常に最強CPU','','WIN STREAK')}
 <section class="panel circuit-score"${deckMat(run?.deck)}>
 <div><small>${run?'現在の記録':'自己ベスト'}</small><strong>${run?.wins??best?.wins??0}<span> 連勝</span></strong><p>${esc(run?.deck.name||best?.name||'最初の1勝を目指そう')}</p></div>
 ${best?.wins?'<button class="btn sm" data-action="share-best">ベストを共有</button>':''}
 ${run?`<div><small>自己ベスト</small><b>${best?.wins||0} 連勝</b></div>`:''}
 </section>
 ${run?`<section class="panel circuit-tile"><div class="circuit-cover">${miniDeck(rival)}<div><small>第${run.attempt}戦 ・ ${run.checkpoint?'対戦中':'次の相手'}</small><h3>${esc(rival.name)}</h3></div></div>
 <p>挑戦開始時の構成で続行します。元のデッキを編集しても構成は変わりません。</p></section>`:chooseOfflineDeck(d)}
 ${reason?notice(esc(reason),'amber'):''}
 <button class="btn primary full mt16" data-action="endurance-play" ${reason||enduranceBusy?'disabled':''}>${enduranceBusy?'相手を準備中…':run?(run.checkpoint?'中断した試合を再開':`第${run.attempt}戦に進む`):'このデッキで挑戦する'}</button>
 ${run?'<button class="btn ghost full mt16" data-action="endurance-retire">挑戦を終了する</button>':''}
 <section class="panel circuit-rules">
 <strong>この構成の最高記録　${deckBest(book,d)}連勝</strong>
 ${run?`<p class="small">自己ベスト更新まであと${Math.max(1,(best?.wins||0)+1-run.wins)}勝</p>`:''}
 <progress class="journey-meter" max="100" value="${run?.wins||0}" aria-label="100連勝への進み具合"></progress>
 <small>${(run?.wins||0)>=100?'100連勝達成！':'100連勝まであと'+(100-(run?.wins||0))+'勝'}${run?.savedAt?' ・ 保存 '+new Date(run.savedAt).toLocaleTimeString('ja-JP'):''}</small>
 ${last?.reason?`<p>前回の敗因（対 ${esc(last.opponent)}）<br>${esc(last.reason)}</p>`:''}
 </section>
 <p class="small">オリジナル限定。最強CPUは初手と山札を調整します。</p>
 <details class="panel circuit-rules simple-fold" data-fold="streak"><summary>チャレンジのルール</summary><p>先攻・後攻は毎試合ランダム。大会・新弾デッキや解放済みのレジェンドなどから、同じデッキが続けて選ばれることもあります。</p>
 <p>100勝を超えても続行。引き分けは連勝数を保って再抽選、両者敗北は終了です。対戦中の進行と自己ベストはこの端末に自動保存します。</p></details>
 ${Array.isArray(book.history)&&book.history.length?`<details class="panel circuit-rules"><summary>対戦履歴 ・ 直近${book.history.length}戦</summary>
  <p>${trend.wins}勝 ${trend.losses}敗 ${trend.draws}分${trend.rate==null?'':` ・ 勝率${trend.rate}%（引き分けを除く）`}</p>
  ${trend.opponent?`<p>次の練習相手におすすめ　${esc(trend.opponent)}（直近で${trend.count}敗）</p>`:''}
  <p class="small">${streakSides(book.history)}</p><ol class="lab-run-history">${book.history.map(r=>`<li><b>${esc(r?.result||'')}</b><div>対 ${esc(r?.opponent||'')}<small>${esc(r?.name||'')} ・ 第${Number(r?.attempt)||1}戦${r?.first===0?' ・ 先攻':r?.first===1?' ・ 後攻':''}${Number.isSafeInteger(r?.turn)?' ・ '+r.turn+'ターン':''}${r?.personalBest?' ・ 自己ベスト更新':''}</small></div></li>`).join('')}</ol></details>`:''}
 ${book.records?.length?`<details class="panel circuit-rules"><summary>歴代記録 ・ 上位10件</summary>
 <ol>${book.records.map(r=>`<li><b>${r.wins}連勝</b>　${esc(r.name)}<br><small>${r.ended?new Date(r.ended).toLocaleDateString('ja-JP')+' ・ ':''}${r.retired?'途中終了':'敗北'} ・ 対 ${esc(r.opponent)}</small></li>`).join('')}</ol></details>`:''}
 ${last?`<section class="panel"><small>前回の記録 ・ ${last.retired?'途中終了':'敗北'}</small><h3>${last.wins}連勝　${esc(last.name)}</h3><p class="small">最後の相手　${esc(last.opponent)}</p></section>`:''}`);
}
function storeRun(next){
 try{book=saveBook(appLocalStorage(),book,next);return true;}
 catch(e){toast(e.message);return false;}
}
function checkpointEndurance(){
 manualUI.offline=!!battle.offline;
 const tag=battle.endurance;
 if(!tag){manualUI.endurance=null;return;}
 const status=gameOutcome(battle.state);
 if(!battle.enduranceResult){
  const previousBest=book.best?.wins||0;
  const bookBefore=book,updated=updateRun(book,battle,status,encodeBattleData);
  if(updated!==book&&!storeRun(updated)){
   manualUI.endurance={...tag,error:true};return;
  }
  if(status)battle.enduranceResult={wins:tag.wins+Number(battle.state.winner===0),
   ended:battle.state.winner===1||status==='mutual-loss',best:book.best?.wins||0,
   next:book.run?nextOpponent(book.run).name:''};
  if(battle.enduranceResult?.ended&&updated!==bookBefore)insightCount?.('streak',streakGroup(battle.enduranceResult.wins));
  if(status&&battle.state.winner===0&&book.best?.wins>previousBest){
   battle.enduranceResult.record=true;
   battle.enduranceResult.improvement=book.best.wins-previousBest;
   const message='自己ベスト更新！ '+book.best.wins+'連勝'+(previousBest?'（前回 '+previousBest+'連勝）':'');
   battle.labResult=[message,battle.labResult].filter(Boolean).join(' ／ ');
   toast(message);
   $('#toast').classList.add('honor-best');
  }
 }
 manualUI.endurance=battle.enduranceResult||tag;
}
async function playEndurance(){
 if(enduranceBusy||bookError)return;
 enduranceBusy=true;
 try{
  if(!book.run){
   const d=myDeck(),reason=offlineDeckReason(d);if(reason)throw Error(reason);
   renderEndurance();
   const fixed=clone(displayDeck(d));
   await loadTournamentSources();
   if(view!=='endurance'||myDeck()?.id!==fixed.id||deckSignature(myDeck())!==deckSignature(fixed))return;
   if(!storeRun(startRun(book,fixed,endurancePool(fixed),uid())))return;
  }
  const run=book.run,o=nextOpponent(run);
  const reason=matchBlockReason(run.deck,[o]);if(reason)throw Error(reason);
  if(run.checkpoint){
   const next=decodeBattleData(run.checkpoint);
   validateBattleResume(next,ENGINE_VERSION,getLegalActions);
   if(next.endurance?.id!==run.id||next.endurance.attempt!==run.attempt||next.manualGame!==run.game||
    gameFinished(next.state)||deckSignature(next.decks[0])!==deckSignature(run.deck)||deckSignature(next.decks[1])!==deckSignature(o))
     throw Error('保存された試合を確認できません。');
   next.state.enduranceCPU=true;
   aiPlayback?.dispose();aiPlayback=null;aiPlaybackBattle=null;battle=next;battleUndo=[];selectedHand=null;
   manualUI=newBattleUI();view='manual';render();window.scrollTo(0,0);scheduleAI();
  }else{
   beginManualBattle(run.deck,o,{endurance:{id:run.id,attempt:run.attempt,wins:run.wins},firstPlayer:randomSeed()%2});
   if(battle?.endurance&&!manualUI.endurance?.error)toast('第'+(run.wins+1)+'戦　対 '+o.name);
  }
 }finally{
  enduranceBusy=false;
  if(view==='endurance')renderEndurance();
 }
}
function offlineAction(action,id){
 if(action.startsWith('offline-'))return libraryAction(action,id);
 if(action==='endurance-retry'){render();return;}
 if(action==='endurance-play'&&view==='endurance')return playEndurance();
 if(action==='endurance-next'&&view==='manual'&&battle?.enduranceResult&&book.run?.id===battle.endurance.id&&book.run.attempt===battle.endurance.attempt+1)return playEndurance();
 if(action==='endurance-retire'&&book.run)showDialog('連勝チャレンジを終了しますか？',`<p>${book.run.wins}連勝で記録を確定します。終了するとこの挑戦は再開できません。</p>`,'<button class="btn" data-action="close-dialog">キャンセル</button><button class="btn primary" data-action="endurance-stop">終了する</button>');
 if(action==='endurance-stop'&&book.run&&storeRun(finishRun(book,true))){
  if(battle?.endurance){clearTimeout(battleTimer);aiPlayback?.dispose();aiPlayback=null;aiPlaybackBattle=null;battle=null;}
  closeDialog();render();
 }
}

function honorFacts(hours=Math.floor(playtimeSnapshot().totalMs/3600000)){
 const totals=manualRecordTotals();
 // The strongest-CPU mode keeps separate results and never enters manualResults.
 let strongest=0,losses=0,expert=0;
 for(const r of Object.values(saved.strongestCPUResults||{})){
  if(Number.isSafeInteger(r?.wins)&&r.wins>0)strongest+=r.wins;
  expert+=strongestCount(r?.expert?.wins);
  if(Number.isSafeInteger(r?.losses)&&r.losses>0)losses+=r.losses;
 }
 const facts={wins:totals.wins+strongest,games:totals.decided+totals.draws+strongest+losses,strongest,expert,
  hours,streak:book.best?.wins||0,...legendHonorFacts(saved)};
 return facts;
}
function activeProfile(){
 return availableProfile(career.profile,frameProgress(career,honorFacts()));
}
function syncHonors(facts){
 let next=unlockHonors(career,facts,career.honorsInitialized?Date.now():0);
 const unlockedFrames=[...frameProgress(next,facts).unlocked];
 if(unlockedFrames.length!==(next.unlockedFrames||[]).length)next={...next,unlockedFrames};
 if(next===career){career.honorsInitialized=true;return false;}
 keepCareer(next);
 return true;
}
function honorsHTML(options){
 const facts=honorFacts();
 syncHonors(facts);
 return collectionHTML(career,facts,options);
}
function refreshHonors(panel,action,id,index){
 if(action==='honor-equip'){
  const next=equipHonor(career,id===career.equipped?'':id);
  if(next===career)return;
  keepCareer(next);
  const badge=document.querySelector?.('[data-player-honor]');
  if(badge)badge.innerHTML=next.equipped?honorBadge(equippedHonor(next)):'';
  toast(next.equipped?findHonor(id).name+' を装備しました':'称号を外しました');
 }
 if(!panel){render();return;}
 const options={open:panel.open,filter:panel.dataset.filter,page:Number(panel.dataset.page)};
 if(action==='honor-filter'){options.filter=id;options.page=0;}
 if(action==='honor-page')options.page=index;
 const template=document.createElement('template');
 template.innerHTML=honorsHTML(options);
 const updated=template.content.firstElementChild;
 panel.replaceWith(updated);
 const focus=action==='honor-page'?updated.querySelector('.honor-count'):
  [...updated.querySelectorAll('button')].find(b=>b.dataset.action===action&&b.dataset.id===id);
 if(action==='honor-page')focus.tabIndex=-1;
 focus?.focus({preventScroll:true});
 if(action==='honor-page')focus.scrollIntoView({block:'start'});
}
let lastHonorHour=-1;
function checkTimeHonors(ms){
 const hours=Math.floor(ms/3600000);
 if(hours===lastHonorHour)return;
 lastHonorHour=hours;
 if(syncHonors(honorFacts(hours)))for(const panel of document.querySelectorAll('[data-honor-panel]'))refreshHonors(panel);
}
function rankMenu(){
 const rank=cpuRank(career.points),d=myDeck(),ok=d&&deckFormat(d)===ORIGINAL&&!validateDeck(d).length;
 showDialog('CPUランク戦',`<div class="lab-panel"${deckMat(d)}><div class="lab-row"><strong>${rank.name}</strong><b>${career.points} pt</b></div>
 <progress max="100" value="${rank.next?100-rank.remaining:100}" aria-label="ランク進捗"></progress>
 <p>${rank.next?rank.next+'まであと'+rank.remaining+' pt':'最高ランクに到達'}</p>
 <p>勝利 ＋25 ／ 敗北 −15 ／ 引き分け ±0。100ptごとに昇降格します。結果はこの端末に保存されます。</p>
 <p>先攻・後攻はランダム。やり直しなし。上位では大会デッキが相手です。</p>
 <label for="lab-rank-deck">使用デッキ</label>
 <select class="field" id="lab-rank-deck" aria-label="ランク戦で使うデッキ">${saved.decks.map(x=>`<option value="${esc(x.id)}" ${x.id===d?.id?'selected':''}>${esc(deckTitle(x))}</option>`).join('')}</select>
 ${ok?'':'<p>対戦可能なオリジナルのデッキを選んでください。</p>'}</div>`,
 `<button class="btn primary" data-action="lab-rank-start" ${ok?'':'disabled'}>ランク戦を始める</button>`);
}
function startRanked(){
 const d=myDeck();
 if(!d||deckFormat(d)!==ORIGINAL||validateDeck(d).length)return rankMenu();
 if(battle&&!gameFinished(battle.state)){toast('進行中の対戦を終えてから挑戦してください');return;}
 const o=rankedOpponent(deckGroups(),career.points,o=>!matchBlockReason(d,[o]));
 if(!o){toast('対戦できる相手がいません');return;}
 closeDialog();beginManualBattle(d,o,{ranked:true,firstPlayer:randomSeed()%2});
}

function careerResult(){
 // Legacy summaries can award a recorded result without a recoverable board.
 if(battle.careerRecorded||battle.spectator||battle.practiceScenario||!battle.manualGame||
    !battle.decks?.[1]||!battle.decks[0]||!battle.state.players?.[0]?.shields)return;
 const s=battle.state,kind=gameOutcome(s);
 if(!['win','draw','mutual-loss'].includes(kind))return;
 const row=careerMatch(battle,{kind,turn:displayTurn(s),recipe:deckSignature(battle.decks[0]),opponent:deckTitle(battle.decks[1])});
 row.avatar=activeProfile();
 row.rivalRecipe=deckSignature(battle.decks[1]);
 row.colors=[...new Set(battle.decks[0].cards.flatMap(r=>cardCivilizations(card(r.id))))];
 const next=recordCareer(career,row,{boss:!!battle.decks[1].hero?.boss||!!characterEra(battle.challengeId)?.bosses.includes(battle.challengeId),streak:Math.max(book.best?.wins||0,(battle.endurance?.wins||0)+Number(!!battle.endurance&&s.winner===0))});
 battle.careerRecorded=true;
 if(next===career)return;
 battle.firstFinish=!career.games.length&&!career.honorStats.games;
 battle.firstVictory=s.winner===0&&!career.honorStats.wins&&!career.games.some(g=>g.winner===0);
 insightCount?.('battle',matchMode(battle));
 insightCount?.('milestone','finish',battle.manualGame);
 recordPublicTemplate();
 const delta=next.points-career.points;
 const before=cpuRank(career.points),after=cpuRank(next.points);
 battle.labResult=[battle.labResult,battle.ranked?`CPUランク戦　${before.i<after.i?'昇格！':before.i>after.i?'降格 ':''}${after.name}　${next.points} pt（${delta>0?'+':''}${delta}）`:''].filter(Boolean).join(' ／ ');
 keepCareer(next);
 if(battle.labResult)toast(battle.labResult);
}
function unfinishedEra(){
 const done=id=>characterCleared(id,saved.heroProgress,saved.manualResults);
 return CHARACTER_ERAS.map(e=>{
  const ids=[...e.normal,...e.bosses];
  return {era:e,wins:ids.filter(done).length,total:ids.length};
 }).filter(x=>x.wins&&x.wins<x.total).sort((a,b)=>a.total-a.wins-(b.total-b.wins))[0];
}
function progressPanel(){
 const rows=career.games;
 const cleared=CHARACTER_ERAS.flatMap(e=>[...e.normal,...e.bosses]);
 const wins=cleared.filter(id=>characterCleared(id,saved.heroProgress,saved.manualResults)).length;
 const next=unfinishedEra(),mine=myDeck();
 const retry=mine&&!battle&&!edit&&!updateResumeRecovery&&rows.length>=2?practiceRival(mine,deckGroups()):null;
 const trend=saved.decks.flatMap(deck=>{
  const games=rows.filter(x=>x.deck===deck.id&&[0,1].includes(x.winner));
  if(!games.length)return [];
  const latest=games.slice(0,5),before=games.slice(5,10);
  const score=a=>a.filter(x=>x.winner===0).length;
  let best=0,run=0;
  for(const x of games){run=x.winner===0?run+1:0;best=Math.max(best,run)}
  return [`<li><strong>${esc(deckTitle(deck))}</strong> · 最高${best}連勝
   <p>直近${latest.length}戦で${score(latest)}勝${before.length===5?'（前の5戦は'+score(before)+'勝）':''}</p>
   <div class="growth-results" aria-label="古い順の勝敗">${games.slice(0,10).reverse().map(x=>x.winner===0?'<b>勝</b>':'<span>負</span>').join('')}</div></li>`];
 });
 if(!rows.length&&!wins&&!book.best?.wins)return '';
 return `<section class="panel growth-panel"><h3>これまでの挑戦</h3>
 <p>自己ベスト ${book.best?.wins||0}連勝　·　レジェンド ${wins} / ${cleared.length}人撃破</p>
 ${rows.length?`<p class="small">前回のCPU戦　${rows[0].winner===0?'勝利':rows[0].winner===1?'敗北':'引き分け'} · ${esc(rows[0].opponent)}戦</p>`:''}
 ${next?`<button class="btn full" data-action="nav" data-view="challenge" data-era="${esc(next.era.id)}">${esc(next.era.label)}の続きへ ・ あと${next.total-next.wins}人</button>`:''}
 ${retry?`<details><summary>${esc(deckTitle(mine))}で苦手な相手に再挑戦</summary><p>${esc(retry.opponent.name)}戦 ・ ${retry.m.wins}勝${retry.m.losses}敗</p><p>${retry.tip}</p><button class="btn" data-action="practice-weak" data-id="${esc(retry.opponent.id)}">この相手と練習する</button></details>`:''}
 ${trend.length?`<details><summary>デッキ別の成長記録</summary><p class="small">端末に残る手動CPU戦のうち、勝敗がついた試合を集計。編集前も含め、右端が最新です。</p><ul>${trend.join('')}</ul></details>`:''}</section>`;
}
function compareRecipes(d,previous){
 const result=recipeComparison(career.games,d.id,deckSignature(previous),deckSignature(d));
 return '変更前 '+result.before+' → 現在 '+result.after+
  (result.delta===null?'':'（'+(result.delta>0?'+':'')+result.delta+'ポイント）');
}
function careerHTML(){
 const rows=career.games,r=careerSummary(rows);
 const latest=rows.slice(0,5),{best,fastest}=personalBest(rows);
 const stat=line=>{
  const [percent,record]=line.split('（');
  return record?`<b>${percent}</b><small>${record.slice(0,-1)}</small>`:'<b>—</b><small>記録なし</small>';
 };
 const versions=saved.decks.flatMap(d=>{
  if(!rows.some(g=>g.deck===d.id))return [];
  const current=deckSignature(d);
  const prev=deckRevisions(saved,'mine',d.id).find(r=>deckSignature(r.deck)!==current)?.deck;
  if(!prev)return [];
  return [`<p>${esc(deckTitle(d))}　${compareRecipes(d,prev)}</p>`];
 });
 return `<section class="lab-panel"><div class="lab-row"><strong>手動CPU戦の傾向</strong><span>${cpuRank(career.points).name} · ${career.points} pt</span></div>
 <p>この端末で記録した直近${rows.length}戦（最大200戦）。勝率は勝敗がついた試合で計算します。</p>
 ${rows.length?`<div class="lab-stats"><div>先攻${stat(r.first)}</div><div>後攻${stat(r.second)}</div><div>平均決着<b>${r.average}</b><small>ターン</small></div></div>
 ${best?`<p>最高 ${best}連勝${fastest?`　最短勝利 ${fastest.turn}ターン（対 ${esc(fastest.opponent)}）`:''}</p>`:''}
 <details><summary>苦手な相手・マナと手札</summary><p>敗戦のある相手を負けた割合が高い順に表示。対戦数が少ない場合は参考値です。</p>
 ${r.rivals.map((x,i)=>`<p>${i+1}. ${esc(x.name)}　勝率 ${x.score}</p>`).join('')||'<p>まだ敗戦はありません。</p>'}
 <p>3ターン目までにマナを置かなかった試合　${r.early}</p><p>マナを置く前に手札が1枚以下　${r.low}</p>
 <p>マナを置く場面を記録できた試合が対象です。意図的な見送りも含まれます。</p></details>
 <details><summary>直近の対戦の見どころ</summary>${latest.map(x=>`<div class="lab-line"><b>${smallAvatar(x.avatar)}${x.winner===0?'勝利':x.winner===1?'敗北':'引き分け'}　対 ${esc(x.opponent)}</b> · ${esc(x.turn)}ターン</div>
 ${[0,1].includes(x.first)?`<p>${x.first===0?'先攻':'後攻'}${Number.isInteger(x.shields)?'　残りシールド '+x.shields+'枚':''}${Number.isInteger(x.handLeft)?'　手札 '+x.handLeft+'枚':''}${x.early?'　序盤にマナを見送り':''}</p>`:''}${(Array.isArray(x.highlights)?x.highlights:[]).map(y=>`<p>T${esc(y?.turn)}　${esc(y?.text)}</p>`).join('')}`).join('')}</details>
 <details><summary>デッキ変更前後の勝率</summary><p>カード構成が異なる直近の履歴と比較します。対戦相手や先攻・後攻の違いも含む参考値です。</p>${versions.join('')||'<p>デッキを編集して対戦すると、保存履歴の直前の構成と比較できます。</p>'}</details>`:'<p>CPUと対戦すると、先攻・後攻別の勝率や決着ターンを表示します。</p>'}</section>`;
}

function renderDuelHub(){
 shell(`${pageHead('遊び方を選ぶ','','','PLAY')}
 ${battle?.state.winner===null?'<button class="btn full mt16" data-action="nav" data-view="manual">中断した対戦を再開</button>':''}${activeTournament()&&!activeTournament().champion?'<button class="btn full mt16" data-action="tournament-open">トーナメントの続きから</button>':''}
 ${!battle?quickEntry(true):''}
 <section class="duel-mode-grid" aria-label="対戦方法">
  ${routeCard({title:'CPUと対戦',note:'自分のデッキで挑む',iconName:'battle',action:'prepare-match',target:'manual',creature:'manualMenu'})}
  ${routeCard({title:'オンライン対戦',note:'友達と対戦・ランダム対戦',iconName:'account',target:'online',creature:'online'})}
  ${routeCard({title:'CPUランク戦',note:`${cpuRank(career.points).name} · ${career.points} pt`,iconName:'battle',action:'lab-rank',creature:'collection'})}
  ${routeCard({title:'最強CPU戦',note:'最強の相手に挑戦',iconName:'bolt',target:'strongest',creature:'strongest'})}
  ${routeCard({title:'連勝チャレンジ',note:book.run?book.run.wins+'連勝中 ・ 続きから':'デッキ固定で連勝に挑む',iconName:'battle',target:'endurance',creature:'endurance'})}
  ${routeCard({title:'レジェンドデュエル',note:`全${CHARACTER_ERAS.reduce((n,e)=>n+e.normal.length+e.bosses.length,0)}人に挑戦`,iconName:'spark',target:'challenge',creature:'challenge'})}
  ${routeCard({title:'大会・新弾デッキ',note:eventUpdate()||'大会・新弾・動画や記事の構築に挑む',iconName:'decks',target:'offline',creature:'offline'})}
  ${routeCard({title:'トーナメント',note:'4〜32デッキで開催',iconName:'shield',action:'tournament-open',creature:'tournament'})}
  ${routeCard({title:'CPU同士を観戦',note:'対戦を見届ける',iconName:'eye',action:'prepare-match',target:'spectate',creature:'analysisMenu'})}
  ${routeCard({title:'自動シミュレーション',note:'CPU同士で比較する',iconName:'bolt',action:'prepare-match',target:'auto',creature:'battle'})}
 </section>
 <section class="lesson-entry" aria-label="基本を練習">${routeCard({title:'チュートリアル',note:'基本を練習する',iconName:'help',target:'beginner',primary:true,creature:'manualMenu'})}</section>`);
}
function renderRecords(){syncHonors(honorFacts());const manual=manualRecordTotals(),automatic=saved.history.reduce((n,r)=>n+(r.stats?.total||0),0);shell(`${pageHead('戦績・分析','対戦の記録から、次の一手を考えよう。','','YOUR RECORDS')}<section class="panel records-manual"><small>保存された手動対戦の戦績</small><div class="records-score"><strong>${manual.wins}<small>勝</small></strong><strong>${manual.losses}<small>敗</small></strong></div><p class="small">全${manual.total}戦 · 引き分け ${manual.draws}戦 · 未決着 ${manual.unresolved}戦</p><p class="small">勝率 ${manual.decided?Math.round(manual.wins/manual.decided*100)+'%（勝敗のついた'+manual.decided+'戦）':'—'}</p><details class="simple-fold" data-fold="manual-stats"><summary>最近の試合・対戦分析</summary>${careerHTML()}</details></section>${onlineRecordsHTML(saved.onlineHistory,accountState.user?.uid,arenaUsage(appLocalStorage()))}${progressPanel()}<section class="records-links" aria-label="自動対戦の記録">${routeCard({title:'自動対戦の分析',note:'勝率・相性・改良前後の比較',iconName:'analysis',target:'analysis',creature:'analysisMenu'})}${routeCard({title:'自動対戦の履歴',note:'保存中 '+fmt(automatic)+'戦 · '+saved.history.length+'件',iconName:'history',target:'history',creature:'history'})}</section>${historyBackupHTML(saved)}`);}
async function weeklyCPU(slug,fromGuide=false){
 const origin=view,deckId=deckViewId;
 if(!slug)return libraryAction('library-open','opponent');
 const {opponents}=await import('./weekly-practice.js?v=0.722.104');
 if(view!==origin||fromGuide&&(edit||battle||updateResumeRecovery||view==='online'))return;
 const fromDeck=origin==='deck';
 if(fromDeck&&deckId!==deckViewId)return;
 const mine=fromDeck?saved.decks.find(d=>d.id===deckId):matchDeck();
 if(fromDeck&&(!mine||deckFormat(mine)!==ORIGINAL))return;
 const row=opponents.find(x=>x.slug===slug);
 if(!row)throw Error('環境デッキを選び直してください');
 const recipe=guideRecipe('#try='+encodeURIComponent(JSON.stringify(row)),registry);
 const cpu=parseDeckText(JSON.stringify(recipe));
 if(fromDeck){
  const reason=matchBlockReason(mine,[cpu]);
  if(reason){toast(reason);return;}
  saved.selected=mine.id;
 }
 randomOpponent={...cpu,category:'相手',weekly:row.slug,weeklyAdvice:row.counter};
 selectedFormat=ORIGINAL;selectedOpp=cpu.id;allOpp=false;opponentQuery='';
 prepareMatch(fromGuide||fromDeck?'manual':mode);
}
function prepareMatch(nextMode){if(!['manual','auto','spectate'].includes(nextMode))return;mode=nextMode;matchOptionsOpen=false;if(mode!=='auto')allOpp=false;comparisonId=null;closeDialog();view='battle';render();window.scrollTo(0,0);}
function stopStrongestWorker(){strongestWorker?.terminate();strongestWorker=null;if(strongestJob&&['pending','building'].includes(strongestJob.status))strongestJob.status='cancelled';}
function strongestLearningFor(deck){return normalizeStrongestLearning(saved.strongestCPULearning?.[strongestDeckKey(deck)],deck);}
function strongestDifficulty(){return view==='manual'&&battle?.strongestCPU?!!battle.strongestCPU.expert:expertMode;}
function strongestBuildFor(deck){return (saved.strongestCPUBuilds||[]).find(build=>!!build?.expert===strongestDifficulty()&&validStrongestBuild(build,deck,strongestLearningFor(deck)))||null;}
function strongestContextDeck(){return view==='strongest'?myDeck():view==='manual'&&battle?.strongestCPU&&battle.state.winner===0?battle.decks[0]:null;}
function strongestPreparing(deck){return !!deck&&strongestJob?.expert===strongestDifficulty()&&strongestJob.key===strongestDeckKey(deck)&&strongestJob.revision===strongestLearningFor(deck).revision&&['pending','building'].includes(strongestJob.status);}
function prepareStrongestBuild(deck){
 const errors=deck&&deckFormat(deck)===ORIGINAL?validateDeck(deck):['オリジナルのデッキを選択してください'],key=deck&&!errors.length?strongestDeckKey(deck):null,learning=key?strongestLearningFor(deck):null;
 const expert=strongestDifficulty();
 if(strongestJob&&(strongestJob.expert!==expert||strongestJob.key!==key||strongestJob.revision!==learning?.revision)){stopStrongestWorker();strongestJob=null;}
 const cached=key&&strongestBuildFor(deck);if(key&&!cached&&(!strongestJob||['done','cancelled'].includes(strongestJob.status))){
  const previousBuild=(saved.strongestCPUBuilds||[]).find(build=>!!build?.expert===expert&&validStrongestBuild(build,deck))||null;
  const job=strongestJob={key,expert,revision:learning.revision,learning,target:clone(deck),previousBuild:previousBuild?clone(previousBuild):null,status:'pending',completed:0,total:8};Promise.resolve().then(()=>runStrongestBuilder(job));
 }
 return cached;
}
let expertMode=false;
try{expertMode=appLocalStorage()?.getItem('lab.cpuLevel')==='expert';}catch{}
function restoreMatchOptions(){
 const last=resolveLastMatch(saved,validateDeck);
 if(!last||last.error||last.deck.id!==saved.selected)return;
 first=last.setup.first;count=last.setup.count;practice=last.setup.practice;
 if(last.opponent&&!last.setup.allOpp){
  randomOpponent=clone(last.opponent);selectedOpp=randomOpponent.id;
 }
}
function strongestCount(n){return Number.isSafeInteger(n)&&n>0?n:0;}
function strongestRecordHTML(deck){
 const totals=saved.strongestCPUResults?.[strongestDeckKey(deck)]||{};
 const stats=totals[expertMode?'expert':'normal']||{};
 const wins=strongestCount(stats.wins),losses=strongestCount(stats.losses),draws=strongestCount(stats.draws);
 const rate=wins+losses?(100*wins/(wins+losses)).toFixed(1)+'%':'—';
 return `<section class="boss-record" aria-label="最強CPU戦の戦績">
  <div class="boss-heading"><strong>このデッキの戦績</strong><span>${expertMode?'超高難易度':'最強'}</span></div>
  <div class="boss-numbers"><div><b>${rate}</b><span>勝率</span></div>
   <div><b>${wins}勝 ${losses}敗</b><span>${draws}引き分け</span></div>
   <div><b>${strongestCount(stats.best)}連勝</b><span>自己ベスト</span></div></div>
  <p>過去の記録を含む両難易度の合計　${strongestCount(totals.wins)}勝 ${strongestCount(totals.losses)}敗</p>
 </section>`;
}
function renderStrongestCPU(){
 const d=myDeck(),reason=d&&deckFormat(d)===ADVANCE?'このモードはオリジナル対応です':d?validateDeck(d)[0]:'挑戦するデッキを登録してください',cached=prepareStrongestBuild(d),building=strongestPreparing(d);
 const message=reason||(!cached&&!building?strongestJob?.error||'準備できませんでした。もう一度お試しください。':'');
 shell(`${pageHead('最強CPU戦','','','STRONGEST CPU')}<section class="panel strongest-setup"${deckMat(d)}><div class="lab-difficulty" role="group" aria-label="CPUの難易度"><button class="btn" data-action="cpu-level" data-id="normal" aria-pressed="${!expertMode}">最強</button><button class="btn" data-action="cpu-level" data-id="expert" aria-pressed="${expertMode}">超高難易度</button></div><p class="small">${expertMode?'公開情報から最大5手を比較し、次の反撃を予測します。':'自分のデッキに合わせて対戦相手を構築します。'}どちらの難易度もCPUの初手と山札の順番を調整します。</p><button class="btn full" data-action="select-my-deck">自分のデッキを選択</button><p class="strongest-selected">${esc(deckTitle(d)||'デッキ未選択')}</p>${message?`<p class="notice" role="status">${esc(message)}</p>`:''}<button class="btn primary full" data-action="${cached?'strongest-start':'strongest-build'}" ${reason||building?'disabled':''} ${building?'aria-busy="true"':''}>${building?'準備中…':'対戦'}</button></section>${!reason?strongestRecordHTML(d):''}`);
}
function runStrongestBuilder(job){
 if(strongestJob!==job||!strongestContextDeck()||job.key!==strongestDeckKey(strongestContextDeck())||job.revision!==strongestLearningFor(job.target).revision)return;job.status='building';const {environment,new:latest,starter,beginner}=deckGroups();const seeds=[...beginner,...environment,...latest,...starter].map(d=>({name:d.name,cards:clone(d.cards),format:'original'}));
 const receive=data=>{if(strongestJob!==job||job.status==='cancelled'||!strongestContextDeck()||job.key!==strongestDeckKey(strongestContextDeck())||job.revision!==strongestLearningFor(job.target).revision)return;
  if(data.type==='progress'){Object.assign(job,{completed:data.completed,total:data.total});render();}
  else if(data.type==='done'){if(!!data.build?.expert!==job.expert||!validStrongestBuild(data.build,job.target,job.learning)){receive({type:'error',message:'構築したデッキの対応状況を確認できませんでした'});return;}strongestWorker?.terminate();strongestWorker=null;job.status='done';saved.strongestCPUBuilds=[data.build,...(saved.strongestCPUBuilds||[]).filter(x=>x.key!==job.key||!!x.expert!==job.expert)].slice(0,6);persist();render();}
  else if(data.type==='error'){strongestWorker?.terminate();strongestWorker=null;job.status='error';job.error=data.message||'構築できませんでした。再構築してください。';render();}
 };
 try{if(typeof Worker==='undefined'){receive({type:'done',build:buildStrongestCPU(job.target,seeds,battleCards,{expert:job.expert,learning:job.learning,previousBuild:job.previousBuild})});return;}const worker=strongestWorker=new Worker(new URL('./strongest-cpu-worker.js?v=0.722.145',import.meta.url),{type:'module'});worker.onmessage=({data})=>receive(data);worker.onerror=()=>receive({type:'error',message:'構築処理を読み込めませんでした。再構築してください。'});worker.postMessage({target:job.target,seeds,cards:battleCards,expert:job.expert,learning:job.learning,previousBuild:job.previousBuild});}catch(e){receive({type:'error',message:e.message});}
}
function startStrongestBattle(){
 const d=myDeck(),build=d&&strongestBuildFor(d);if(!d||!build||validateDeck(d).length){toast('デッキの内容を確認してから、専用対策デッキを構築してください');render();return;}
 closeDialog();beginManualBattle(d,build.deck,{strongestCPU:{...build,expert:expertMode},practice:false});
}
function rematchStrongestBattle(){
 if(!battle?.strongestCPU||battle.state.winner===null)return;const d=clone(battle.decks[0]),build=strongestBuildFor(d)||(validStrongestBuild(battle.strongestCPU,d,strongestLearningFor(d))?battle.strongestCPU:null);
 if(!build){if(strongestPreparing(d))return;closeDialog();view='strongest';render();return;}closeDialog();beginManualBattle(d,build.deck,{strongestCPU:{...build,expert:!!battle.strongestCPU.expert},practice:false});
}
function showStrongestDeck(){const build=myDeck()&&strongestBuildFor(myDeck());if(!build)return;showDialog('最強CPUの40枚',`<div class="stack">${build.deck.cards.map(r=>`<div class="deck-detail-row">${previewArt(r.id,{artId:deckCardArt(build.deck,r.id)})}<div class="grow"><strong>${esc(card(r.id)?.name||r.id)}</strong><small>${r.count}枚</small></div><button class="btn sm" data-action="card-detail" data-id="${esc(r.id)}">詳細</button></div>`).join('')}</div>`);}
function recordStrongestOutcome(){
 if(!battle?.strongestCPU||battle.spectator||battle.practiceScenario||battle.strongestRecorded||!gameFinished(battle.state))return;
 const key=battle.strongestCPU.key,old=saved.strongestCPUResults?.[key]||{};
 const ids=Array.isArray(old.games)?old.games.slice(-32):[];
 if(battle.manualGame&&ids.includes(battle.manualGame)){battle.strongestRecorded=true;return;}
 const level=battle.strongestCPU.expert?'expert':'normal',stats=old[level]||{};
 const kind=gameOutcome(battle.state),won=battle.state.winner===0,lost=battle.state.winner===1||kind==='mutual-loss';
 const n=strongestCount;
 const update=row=>({wins:n(row.wins)+Number(won),losses:n(row.losses)+Number(lost),
  draws:n(row.draws)+Number(kind==='draw'),mutualLosses:n(row.mutualLosses)+Number(kind==='mutual-loss'),
  unresolved:n(row.unresolved)+Number(kind==='unresolved'||kind==='rematch')});
 const streak=won?n(stats.streak)+1:lost||kind==='draw'?0:n(stats.streak);
 const result={...old,...update(old),games:battle.manualGame?[...ids,battle.manualGame].slice(-32):ids,[level]:{...update(stats),streak,best:Math.max(n(stats.best),streak)}};
 saved.strongestCPUResults={...Object.fromEntries(Object.entries(saved.strongestCPUResults||{}).filter(([id])=>id!==key).slice(-49)),[key]:result};
 const learned=learnStrongestDefeat(saved.strongestCPULearning?.[key],battle);
 if(learned&&learned!==saved.strongestCPULearning?.[key])saved.strongestCPULearning={...Object.fromEntries(Object.entries(saved.strongestCPULearning||{}).filter(([id])=>id!==key).slice(-49)),[key]:learned};
 battle.strongestRecorded=true;persist();if(battle.state.winner===0)prepareStrongestBuild(battle.decks[0]);
}
function pageHead(title,sub,actions='',eyebrow='DECK LAB'){return `<div class="page-head"><div class="page-title"><div class="eyebrow">${eyebrow}</div><h1>${title}</h1>${sub?`<p>${sub}</p>`:''}</div>${actions}</div>`;}
const cardArt=createCardArt();cardArt.bind(document);bindPrintingImages(document);
function art(id,options={}){
 const c=card(id),back=c?.g2658Faces&&options.psychicStage!==undefined?c.g2658Faces[options.psychicStage]:options.dragheartField?c?.g2387Fortress:options.awakened&&(c?.g1085Back||c?.startCard?.back||c?.g1355LinkedFace||c?.dragheartBack);
 return cardArt.html(back?{...c,...back,faces:[],imageOverride:back.image,artId:options.artId,artBack:true}:{...c,artId:options.artId,...(c?.ritual||c?.forbiddenCore?{imageOverride:options.artId?undefined:c.image}:{})},options);
}
// Keep gameplay art pure. Only wrap individual cards on browsing screens, outside action buttons.
function cardGuide(id,artId){
 const c=card(id);
 if(!c||c.deckSelectionError||view==='manual'||view==='replay'||view==='online'||(running&&!running.paused&&view==='analysis'))return '';
 // "battle" is the deck selection screen before a match starts.
 const url=guideURL(view==='battle'?'setup':view,id,artId,location.hostname);
 if(!url)return '';
 const label=esc(c.name+'（'+(artId||id).toUpperCase()+'）の詳細・購入先を紹介サイトで見る');
 return `<a class="card-guide-link" href="${esc(url)}"${guideTarget()} aria-label="${label}" title="${label}"><span>詳細・</span>購入先<span class="guide-verb">を見る</span> ↗</a>`;
}
function withCardGuide(html,id,artId){
 const link=cardGuide(id,artId);
 return link?`<span class="card-guide-tile">${html}${link}</span>`:html;
}
function previewArt(id,options={}){
 return withCardGuide(art(id,options),id,options.artId);
}
function miniDeck(d){const ids=[...d.cards].filter(r=>card(r.id)).sort((a,b)=>(card(a.id).type==='creature'?0:1)-(card(b.id).type==='creature'?0:1)).slice(0,3);return `<span class="mini-deck">${ids.map(r=>art(r.id,{mini:true,artId:deckCardArt(d,r.id)})).join('')}</span>`;}
function dots(d){const colors=[...new Set(d.cards.flatMap(r=>cardCivilizations(card(r.id))))];return `<span class="color-dots">${colors.map(c=>`<span class="civ-dot" style="background:${color[c]}" title="${c}"></span>`).join('')}</span>`;}
function notice(text,kind=''){return `<div class="notice ${kind}">${icon('info',17)}<div>${text}</div></div>`;}
function deckCard(d){const chosen=saved.selected===d.id,errors=registrationErrors(d),unsupported=coverage(d).unsupported,cover=d.cards.find(r=>card(r.id)?.type==='creature')?.id||d.cards[0]?.id;return `<article class="deck-card home-deck-card ${chosen?'selected':''}"${deckMat(d)}><div class="home-deck-main"><button class="home-deck-thumb" data-action="view-deck" data-id="${esc(d.id)}" aria-label="${esc(deckTitle(d))}のリストを開く">${art(cover,{artId:deckCardArt(d,cover)})}</button><div class="home-deck-info"><div class="home-deck-heading"><h2><button data-action="view-deck" data-id="${esc(d.id)}" title="${esc(deckTitle(d))}">${esc(deckTitle(d))}</button></h2><div class="home-deck-utilities"><button class="icon-btn home-deck-favorite ${d.favorite===true?'is-favorite':''}" data-action="toggle-deck-favorite" data-id="${esc(d.id)}" aria-pressed="${d.favorite===true}" aria-label="${esc(deckTitle(d))}をお気に入り${d.favorite===true?'から解除':'に登録'}" title="お気に入り${d.favorite===true?'を解除':'に登録'}">${icon('star',18)}</button><button class="icon-btn" data-action="deck-menu" data-id="${esc(d.id)}" aria-label="${esc(deckTitle(d))}の操作">${icon('settings',17)}</button></div></div><div class="home-deck-meta">${dots(d)}<span>${sum(d)}枚 · ${d.cards.length}種類</span></div>${tournamentByline(d)}${deckTagsHTML(d)}<div class="lab-deck-info">${esc(deckFolder(d.id))} ${career.games.some(x=>x.deck===d.id)?'CPU戦 '+winLine(career.games.filter(x=>x.deck===d.id)):''}</div><div class="home-deck-status">${deckSaveStatusHTML(d)}${chosen?'<span class="badge green">使用中</span>':''}<span class="${errors.length?'status-draft':unsupported?'status-pending':'status-ready'}">${errors.length?'編集中':unsupported?'効果対応待ち':'対戦可能'}</span></div></div></div><div class="home-deck-actions"><button class="btn soft deck-view-entry" data-action="view-deck" data-id="${esc(d.id)}">${icon('eye',14)}リスト</button><button class="btn" data-action="edit" data-id="${esc(d.id)}">${icon('edit',14)}編集</button><button class="btn primary" data-action="use-deck" data-id="${esc(d.id)}">${icon('play',14)}対戦</button></div></article>`;}
function playtimeSnapshot(){return playtimeSync?.snapshot()||playtime?.snapshot()||{totalMs:0,storageOK:true};}
function playtimeValue(){return formatPlayTime(playtimeSnapshot().totalMs);}
function updatePlaytimeDisplay(){const value=playtimeValue(),v=playtimeSnapshot();checkTimeHonors(v.totalMs);for(const el of document.querySelectorAll('[data-playtime-value]'))if(el.textContent!==value)el.textContent=value;for(const el of document.querySelectorAll('[data-playtime-note]'))el.textContent=playTimeStorageNote(v.storageOK,v.syncPhase);for(const el of document.querySelectorAll('[data-playtime-scope]'))el.textContent=v.syncPhase&&v.syncPhase!=='local'?'アカウントの累計':'このブラウザの累計';for(const el of document.querySelectorAll('[data-action="account-sync-playtime"]'))el.disabled=!accountState.user||v.syncPhase==='syncing';}
function initPlaytime(){if(playtime||typeof document.hasFocus!=='function')return;playtime=createPlayTimeTracker({onChange:value=>{playtimeSync?.capture(value);if(playtime)updatePlaytimeDisplay();}});let storage=null;try{storage=window.localStorage;}catch{}playtimeSync=createPlayTimeSync({storage,getLocal:()=>playtime.snapshot(),syncAccount:(uid,id,ms)=>accountClient.syncPlayTime(uid,id,ms),onChange:()=>updatePlaytimeDisplay()});const resume=()=>{playtime.flush();playtimeSync.capture();void playtimeSync.sync({force:true});};window.addEventListener('online',resume);window.addEventListener('pageshow',resume);}

const deckFolder=id=>Object.hasOwn(career.folders,id)?career.folders[id]:'';
function folderNames(){return [...new Set(saved.decks.map(d=>deckFolder(d.id)).filter(Boolean))]}
function collectionTools(){
 const folders=folderNames();
 if(!folders.includes(folderFilter))folderFilter='';
 return saved.decks.length?`<div class="lab-panel"><div class="lab-row"><label for="lab-folder">フォルダ</label>
 <select id="lab-folder" class="field"><option value="">すべて</option>${folders.map(f=>`<option value="${esc(f)}" ${folderFilter===f?'selected':''}>${esc(f)}</option>`).join('')}</select>
 <button class="lab-tab" data-action="lab-organize">整理・並べ替え</button></div></div>`:'';
}
function organizeDecks(){
 const list=arrangeDecks(saved.decks,career.order);
 showDialog('デッキを整理',`<div class="lab-panel"><p>ドラッグか矢印で移動。★は上に固定されます。フォルダと順番はこの端末に保存します。</p>
 ${list.map((d,i)=>`<div class="lab-sort" draggable="true" data-sort-id="${esc(d.id)}">
 <span>${d.favorite?'★ ':''}${esc(deckTitle(d))}<small>${esc(deckFolder(d.id)||'未分類')}</small></span>
 ${[-1,1].map(n=>`<button class="lab-tab" data-action="lab-move" data-id="${esc(d.id)}" data-to="${esc(list[i+n]?.id||'')}" aria-label="${esc(deckTitle(d))}を${n<0?'上':'下'}へ" ${!list[i+n]||!!list[i+n].favorite!==!!d.favorite?'disabled':''}>${n<0?'↑':'↓'}</button>`).join('')}
 <button class="lab-tab" data-action="lab-file" data-id="${esc(d.id)}">分類</button></div>`).join('')}</div>`);
}
function fileDeck(d){
 showDialog('フォルダを選ぶ',`<div class="lab-panel"><p>${esc(deckTitle(d))}</p><label>フォルダ名（空欄で未分類）<input class="field" id="lab-folder-name" maxlength="24" value="${esc(deckFolder(d.id))}" placeholder="例　大会用"></label><div class="lab-row">${folderNames().map(f=>`<button class="lab-tab" data-action="lab-pick-folder" data-folder="${esc(f)}">${esc(f)}</button>`).join('')}</div></div>`,`<button class="btn primary" data-action="lab-save-folder" data-id="${esc(d.id)}">保存</button>`);
}
function reorderLocal(id,to){
 const next=moveDeck(career,saved.decks,id,to);
 if(next===career)return;
 const scroll=$('.dialog-content')?.scrollTop||0;
 keepCareer(next);homeOrder='selected';renderDecks();organizeDecks();
 const area=$('.dialog-content');if(area)area.scrollTop=scroll;
}
document.addEventListener('dragstart',event=>{
 const row=event.target.closest?.('[data-sort-id]');if(!row)return;
 dragDeckId=row.dataset.sortId;event.dataTransfer?.setData('text/plain',dragDeckId);
});
document.addEventListener('dragover',event=>{
 const row=event.target.closest?.('[data-sort-id]');if(!row||!dragDeckId)return;
 event.preventDefault();row.classList.add('is-over');
});
document.addEventListener('dragleave',event=>event.target.closest?.('[data-sort-id]')?.classList.remove('is-over'));
document.addEventListener('dragend',()=>{dragDeckId='';document.querySelectorAll?.('.lab-sort.is-over').forEach(x=>x.classList.remove('is-over'));});
document.addEventListener('drop',event=>{
 const row=event.target.closest?.('[data-sort-id]');if(!row||!dragDeckId||view!=='decks')return;
 event.preventDefault();row.classList.remove('is-over');reorderLocal(dragDeckId,row.dataset.sortId);dragDeckId='';
});
function practiceRival(d,choices){
 if(!d)return;
 const recipe=deckSignature(d);
 const rows=career.games.filter(row=>row.deck===d.id&&row.recipe===recipe&&row.rivalRecipe);
 const targets=matchups(rows).filter(m=>m.losses>=2&&m.losses>m.wins);
 if(!targets.length)return;
 const pool=libraryIndex(choices,deckSignature).map(r=>r.deck);
 for(const m of targets){
  const rivals=pool.filter(o=>deckSignature(o)===m.recipe&&characterAvailable(o));
  if(rivals.length!==1||matchBlockReason(d,rivals))continue;
  const lost=rows.filter(row=>row.rivalRecipe===m.recipe&&row.winner===1);
  const tip=lost.filter(x=>x.early===true).length*2>=lost.length?'序盤に使えるカードを手札に残してみよう。':
   lost.filter(x=>x.low===true).length*2>=lost.length?'手札が残り1枚以下になる前に、次の手札を確保しよう。':'負けた場面を思い出して、カードを使う順番を変えてみよう。';
  return {opponent:rivals[0],m,tip};
 }
}
function opponentChart(d,rows,choices){
 const matches=matchups(rows),pool=matches.some(m=>m.losses>m.wins)?libraryIndex(choices,deckSignature).map(r=>r.deck):[];
 if(!matches.length)return '<p class="small">この構成で手動CPU戦を終えると、相手別の勝率を表示します。</p>';
 let suggestions=0;
 const practice=practiceRival(d,choices);
 const bars=matches.map(m=>{
  let advice='';
  const quick=practice&&practice.m.recipe===m.recipe?`<p>${practice.tip}</p><button class="btn" data-action="practice-weak" data-id="${esc(practice.opponent.id)}">この相手と練習する</button>`:'';
  if(m.losses>m.wins&&suggestions<3){
   const candidates=pool.filter(o=>m.recipe?deckSignature(o)===m.recipe:deckTitle(o)===m.name);
   if(candidates.length===1){
    const ideas=deckAdvice({deck:d,stats:m,results:[{stats:m,opponent:candidates[0]}]},registry);
    const idea=ideas.find(x=>x.kind==='guard')||ideas[0];
    if(idea){
     suggestions++;
     const url=guideURL('deck',idea.add.id,null,location.hostname);
     const cuts=idea.cuts.length?idea.cuts:[{...idea.out,amount:idea.amount}];
     advice=`<details><summary>対策候補 ・ ${esc(idea.add.c.name)} ×${idea.amount}</summary>
      <p>${esc(idea.reason)} ${esc(idea.context)}</p>
      <p>抜く候補　${cuts.map(x=>esc(x.c.name)+' ×'+x.amount).join('、')}<br>${esc(idea.trade)}</p>
      ${url?`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">カード詳細・購入先を見る ↗</a>`:''}</details>`;
    }
   }
  }
  return `<section><strong>${esc(m.name)}</strong><span>${m.rate}%　${m.wins}勝${m.losses}敗</span><progress aria-label="勝率" max="100" value="${m.rate}"></progress>${quick}${advice}</section>`;
 });
 return `<div class="journey-chart"><h3>対戦相手別の勝率</h3><small>今の構成での手動CPU戦。引き分けを除き、少ない試合数は参考値です。</small>${bars.slice(0,5).join('')}${bars.length>5?`<details><summary>残り${bars.length-5}件を表示</summary>${bars.slice(5).join('')}</details>`:''}</div>`;
}
function deckProgressHTML(d){
 const name=id=>esc(card(id)?.name||id),previous=deckRevisions(saved,'mine',d.id)[0]?.deck;
 const choices=deckGroups(),pairs=commonPairs(d,[...choices.environment,...choices.champion].filter(o=>sameDeckFormat(o,d)));
 const rows=career.games.filter(x=>x.deck===d.id),score=deck=>winLine(rows.filter(x=>x.recipe===deckSignature(deck)));
 const changes=previous?deckCardChanges(previous,d):[];
 return `<details class="lab-panel"><summary>構成の比較・相手別勝率と対策</summary>
 <p>手動CPU戦の勝率　現在 ${score(d)}${previous?' ／ 変更前 '+score(previous):''}</p>
 ${changes.length?`<div class="lab-compare">${[-1,1].map(n=>`<div><b>${n<0?'抜いたカード':'加えたカード'}</b>${changes.filter(x=>n*x.count>0).map(x=>`<p>${name(x.id)} ×${Math.abs(x.count)}</p>`).join('')||' —'}</div>`).join('')}</div>`:previous?'枚数の変更なし':'保存履歴ができると変更点を表示します。'}
 ${opponentChart(d,rows.filter(x=>x.recipe===deckSignature(d)),choices)}
 <p>環境・優勝デッキで一緒に採用されたカード（同じカードの組み合わせは1件）</p>
 ${pairs.map(x=>`<p>${name(x.id)} ＋ <strong>${name(x.other)}</strong> · ${x.n}件</p>`).join('')||'<p>複数の構成で確認できた候補はありません。</p>'}</details>`;
}
function renderDecks(){const tools=collectionTools(),total=saved.history.reduce((s,r)=>s+(r.stats?.total||0),0),tags=[...new Set(saved.decks.flatMap(d=>normalizeDeckTags(d.tags)))];if(homeTag&&!tags.includes(homeTag))homeTag='';const list=arrangeDecks(saved.decks,career.order).filter(d=>(!folderFilter||deckFolder(d.id)===folderFilter)&&deckHasTag(d,homeTag)&&norm(deckSearchText(d)+' '+normalizeDeckTags(d.tags).join(' ')).includes(norm(homeQuery))).sort((a,b)=>Number(b.favorite===true)-Number(a.favorite===true)||(homeOrder==='name'?deckTitle(a).localeCompare(deckTitle(b),'ja'):homeOrder==='updated'?String(b.updated||b.created||'').localeCompare(String(a.updated||a.created||'')):0));shell(`<div class="home-collection">${pageHead('マイデッキ','デッキを選んで、すぐに対戦。',`<button class="btn primary home-new-deck" data-action="new-deck">${icon('plus',16)}新しいデッキ</button>`,'YOUR COLLECTION')}${libraryButton('browse')}<details class="panel mb16 simple-fold" data-fold="collection"><summary>デッキ管理・バックアップ${folderFilter?'（'+esc(folderFilter)+'）':''}</summary>${tools}${saved.decks.length?'<button class="btn sm" data-action="manage-deck-deletion">選択して削除</button>':''}<p class="small">マイデッキと相手のデッキをファイルに保存します。復元では既存デッキを残し、内容を確認した上で追加します。履歴・プレイマットは含みません。</p><div class="row gap8 wrap"><button class="btn" data-action="deck-backup">まとめて保存</button><button class="btn" data-action="deck-restore">ファイルから復元</button></div><input type="file" id="deck-restore-file" accept=".json,application/json" hidden><div class="home-summary" aria-label="保存と対戦の件数"><span><b>${saved.decks.length}</b> デッキ</span><span><b>${fmt(total)}</b> 戦</span><span>分析 <b>${saved.history.length}</b> 件</span></div></details>${saved.decks.length>3||homeQuery||tags.length||folderFilter?`<div class="home-deck-tools"><div class="search-wrap">${icon('search',16)}<input class="field" id="home-deck-search" aria-label="デッキ名で検索" placeholder="デッキ名で検索" value="${esc(homeQuery)}"></div><select class="field" id="home-deck-sort" aria-label="デッキの並び順"><option value="selected" ${homeOrder==='selected'?'selected':''}>お気に入り優先</option><option value="updated" ${homeOrder==='updated'?'selected':''}>更新した順</option><option value="name" ${homeOrder==='name'?'selected':''}>名前順</option></select></div>`:''}${tags.length?`<label class="home-tag-filter">タグで絞り込む<select class="field" id="deck-tag-filter"><option value="">すべて</option>${tags.map(tag=>`<option value="${esc(tag)}" ${homeTag===tag?'selected':''}>${esc(tag)}</option>`).join('')}</select></label>`:''}<div class="home-deck-list-caption"><span>${homeQuery||homeTag||folderFilter?list.length+' / '+saved.decks.length+'件を表示':'保存したデッキ'}</span></div><div class="deck-grid home-deck-grid">${list.map(deckCard).join('')}</div>${!list.length?`<div class="home-empty"><span>${icon(homeQuery?'search':'decks',26)}</span><h2>${homeQuery||homeTag?'該当するデッキがありません':'最初のデッキを作ろう'}</h2><p>${homeQuery||homeTag?'デッキ名やタグを変えて検索してください。':'「新しいデッキ」から、カードやスクショで登録できます。'}</p></div>`:''}<details class="home-guide"><summary>使い方・対応カードについて</summary><div class="mt16">${notice(`<strong>デッキを作って、対戦で確かめよう。</strong><br>「リスト」でカードと枚数を確認し、「編集」で構成を変更できます。「対戦」はCPUとの手動・自動対戦へ進みます。<br>同名でまとめた${fmt(cards.length)}種類を登録できます。効果を処理する対戦は${battleCards.length}種類に対応しています。`)}</div><p class="art-disclaimer">カード画像：タカラトミー公式カード検索。デッキ編集で再録の絵柄を選べます。</p></details></div>`);}

function curve(d){const values=Array(9).fill(0);for(const r of d.cards){const c=card(r.id);const cost=primaryCost(c);if(cost!==null)values[Math.min(cost,8)]+=r.count;}const max=Math.max(...values,1);return `<div class="curve">${values.map((n,i)=>`<div class="curve-col"><div class="curve-bar" style="height:${n/max*53}px"><span>${n||''}</span></div><small>${i===8?'8+':i}</small></div>`).join('')}</div>`;}
function clearPhoto(){if(photo?.url)URL.revokeObjectURL(photo.url);photo=null;}
function startEdit(d,{target='mine',tab=null}={}){const draft=readEditorDraft(appLocalStorage(),registry);if(!edit&&draft){pendingEditorStart={d,options:{target,tab}};showDialog('保管中の下書きがあります',`<p>${esc(draft.deck.name)} · ${sum(draft.deck)}枚の編集を再開できます。</p>`,'<button class="btn primary" data-action="resume-editor-draft">下書きの続きを編集</button><button class="btn" data-action="draft-start-new">下書きを破棄して選んだデッキを編集</button>');return;}draftBaseline='';editorReturnView=view==='deck'?'deck':target==='opponent'?'battle':'decks';editHistory=[];deckQuery='';editRole=target;edit=clone(d||{id:uid(),name:target==='opponent'?'新しい相手デッキ':'新しいデッキ',cards:[],format:target==='opponent'&&view==='battle'?matchFormat():ORIGINAL,category:target==='opponent'?'相手':'自分',created:new Date().toISOString()});if(target==='opponent'){comparisonId=null;allOpp=false;}query='';civ='';costFilter='';typeFilter='';finderScope='all';page=0;editTab=tab||(d?.cards?.length?'deck':'cards');clearPhoto();view='editor';render();window.scrollTo(0,0);}
function deckOrigin(d){
 return d?.tournament||(d?.historicalId?historicalProfile(d):null);
}
function deckTitle(d){
 const t=deckOrigin(d);
 if(!t)return d?.name;
 const source=environmentDecks.find(x=>x.id===d.templateId||x.id===d.historicalId||x.id===d.id);
 return deckNameForDisplay(d,source,t);
}
function displayDeck(d){
 const name=deckTitle(d);
 return name===d?.name?d:{...d,name};
}
function deckSearchText(d){
 const t=deckOrigin(d);
 return [deckTitle(d),d.name,t?.event,t?.player].join(' ');
}
function tournamentByline(d){
 const t=deckOrigin(d);
 if(!t)return '';
 const result=t.result==='掲載'?'掲載リスト':t.result||(t.id?.startsWith('champion-')?'優勝':'');
 const event=[shortEvent(t.event),result].filter(Boolean).join(' · ');
 return `<small class="deck-origin">${esc(event)}</small>${t.player?`<small class="deck-player">使用者：${esc(t.player)}</small>`:''}`;
}
function tournamentHTML(d){
 const h=historicalProfile(d),t=d.tournament||h;
 if(!t)return '';
 const link=(url,label)=>/^https:\/\/dm\.takaratomy\.co\.jp\//.test(url)?`<a class="details-link" href="${esc(url)}" target="_blank" rel="noopener">${label} ↗</a>`:'';
 const result=t.result||(h?.id?.startsWith('champion-')?'優勝':'');
 const event=h?.event||t.event,player=h?.player||t.player;
 const heading=h?'大会当時の40枚・当時の使用制限で対戦':d.historicalId?'大会リストを編集したデッキ':t.practice?'公式構成を参考にした練習用デッキ':'元の大会リスト';
 const note=h?'構成を変更した場合は、現在の使用制限で確認します。':d.historicalId?'当時の固定構成から変更されているため、現在の使用制限で確認します。':t.practice?t.adjustments:'現在の大会での使用可否は、最新の使用制限を確認してください。';
 return `<div class="tournament-note"><strong>${heading}</strong>
  <p>${esc(event)}${result?' · '+esc(result):''}<br>使用者：${esc(player)}</p>
  <p>${esc(note)}</p>
  ${link(h?.source||t.source,'公式の大会リストを確認')}
  ${t.resultSource?link(t.resultSource,'優勝結果の出典'):''}
  ${t.practice?link(t.regulation,'使用制限を確認'):''}
  <small>構成確認：${esc(h?.checkedAt||t.checkedAt)}</small></div>`;
}
const opponentMark=d=>defeatedBadgeHTML(isOpponentDefeated(d,saved.defeatedDecks,registry,saved.heroProgress));
function environmentProgressHTML(d,{target=false}={}){
 const p=environmentSupport(d,registry),complete=p.supportedCopies===p.totalCopies;
 return `<section class="environment-support ${target?'target-support':''}" aria-label="${esc(d.name)}の効果対応状況">${target?`${complete?'':'<span class="badge green">優先して対応中</span>'}<h3 class="mt8">${esc(d.name)}</h3>`:''}<div class="row spread mt8"><strong>効果対応 ${p.supportedCopies} / ${p.totalCopies}枚</strong><small>${p.supportedTypes} / ${p.totalTypes}種類</small></div><progress max="${p.totalCopies}" value="${p.supportedCopies}" aria-label="${esc(d.name)}の対応枚数"></progress>${target?`<p class="small">${complete?'40枚の効果に対応し、デッキ全体の自動対戦を検証済みです。手動・自動対戦に使えます。':'現在はカード効果を実装中です。この大会リストでの対戦は、残りの効果対応後に検証します。'}</p><ol class="support-roadmap"><li>1. カード効果</li><li>2. デッキ対戦の検証</li><li class="current">3. AI・分析の改善</li></ol>`:''}<details class="mt8"><summary>カードごとの対応を見る</summary><div class="environment-support-list mt8">${d.cards.map(r=>{const c=card(r.id);return `<div><button class="details-link" data-action="card-detail" data-id="${esc(c.id)}">${esc(c.name)}</button><span class="${c.supported?'':'muted'}">${r.count}枚${c.supported?'':' · 未対応'}</span></div>`;}).join('')}</div></details></section>`;
}
function championEntryHTML(role){return `<button class="btn soft full environment-entry" data-action="choose-champions" data-role="${role}" aria-label="${role==='opponent'?'相手':'自分'}の歴代優勝デッキを選ぶ"><span>歴代大会の優勝デッキ</span>${icon('chevron',13)}</button>`;}
async function openChampions(role=championRole){
 if(!['mine','opponent'].includes(role))throw Error('デッキの選択先を確認してください');
 if(!champions){const response=await fetch('champion-decks.json?v='+APP_VERSION,{cache:'no-cache'});if(!response.ok)throw Error('公式優勝デッキを読み込めませんでした');champions=resolveChampions(await response.json(),registry);}
 championRole=role;showDialog(role==='opponent'?'歴代の優勝デッキを相手に選ぶ（オリジナル）':'歴代の優勝デッキを使う（オリジナル）',championsHTML(champions,{role,year:championYear,series:championSeries,availability:championAvailability,art,cardGuide,mark:opponentMark}));
}
function environmentEntryHTML(role,{compact=false}={}){return `<button class="btn soft full environment-entry ${compact?'compact':''}" data-action="choose-environment" data-role="${role}" aria-label="${role==='opponent'?'相手':'自分'}の環境デッキを選ぶ">${icon('spark',16)}<span>環境デッキを選ぶ</span>${icon('chevron',13)}</button>${championEntryHTML(role)}`;}
function environmentHTML(role){
 const pool=deckGroups().environment,fixed=pool.filter(d=>!d.tournament?.practice).length,practiceCount=pool.length-fixed;
 const opponent=role==='opponent',ordered=[...pool].sort((a,b)=>Number(deckReadiness(b).kind==='green')-Number(deckReadiness(a).kind==='green'));
 const groups=groupEnvironmentDecks(ordered),yearKey=g=>String(g.year??'unknown'),label=g=>g.year?g.year+'年':'年代未設定',filtered=groups.filter(g=>environmentYearFilter==='all'||yearKey(g)===environmentYearFilter);
 return `<div class="environment-intro"><span class="badge green">環境デッキ ${ordered.length}件</span><h2>${opponent?'大会リストを相手に選ぶ':'大会リストを自分のデッキに'}</h2><p>「対戦可能」のデッキは、40枚すべての効果に対応しています。選ぶと${opponent?'相手用':'自分用'}に保存します。</p><small>${practiceCount?`大会当時の固定リスト${fixed}件と、大会構成を参考にした練習用${practiceCount}件です。`:`大会当時の固定リスト${fixed}件です。当時の構成・使用制限で対戦できます。`}最新ランキングではありません。</small></div><div class="environment-year-filters"><p class="small">大会名の年・年度ごとに表示しています。年を選ぶと絞り込めます。</p><div class="environment-year-buttons" role="group" aria-label="環境デッキを年代で絞り込む"><button class="btn sm ${environmentYearFilter==='all'?'primary':''}" data-action="environment-year" data-year="all" aria-pressed="${environmentYearFilter==='all'}">すべて <span>${ordered.length}</span></button>${groups.map(g=>`<button class="btn sm ${environmentYearFilter===yearKey(g)?'primary':''}" data-action="environment-year" data-year="${yearKey(g)}" aria-pressed="${environmentYearFilter===yearKey(g)}">${label(g)} <span>${g.decks.length}</span></button>`).join('')}</div></div>${filtered.map(g=>`<section class="environment-year-group" data-environment-year="${yearKey(g)}" aria-label="${label(g)}の環境デッキ"><div class="environment-year-heading"><h3>${label(g)}</h3><span class="badge">${g.decks.length}デッキ</span></div><div class="environment-grid environment-picker-grid">${g.decks.map(d=>{
  const ready=deckReadiness(d).kind==='green';
  return `<article class="panel environment-card ${ready?'environment-playable':''}"><div class="row spread wrap">${readinessHTML(d)}${deckSaveStatusHTML(d)}${opponent?opponentMark(d):''}<span class="badge">${sum(d)}枚</span></div><div class="environment-preview">${miniDeck(d)}<div class="grow"><h2>${esc(d.name)}</h2>${tournamentByline(d)||(d.source?`<small class="deck-origin">${esc(d.source)}</small>`:'')}<div class="row gap8 mt8">${dots(d)}<small>${d.cards.length}種類</small></div></div></div><div class="environment-card-actions"><button class="btn ${ready?'primary':'soft'} full" data-action="pick-environment" data-id="${esc(d.id)}" data-role="${role}" aria-label="${esc(d.name)}を${opponent?'相手':'自分'}に${ready?'選ぶ':'登録する（対戦は準備中）'}">${icon(ready?'play':'save',14)}${ready?(opponent?'相手に選ぶ':'自分に選ぶ'):'登録する（対戦は準備中）'}</button></div><p class="source-note mt8">${ready?'手動・自動対戦で使えます。':`効果未対応 ${coverage(d).unsupported}枚 · 登録・編集に利用できます。`}</p><details class="environment-composition mt16"><summary>40枚の構成・対応状況を見る</summary>${environmentProgressHTML(d)}${tournamentHTML(d)}${d.url?`<a class="library-link" href="${esc(d.url)}" target="_blank" rel="noopener noreferrer">出典を見る ↗</a>`:''}</details></article>`;
 }).join('')}</div></section>`).join('')}<p class="source-note mt16">同じ40枚の保存済みデッキがある場合は、そのデッキを選択します。</p>`;
}
function showEnvironmentPicker(role){environmentYearFilter='all';openEnvironmentPicker(role);}
function refreshEnvironmentYears(){const role=environmentPickerRole;if(dialog.open&&role)openEnvironmentPicker(role);else render();document.querySelector(`[data-action="environment-year"][data-year="${environmentYearFilter}"]`)?.focus({preventScroll:true});}
function openEnvironmentPicker(role){if(!['mine','opponent'].includes(role))throw Error('デッキの保存先を選択してください');showDialog(`${role==='opponent'?'相手':'自分'}の環境デッキを選ぶ`,environmentHTML(role),`<button class="btn" data-action="${role==='opponent'?'choose-opponent':'select-my-deck'}">${icon('back',14)}保存したデッキから選ぶ</button>`);environmentPickerRole=role;}

function starter25EntryHTML(role,{compact=false}={}){return `<button class="btn soft full environment-entry ${compact?'compact':''}" data-action="choose-starter25" data-role="${role}" aria-label="${role==='opponent'?'相手':'自分'}の25の王道デッキを選ぶ">${icon('decks',16)}<span>25の王道デッキを選ぶ</span>${icon('chevron',13)}</button>`;}
function starter25SourceHTML(d){const p=d.product;if(p?.code!=='DM26-SD1'||!/^https:\/\/dm\.takaratomy\.co\.jp\/dm26sd1_decklist\/deck\d{2}\/$/.test(p.source))return '';return `<div class="tournament-note"><strong>作成元：${esc(p.title)} / No.${String(p.number).padStart(2,'0')}</strong><p>${esc(p.officialName)}</p><a class="details-link" href="${esc(p.source)}" target="_blank" rel="noopener">公式のデッキ構成・戦い方を確認 ↗</a><small>リスト確認：${esc(p.checkedAt)}。商品の公式リストを参照できます。</small></div>`;}
function starter25HTML(role){
 const opponent=role==='opponent',playable=starterDecks.filter(d=>deckReadiness(d).kind==='green').length,shown=starterDecks.filter(d=>starter25Matches(d,starterQuery,registry)&&(!starterPlayableOnly||deckReadiness(d).kind==='green'));
 return `<div class="environment-intro"><span class="badge green">ドキドキつよいデッキ 25の王道</span><h2>${opponent?'25種類から相手を選ぶ':'25種類から自分のデッキを選ぶ'}</h2><p>公式の40枚を${opponent?'相手用':'自分用'}に登録できます。全25種類で登録・編集が使えます。</p><small>対戦に使えるデッキ：${playable} / 25デッキ。未対応カードが残るデッキは、対戦の準備中です。</small></div><div class="starter25-filters"><label for="starter25-search" class="small">番号・デッキ名・カード名で探す</label><input class="field" id="starter25-search" type="search" placeholder="例：No.11、ハチ公、ボルシャック" value="${esc(starterQuery)}"><div class="row gap8 mt8"><button class="btn sm ${starterPlayableOnly?'':'primary'}" data-action="starter25-filter" data-kind="all" aria-pressed="${!starterPlayableOnly}">全25種類</button><button class="btn sm ${starterPlayableOnly?'primary':''}" data-action="starter25-filter" data-kind="playable" aria-pressed="${starterPlayableOnly}">対戦可能 ${playable}</button><small>${shown.length}件</small></div></div><div class="environment-grid environment-picker-grid">${shown.map(d=>{const ready=deckReadiness(d).kind==='green',status=coverage(d);return `<article class="panel environment-card ${ready?'environment-playable':''}"><div class="row spread wrap"><span class="badge">No.${String(d.product.number).padStart(2,'0')}</span>${readinessHTML(d)}${deckSaveStatusHTML(d)}${opponent?opponentMark(d):''}</div><div class="environment-preview">${miniDeck(d)}<div class="grow"><h2>${esc(d.name)}</h2><div class="row gap8 mt8">${dots(d)}<small>40枚 · ${d.cards.length}種類</small></div></div></div><p class="small mb16">${esc(d.description)}</p><button class="btn ${ready?'primary':'soft'} full" data-action="pick-starter25" data-role="${role}" data-id="${esc(d.id)}">${icon(ready?'play':'save',14)}${ready?(opponent?'相手に選ぶ':'この40枚を使う'):(opponent?'相手用に登録（対戦は準備中）':'この40枚を登録')}</button><p class="source-note mt8">${ready?'手動・自動対戦に使えます。':`効果未対応 ${status.unsupported}枚。登録・編集に使えます。`}</p><details class="environment-composition mt8"><summary>40枚の構成・対応状況を見る</summary>${environmentProgressHTML(d)}${starter25SourceHTML(d)}</details></article>`;}).join('')}</div>${!shown.length?`<div class="empty-state"><h3>${starterPlayableOnly&&!playable?'40枚すべての効果に対応したデッキは、まだありません':'該当するデッキがありません'}</h3><p>「全25種類」に戻すか、検索する言葉を変えてください。</p></div>`:''}<p class="source-note mt16">同じ40枚を保存済みの場合は、そのデッキを選択します。元の公式リストは変更しません。</p>`;
}
function showStarter25Picker(role){if(!['mine','opponent'].includes(role))throw Error('デッキの保存先を選択してください');starterQuery='';starterPlayableOnly=false;showDialog(`${role==='opponent'?'相手':'自分'}の25の王道デッキを選ぶ`,starter25HTML(role),`<button class="btn" data-action="${role==='opponent'?'choose-opponent':'select-my-deck'}">${icon('back',14)}保存したデッキから選ぶ</button>`);starterPickerRole=role;}
function refreshStarter25(){const role=starterPickerRole;if(dialog.open&&role){showDialog(`${role==='opponent'?'相手':'自分'}の25の王道デッキを選ぶ`,starter25HTML(role),`<button class="btn" data-action="${role==='opponent'?'choose-opponent':'select-my-deck'}">保存したデッキから選ぶ</button>`);starterPickerRole=role;}else render();}
function saveCopiedDeck(source,target,{nextView=null}={}){const opponent=target==='opponent',destination=!opponent&&view==='strongest'?'strongest':nextView||(opponent?'battle':'decks'),collection=opponent?saved.friends:saved.decks,result=prepareDeckCopy(collection,source,registry,{id:uid(),created:new Date().toISOString(),category:opponent?'相手':'自分'});if(!result.alreadyExists)collection.push(result.deck);if(opponent){selectedOpp=result.deck.id;opponentQuery='';allOpp=false;}else saved.selected=result.deck.id;if(destination==='battle')selectedFormat=deckFormat(result.deck);comparisonId=null;edit=null;editRole='mine';clearPhoto();persist();if(storageOK&&!result.alreadyExists)void playmat.copyDeck(source.id,result.deck.id).catch(()=>toast('デッキは保存済みですが、プレイマットをコピーできませんでした。'));closeDialog();view=destination;render();window.scrollTo(0,0);if(storageOK)toast(result.alreadyExists?'同じ40枚のデッキを選択しました':opponent?'相手デッキに登録しました':'40枚の構成でマイデッキを作成しました');}
function openSavedDeck(d){if(!d)return;deckReturnView=view==='deck'?deckReturnView:view;deckViewId=d.id;deckQuery='';closeDialog();view='deck';render();window.scrollTo(0,0);}
function deckCopiesHTML(deck,row,card){
 if(!deck.cardArt?.[row.id]?.length)return '';
 const copies=Array.from({length:row.count},(_,i)=>{
  // A standard copy must explicitly override the first copy's alternate artwork.
  const artId=deckCardArt(deck,row.id,i)||row.id;
  const label=esc(card.name+' '+(i+1)+'枚目・'+(artId===row.id?'標準の絵柄':artId.toUpperCase()));
  return withCardGuide(`<button type="button" data-action="card-detail" data-id="${esc(row.id)}" data-art-id="${esc(artId)}" title="${label}" aria-label="${label}の詳細を見る">${art(row.id,{artId,strictPrint:true})}</button>`,row.id,artId);
 });
 return `<div class="deck-art-copies" role="group" aria-label="1枚ごとの絵柄">${copies.join('')}</div>`;
}
function deckContentsHTML(d,{editable=false}={}){
 const showSupport=registry?.cards.some(c=>!c.supported),total=sum(d),required=requiredMainDeckSize(d,card),rows=d.cards.filter(r=>r.count&&card(r.id)&&matchesCard(card(r.id),{query:deckQuery})).sort((a,b)=>CARD_SORT_OPTIONS.some(([value])=>value===deckSort)?compareCards(card(a.id),card(b.id),deckSort):deckSort==='count'?b.count-a.count||(primaryCost(card(a.id))??Infinity)-(primaryCost(card(b.id))??Infinity):(primaryCost(card(a.id))??Infinity)-(primaryCost(card(b.id))??Infinity)||compareCards(card(a.id),card(b.id)));
 const listURL=purchaseListURL(view,d,location.hostname,id=>card(id)&&!card(id).deckSelectionError);
 return `${listURL?`<a class="btn secondary deck-compare-link" href="${esc(listURL)}" target="_blank" rel="noopener noreferrer">手持ちと比べる（不足カード・購入リスト）↗</a>`:''}<div class="deck-content-toolbar"><div class="search-wrap">${icon('search',17)}<input class="field" id="deck-card-search" placeholder="このデッキのカードを検索" aria-label="デッキ内を検索" value="${esc(deckQuery)}"></div><div class="deck-content-options"><select class="field" id="deck-sort" aria-label="デッキの並び順"><option value="cost" ${deckSort==='cost'?'selected':''}>コスト順</option>${CARD_SORT_OPTIONS.map(([value,label])=>`<option value="${value}" ${deckSort===value?'selected':''}>${label}</option>`).join('')}<option value="count" ${deckSort==='count'?'selected':''}>枚数順</option></select><div class="tabs" role="group" aria-label="カードの表示方法"><button data-action="deck-display" data-display="grid" aria-pressed="${deckDisplay==='grid'}" class="${deckDisplay==='grid'?'active':''}">画像</button><button data-action="deck-display" data-display="list" aria-pressed="${deckDisplay==='list'}" class="${deckDisplay==='list'?'active':''}">リスト</button></div></div></div><div class="deck-content-caption"><span>${deckQuery?'検索結果 '+rows.length+' / ':''}${d.cards.length}種類 · ${total}枚</span><span>画像をタップで能力を確認</span></div><div class="deck-content-cards is-${deckDisplay}">${rows.map(r=>{const c=card(r.id),name=esc(c.name);return `<article class="deck-content-card" data-card-id="${esc(r.id)}">${withCardGuide(`<button class="deck-content-art" data-action="card-detail" data-id="${esc(r.id)}" aria-label="${name}の能力を見る">${art(r.id,{artId:deckCardArt(d,r.id),strictPrint:true})}<span class="deck-copy-count">×${r.count}</span></button>`,r.id,deckCardArt(d,r.id))}<div class="deck-content-info">${showSupport&&!c.supported?'<span class="deck-card-support is-pending" aria-label="対戦の自動処理：未対応" title="対戦の自動処理：未対応"><span aria-hidden="true">○</span>未対応</span>':''}<button class="deck-content-name" data-action="card-detail" data-id="${esc(r.id)}">${name}</button><p><span title="登録版の収録番号">${esc(c.id.toUpperCase())}</span> · コスト ${esc(costLabel(c))} · ${esc(cardCivilizations(c).join(' / ')||'無色')}</p>${deckCopiesHTML(d,r,c)}${editable&&cardPrintings(r.id).length>1?`<button class="btn sm" data-action="edit-card-art" data-id="${esc(r.id)}">絵柄を選ぶ</button>`:''}</div>${editable?`<div class="deck-content-edit"><div class="stepper"><button data-action="quantity" data-id="${esc(r.id)}" data-delta="-1" aria-label="${name}を1枚減らす">−</button><span>${r.count}枚</span><button class="add" data-action="quantity" data-id="${esc(r.id)}" data-delta="1" ${r.count>=maxCopies(c)||total>=required?'disabled':''} aria-label="${name}を1枚追加">＋</button></div><button class="icon-btn deck-remove" data-action="remove-editor-card" data-id="${esc(r.id)}" aria-label="${name}をすべて外す" title="このカードをすべて外す">${icon('trash',16)}</button></div>`:`<span class="deck-list-copy">${r.count}枚</span>`}</article>`;}).join('')}</div>${!rows.length?`<div class="empty-state"><p>${deckQuery?'該当するカードがありません。検索条件を変えてください。':'まだカードがありません。カードを追加してデッキを作りましょう。'}</p>${editable&&!deckQuery?'<button class="btn primary mt16" data-action="editor-tab" data-tab="cards">カードを追加する</button>':''}</div>`:''}`;
}
function renderSavedDeck(){if(!ensureDetailsForView())return;const d=saved.decks.find(d=>d.id===deckViewId);if(!d){view='decks';renderDecks();return;}shell(`${pageHead(esc(deckTitle(d)),'画像と枚数で、デッキ全体を確認できます。',`<div class="toolbar-actions"><button class="btn" data-action="nav" data-view="${deckReturnView==='deck'?'decks':deckReturnView}">${icon('back',14)}戻る</button><button class="btn" data-action="deck-history" data-role="mine" data-id="${esc(d.id)}">${icon('history',14)}保存履歴</button><button class="btn primary" data-action="edit" data-id="${esc(d.id)}">${icon('edit',14)}編集する</button></div>`,'MY DECK / CARD LIST')}<div class="row gap8 wrap mb16"><button class="btn" data-action="deck-diagnosis" data-id="${esc(d.id)}">初手・マナ・相性を診断</button>${deckFormat(d)===ORIGINAL?'<button class="btn" data-action="weekly-cpu">このデッキで対戦相手を選ぶ</button>':''}<button class="btn" data-action="deck-png" data-id="${esc(d.id)}">共有画像を作る</button></div>${deckProgressHTML(d)}<section class="panel deck-overview"${deckMat(d)}><div><span class="eyebrow">DECK CONTENTS</span><h2>${sum(d)}<small> / ${requiredMainDeckSize(d,card)}枚</small><span>${d.cards.length}種類</span></h2></div><div class="deck-overview-meta">${deckTagsHTML(d)}${deckSaveStatusHTML(d)}${dots(d)}<span class="badge ${registrationErrors(d).length?'amber':coverage(d).unsupported?'':'green'}">${registrationErrors(d).length?'編集中':coverage(d).unsupported?'効果対応待ち':'対戦可能'}</span></div></section>${tournamentHTML(d)}<section class="panel deck-content-panel">${deckContentsHTML(d)}</section>${extraDeckHTML(d)}`);}
let artworkPicker=null;
const artworkCount=(deck,id)=>['cards',...extraDeckKeys].reduce((n,key)=>n+(deck[key]||[]).filter(r=>r.id===id).reduce((n,r)=>n+r.count,0),0);
function showCardPrintings(id,index=0){if(!edit||!card(id)||!artworkCount(edit,id))return;const count=artworkCount(edit,id);showDialog(card(id).name+'の絵柄',printingPickerHTML(edit,card(id),{index,count,art,withCardGuide}),'<button class="btn primary" data-action="close-dialog">選択を終える</button>');artworkPicker={id,index};}
function rememberEdit(){editHistory.push(clone({cards:edit.cards,cardArt:edit.cardArt,...Object.fromEntries(extraDeckKeys.map(key=>[key,edit[key]])),format:edit.format}));if(editHistory.length>30)editHistory.shift();}
function refreshEditor(){if(edit)pruneDeckArt(edit);const y=window.scrollY||0;render();window.scrollTo(0,y);}

function extraDeckHTML(d,{editable=false}={}){
 if(deckFormat(d)!==ADVANCE)return '';
 return extraDeckKeys.map(key=>{
  const {label,max,copies}=EXTRA_DECK_ZONES[key];
  const rows=editable?cards.filter(c=>extraDeckZone(c)===key):d[key]||[];
  if(!rows.length&&key!=='extraCards')return '';
  const total=extraCount(d,key);
  return `<section class="panel mt16 mb16"><div class="row spread"><h3>${label}</h3><span>${total} / ${max}枚</span></div>${rows.map(row=>{
   const c=card(row.id),n=editable?(d[key]||[]).find(x=>x.id===row.id)?.count||0:row.count;
   const limit=extraDeckCopyLimit(c,key);
   return `<div class="deck-list-row"><span class="grow"><button class="details-link" data-action="card-detail" data-id="${esc(c.id)}">${esc(c.name)}</button>${cardGuide(c.id,deckCardArt(d,c.id))}</span>${editable?
    `<div class="stepper"><button data-action="extra-quantity" data-id="${esc(c.id)}" data-delta="-1" ${n?'':'disabled'} aria-label="${esc(c.name)}を外す">−</button><span>${n}枚</span><button data-action="extra-quantity" data-id="${esc(c.id)}" data-delta="1" ${n>=limit||total>=max?'disabled':''} aria-label="${esc(c.name)}を追加">＋</button></div>`:`<span>${n}枚</span>`}</div>`;
  }).join('')||'<p class="small">カードはありません。</p>'}</section>`;
 }).join('');
}
function updateExtraQuantity(id,delta){
 if(!edit||deckFormat(edit)!==ADVANCE||![-1,1].includes(delta))return;
 const c=card(id),key=extraDeckZone(c);
 if(!key)return;
 const {max,copies}=EXTRA_DECK_ZONES[key],rows=edit[key]||[];
 const next=(rows.find(x=>x.id===id)?.count||0)+delta;
 if(next<0||next>extraDeckCopyLimit(c,key)||extraCount(edit,key)+delta>max)return;
 rememberEdit();
 edit[key]=[...rows.filter(x=>x.id!==id),...(next?[{id,count:next}]:[])];
 refreshEditor();
}
function editorProgress(){
 const total=sum(edit),goal=requiredMainDeckSize(edit,card),left=goal-total;
 const label=left>0?'あと'+left+'枚':left<0?-left+'枚超過':'枚数OK';
 return `<div class="edit-counter" role="status" data-full="${left===0}"><b>${total} / ${goal}</b><span>${label}</span><progress max="${goal}" value="${Math.min(total,goal)}" aria-label="メインデッキの枚数"></progress></div>`;
}
function renderEditor(){
 if(!ensureDetailsForView())return;flushEditorDraft();bindPlaymatDecks(edit.id);
 const opponent=editRole==='opponent',editingExisting=(opponent?saved.friends:saved.decks).some(d=>d.id===edit.id),errors=registrationErrors(edit),total=sum(edit),required=requiredMainDeckSize(edit,card);const finderState=cardFinder.snapshot(),filtered=finderCards(cards,finderState,finderScope).filter(c=>!c.deckSelectionError&&!extraDeckZone(c)&&!c.ritual&&matchesCard(c,{query,civ,cost:costFilter,type:typeFilter})).sort((a,b)=>compareCards(a,b,catalogueSort));const pages=Math.ceil(filtered.length/18)||1;page=Math.min(page,pages-1);const shown=filtered.slice(page*18,page*18+18);
 if(!cardTypes.length)refreshCardFilters();
 const catalogueHTML=`${cardFinderHTML(finderState,finderScope,{storageOK:finderStorageOK,canReset:!!(query||civ||typeFilter||costFilter||finderScope!=='all')})}<div class="search-wrap">${icon('search',17)}<input class="field" id="card-search" placeholder="カード名・種族・能力で検索" value="${esc(query)}" aria-label="カード検索"></div><details class="simple-fold" data-fold="card-fields"><summary>絞り込み・並び順${civ||typeFilter||costFilter?'（適用中）':''}</summary><div class="filters mt16"><button class="filter ${!civ?'active':''}" data-action="civ" data-civ="">すべて</button>${Object.keys(color).map(c=>`<button class="filter ${civ===c?'active':''}" data-action="civ" data-civ="${c}"><span class="civ-dot" style="background:${color[c]}"></span>${c}</button>`).join('')}<span class="filter-break" aria-hidden="true"></span><select id="cost-filter" class="filter-select" aria-label="コスト"><option value="">コスト</option><option value="5+" ${costFilter==='5+'?'selected':''}>5以上</option>${cardCosts.map(n=>`<option value="${n}" ${costFilter===String(n)?'selected':''}>${n}</option>`).join('')}<option value="special" ${costFilter==='special'?'selected':''}>数値以外（∞・—など）</option></select><select id="type-filter" class="filter-select" aria-label="種類"><option value="">種類・対応範囲</option><option value="supported" ${typeFilter==='supported'?'selected':''}>対戦に使えるカード</option><option value="nameOnly" ${typeFilter==='nameOnly'?'selected':''}>効果未対応</option><option value="creature" ${typeFilter==='creature'?'selected':''}>クリーチャー全般</option><option value="spell" ${typeFilter==='spell'?'selected':''}>呪文全般</option>${cardTypes.map(t=>`<option value="${esc(t)}" ${typeFilter===t?'selected':''}>${esc(t)}</option>`).join('')}</select></div><label class="row gap8 mt16" for="catalogue-sort">並び順<select id="catalogue-sort" class="field" aria-label="カード一覧の並び順">${CARD_SORT_OPTIONS.map(([value,label])=>`<option value="${value}" ${catalogueSort===value?'selected':''}>${label}</option>`).join('')}</select></label><p class="small">文明・コスト・種類は同じ面の条件で絞り込みます。</p></details><div class="result-count">${fmt(filtered.length)}種類</div><div class="card-grid">${shown.map(c=>{const n=edit.cards.find(r=>r.id===c.id)?.count||0;return `<div class="catalog-card ${n?'included':''}">${withCardGuide(`<button class="card-art-button" data-action="card-detail" data-id="${c.id}" aria-label="${esc(c.name)}の詳細">${art(c.id,{artId:deckCardArt(edit,c.id),strictPrint:true})}</button>`,c.id,deckCardArt(edit,c.id))}<div class="card-name">${esc(c.name)}</div><button type="button" class="finder-favorite" data-action="finder-favorite" data-id="${esc(c.id)}" aria-pressed="${finderState.favorites.includes(c.id)}" aria-label="${esc(c.name)}をお気に入り${finderState.favorites.includes(c.id)?'から外す':'に登録'}">${finderState.favorites.includes(c.id)?'★ お気に入り':'☆ お気に入り'}</button>${c.supported?'':'<span class="badge">効果未対応</span>'}${virtualRuleChip2761(c)}<div class="catalog-meta"><span title="登録版の収録番号">${esc(c.id.toUpperCase())}</span><br>${esc(cardCivilizations(c).join(' / ')||'文明未掲載')} · コスト ${esc(costLabel(c))}<br>${esc(typeLabel(c))}</div><div class="stepper"><button data-action="quantity" data-id="${c.id}" data-delta="-1" ${n?'':'disabled'} aria-label="${esc(c.name)}を1枚減らす">−</button><span>${n}枚</span><button class="add" data-action="quantity" data-id="${c.id}" data-delta="1" ${n>=maxCopies(c)||total>=required?'disabled':''} aria-label="${esc(c.name)}を1枚追加">＋</button></div>${n&&cardPrintings(c.id).length>1?`<button class="btn sm" data-action="edit-card-art" data-id="${esc(c.id)}">絵柄を選ぶ</button>`:''}</div>`;}).join('')}</div>${!shown.length?`<div class="empty-state"><p>${finderScope==='favorites'&&!finderState.favorites.length?'「すべて」でカードの☆を押すと、ここにお気に入りを表示できます。':finderScope==='recent'&&!finderState.recent.length?'デッキへカードを追加すると、ここに最近追加したカードを表示できます。':'該当するカードがありません。検索条件を変えるか「条件をクリア」を押してください。'}</p></div>`:''}<div class="pagination"><button class="btn sm" data-action="page" data-delta="-1" ${page===0?'disabled':''}>前へ</button><span>${page+1} / ${pages}</span><button class="btn sm" data-action="page" data-delta="1" ${page+1>=pages?'disabled':''}>次へ</button></div>`;
 shell(`${pageHead(editingExisting?'デッキを編集':opponent?'相手デッキ作成':'デッキ作成',editingExisting?'カードの枚数や組み合わせを調整しよう。':`カードを選んで、${required}枚の構成をつくろう。`,`<div class="toolbar-actions"><button class="btn" data-action="nav" data-view="${editorReturnView}">${icon('back',14)}戻る</button></div>`,opponent?'OPPONENT DECK':'BUILD YOUR DECK')}<div class="editor-toolbar">
  <div class="editor-name-and-mat"${deckMat(edit)}><label class="editor-name-control" for="deck-name">デッキ名<input class="field" id="deck-name" value="${esc(edit.name)}" maxlength="50"></label>${playmat.deckEntryHTML(edit.name)}</div>
  <details class="simple-fold" data-fold="deck-format"><summary>フォーマット ・ ${esc(formatLabel(deckFormat(edit)))}</summary>${formatField('deck-format',deckFormat(edit),opponent?'opponent':'editor')}</details>
  <div class="editor-save-info">
   <span class="badge" data-draft-status role="status">${draftOK?'下書きをこの端末に自動保存':'下書きを保存できませんでした'}</span>
   ${editingExisting?`<button class="btn sm" data-action="deck-history" data-role="${editRole}" data-id="${esc(edit.id)}">${icon('history',14)}保存履歴</button>`:''}
  </div>
 </div><details class="simple-fold" data-fold="edit-tags"><summary>タグ設定</summary><label class="editor-tags-label">タグ（カンマ・読点区切り、8個まで）<input class="field" id="deck-tags" value="${esc(normalizeDeckTags(edit.tags).join('、'))}" maxlength="240" placeholder="例：調整中、完成、友達用"></label></details>${virtualDeckNote2761(edit,card)}${extraDeckHTML(edit,{editable:true})}<div class="editor-layout"><section class="panel"><div class="tabs dark-active mb16 editor-method-tabs"><button data-action="editor-tab" data-tab="deck" class="${editTab==='deck'?'active':''}">デッキ内容</button><button data-action="editor-tab" data-tab="cards" class="${editTab==='cards'?'active':''}">カードを追加</button><button data-action="editor-tab" data-tab="support" class="${editTab==='support'?'active':''}">スクショから40枚</button><button data-action="editor-tab" data-tab="photo" class="${editTab==='photo'?'active':''}">${icon('camera',14)} 写真から登録</button></div>${editTab==='deck'?`<div class="deck-edit-heading"><div><h2>いまのデッキ</h2><p class="small">＋・−で枚数変更。「絵柄を選ぶ」で1枚ずつ変更できます。</p></div><button class="btn soft" data-action="editor-tab" data-tab="cards">${icon('plus',15)}カードを追加</button></div><button class="btn sm deck-edit-undo" data-action="undo-deck-edit" ${editHistory.length?'':'disabled'}>${icon('history',14)}元に戻す</button>${deckContentsHTML(edit,{editable:true})}`:editTab==='cards'?catalogueHTML:editTab==='support'?supportScreenshotHTML(photo,registry,{busy:ocrBusy,icon,role:editRole}):photoHTML()}</section><aside class="panel editor-summary"><div class="desktop-summary-label eyebrow mb16">${opponent?'OPPONENT DECK':'YOUR DECK'}</div><div class="summary-count-row"><div class="row spread"><div><div class="small">デッキの枚数</div><div class="count-big ${total===required?'green':''}">${total}<small>/ ${required} 枚</small></div></div><span class="badge green desktop-summary-label">${total===required?(errors.length?'枚数OK':'登録OK'):total>required?`${total-required}枚超過`:`あと${required-total}枚`}</span></div>${!opponent&&!errors.length&&deckFormat(edit)===ORIGINAL?'<button class="btn full mt16" data-action="lab-run">環境別CPUテスト</button>':''}<button class="btn primary full mt16 summary-save" data-action="save-deck" ${errors.length?'disabled':''}>${icon('save',15)}${opponent?'相手デッキを保存':'デッキを保存'}</button></div><div class="curve-section mt24"><h3>コストバランス</h3><small>面1の数値コストを集計</small>${curve(edit)}</div><div class="deck-list">${edit.cards.filter(r=>r.count).sort((a,b)=>(primaryCost(card(a.id))??Infinity)-(primaryCost(card(b.id))??Infinity)).map(r=>`<div class="deck-list-row"><span class="cost-small cost-summary" title="コスト ${esc(costLabel(card(r.id)))}">${esc(costLabel(card(r.id)))}</span><span class="grow">${esc(card(r.id).name)}${cardGuide(r.id,deckCardArt(edit,r.id))}</span><div class="stepper summary-stepper"><button data-action="quantity" data-id="${esc(r.id)}" data-delta="-1" aria-label="${esc(card(r.id).name)}を1枚減らす">−</button><span>${r.count}</span><button class="add" data-action="quantity" data-id="${esc(r.id)}" data-delta="1" ${total>=required||r.count>=maxCopies(card(r.id))||card(r.id).deckSelectionError?'disabled':''} aria-label="${esc(card(r.id).name)}を1枚増やす">＋</button></div></div>`).join('')}</div><div class="summary-end mt16"><small>${errors.length?esc(errors[0]):'登録枚数を確認済みです。効果未対応カードの使用制限・特殊な構築条件は未確認です。'}</small></div></aside></div>`);
}
function photoHTML(){return `<input type="file" class="file-input" id="photo-file" accept="image/*"><input type="file" class="file-input" id="camera-file" accept="image/*" capture="environment"><div class="tabs mb16"><button class="${photo?.source==='screenshot'?'':'active'}" data-action="photo-source" data-source="photo">カード写真</button><button class="${photo?.source==='screenshot'?'active':''}" data-action="photo-source" data-source="screenshot">スクリーンショット</button></div>${photo?.url?`<img class="image-preview" src="${photo.url}" alt="読み取り対象の画像"><div class="row spread mt8"><small>画像は端末内で処理します</small><button class="details-link" data-action="choose-photo">画像を変更</button></div>`:`<div class="upload-zone"><div class="round-icon">${icon('camera',28)}</div><h3>写真からデッキを読み込む</h3><p>カード名を読み取り、候補を確認して登録します。</p><div class="upload-actions"><button class="btn primary" data-action="take-photo">${icon('camera',16)}撮影する</button><button class="btn" data-action="choose-photo">${icon('upload',16)}画像を選択</button></div></div>`}${ocrBusy?`<div class="mt16"><div class="row spread"><h3>日本語を読み取り中…</h3><span id="ocr-percent" class="small">準備中</span></div><div class="ocr-progress"><span id="ocr-bar" style="width:5%"></span></div><p class="photo-tip">初回は日本語辞書の準備に少し時間がかかります。</p></div>`:''}${photo?.rows?.length?`<div class="row spread mt24"><h3>読み取り結果</h3><span class="badge amber">${photo.rows.filter(r=>!r.confirmed).length}件を確認</span></div><p class="photo-tip">枚数は候補です。カードと枚数を確認し、チェックしてください。</p>${photo.rows.map((r,i)=>`<div class="review-row ${r.confirmed?'':'uncertain'}">${r.id?previewArt(r.id):`<span class="badge amber">?</span>`}<div class="grow"><button class="btn ocr-pick-button" data-action="ocr-pick" data-index="${i}">${esc(card(r.id)?.name||'カード名を選択')} ${icon('search',14)}</button><small>${esc(r.original||'カード名を確認')}</small></div><div class="stepper"><button data-action="ocr-count" data-index="${i}" data-delta="-1" ${r.count<=1?'disabled':''}>−</button><span>${r.count}枚</span><button class="add" data-action="ocr-count" data-index="${i}" data-delta="1" ${r.count>=(r.id?maxCopies(card(r.id)):40)?'disabled':''}>＋</button></div><input type="checkbox" class="ocr-confirm" data-index="${i}" ${r.confirmed?'checked':''} ${r.id?'':'disabled'} aria-label="カードと枚数を確認済みにする"></div>`).join('')}<button class="btn primary full mt16" data-action="ocr-add" ${ocrBusy||photo.rows.some(r=>!r.confirmed||!r.id)?'disabled':''}>確認してデッキへ追加</button>`:''}${photo?.url&&!ocrBusy&&!photo.rows?.length?`<div class="mt16">${notice(photo.error||'画像を選択しました。読み取りを開始できます。',photo.error?'amber':'')}<button class="btn primary full mt16" data-action="read-photo">${icon('spark',15)}カード名を読み取る</button></div>`:''}<div class="mt16">${notice(`${fmt(cards.length)}種類のカード名を候補にします。実物は重ねず、名前が読める大きさで撮影してください。枚数・不鮮明な文字は必ず確認してください。`)}</div>${photo?.text?`<details class="mt16"><summary class="small">読み取った文字を確認・修正</summary><textarea class="field text-area mt8" id="ocr-text">${esc(photo.text)}</textarea><button class="btn sm mt8" data-action="reparse-photo">この文字から候補を作る</button></details>`:''}`;}
const chancePct=n=>n>0&&n<.001?new Intl.NumberFormat('ja-JP',{maximumSignificantDigits:2,useGrouping:false}).format(n*100):pct(n);
const randomSeed=()=>crypto.getRandomValues(new Uint32Array(1))[0];
function deckReadiness(d){
 const invalid=registrationErrors(d);if(invalid.length)return {label:'構成を確認',kind:'amber'};
 const unsupported=coverage(d).unsupported;if(unsupported)return {label:'登録のみ・効果対応待ち',kind:'amber'};
 return validateDeck(d).length?{label:'構成・使用制限を確認',kind:'amber'}:{label:'対戦可能',kind:'green'};
}
function readinessHTML(d){const r=deckReadiness(d);return `<span class="badge readiness ${r.kind}">${r.kind==='green'?icon('check',11):icon('info',11)}${r.label}</span>`;}
function randomOpponentHTML(){return `<div class="random-opponent"><button type="button" class="btn full" data-action="random-opponent" aria-label="相手デッキをランダムで選ぶ">${icon('shuffle',16)}ランダムで選ぶ</button><small>対戦できる全構成から · マットもランダム</small></div>`;}
// In a deduplicated pool, keep the user's chosen name and artwork.
function prioritizeSaved({mine,friends,...catalogue}){return [...mine,...friends,...Object.values(catalogue).flat()];}
function randomOpponentCandidates(){
 const unique=new Map();
 for(const d of prioritizeSaved(deckGroups())){
  if(!characterAvailable(d)||!matchesFormat(d)||registrationErrors(d).length||coverage(d).unsupported||validateDeck(d).length)continue;
  const signature=deckSignature(d);
  if(!unique.has(signature))unique.set(signature,{deck:d,signature});
 }
 return [...unique.values()];
}
function randomizeOpponentPlaymat(deck){void playmat.randomizeDeck(deck.id).catch(()=>toast('相手デッキは選びましたが、プレイマットを保存できませんでした。'));}
function chooseRandomOpponent(){
 const candidates=randomOpponentCandidates();if(!candidates.length){toast('対戦可能なデッキがありません。40枚の構成と対応状況を確認してください');return;}
 const current=selectedOpponent(),signature=current?deckSignature(current):null,others=candidates.filter(x=>x.signature!==signature),pool=others.length?others:candidates;
 const chosen=pool[Math.floor(crypto.getRandomValues(new Uint32Array(1))[0]/4294967296*pool.length)].deck;
 randomOpponent={...clone(chosen),id:uid(),category:'相手'};randomizeOpponentPlaymat(randomOpponent);selectedOpp=randomOpponent.id;opponentQuery='';allOpp=false;comparisonId=null;
 closeDialog();view='battle';render();toast('相手：'+randomOpponent.name);
}
function deckSignature(d){return JSON.stringify([deckFormat(d),...['cards',...extraDeckKeys].map(zone=>registry.resolveRows(d[zone]||[]).sort((a,b)=>a.id.localeCompare(b.id)))]);}
async function loadTournamentSources(){
 const results=await Promise.allSettled([loadChallengeDecks(),(async()=>{if(!champions){const r=await fetch('champion-decks.json?v='+APP_VERSION,{cache:'no-cache'});if(!r.ok)throw Error('優勝デッキを読み込めませんでした');champions=resolveChampions(await r.json(),registry);}})()]);
 if(results.some(r=>r.status==='rejected'))toast('一部のデッキを取得できませんでした。読み込み済みのデッキから選べます');
}
function tournamentCandidates(source='all',own=null){
 const groups=deckGroups(),unique=new Map(),exclude=own?deckSignature(own):null;
 for(const d of source==='all'?prioritizeSaved(groups):source==='saved'?[...groups.mine,...groups.friends]:groups[source]||[]){if(!d||!characterAvailable(d)||matchBlockReason(d,[d]))continue;const signature=deckSignature(d);if(signature!==exclude&&!unique.has(signature))unique.set(signature,d);}
 return [...unique.values()];
}
async function randomBattleAfterResult(){
 if(!battle||!gameFinished(battle.state)||battle.endurance||battle.tournamentId)return;
 const old=battle;await loadTournamentSources();if(battle!==old)return;
 const pool=tournamentCandidates().filter(d=>sameDeckFormat(d,old.decks[0])),different=pool.filter(d=>deckSignature(d)!==deckSignature(old.decks[1])),choices=different.length?different:pool;if(!choices.length){toast('対戦可能な相手デッキがありません');return;}
 const o=choices[randomSeed()%choices.length],reason=matchBlockReason(old.decks[0],[o]);if(reason){toast(reason);return;}
 recordManualOutcome();randomOpponent={...clone(o),id:uid(),category:'相手'};randomizeOpponentPlaymat(randomOpponent);selectedOpp=randomOpponent.id;allOpp=false;comparisonId=null;mode=old.spectator?'spectate':'manual';closeDialog();beginManualBattle(old.decks[0],randomOpponent,{practice:old.practice,spectator:!!old.spectator});toast('相手：'+randomOpponent.name);
}
function activeTournament(){return saved.localTournament&&validLocalTournament(saved.localTournament)?saved.localTournament:null;}
function tournamentCheckpoint(){const t=activeTournament();return t&&saved.tournamentBattle?.tournamentId===t.id&&humanTournamentMatch(t)?.id===saved.tournamentBattle?.matchId?saved.tournamentBattle:null;}
function tournamentSpectatorCheckpoint(matchId=null){const t=activeTournament(),c=saved.tournamentSpectatorBattle,m=t?.rounds.flat().find(m=>m.id===c?.matchId);return t&&c?.tournamentId===t.id&&m?.winner===null&&!m.players.includes('human')&&(!matchId||m.id===matchId)?c:null;}
function checkpointTournamentBattle(){
 if(!battle?.tournamentId||battle.tournamentExhibition||gameFinished(battle.state)||activeTournament()?.id!==battle.tournamentId)return;
 const token=battle.manualGame+':'+battle.state.actions;if(token===tournamentCheckpointToken)return;
 saved[battle.spectator?'tournamentSpectatorBattle':'tournamentBattle']={tournamentId:battle.tournamentId,matchId:battle.tournamentMatchId,engineVersion:ENGINE_VERSION,data:encodeBattleData(battle)};tournamentCheckpointToken=token;persist();
}
async function openLocalTournament(){if(activeTournament()){view='tournament';render();window.scrollTo(0,0);}else await showTournamentSetup();}
function showTournamentDelete(id){
 const t=activeTournament();if(!t||t.id!==id)return;
 showDialog('トーナメントを削除しますか？',`<p>${t.size}デッキ・${t.mode==='cpu'?'すべてCPU':'自分も参加'}の${t.champion?'終了済み':'進行中'}トーナメントを削除します。</p><p class="small mt16">組み合わせ・進行状況・この大会の中断した試合が削除されます。登録したデッキと通算戦績は残ります。</p>`,`<button class="btn" data-action="close-dialog">キャンセル</button><button class="btn danger" data-action="tournament-confirm-delete" data-id="${esc(t.id)}">削除する</button>`);
}
function deleteLocalTournament(id){
 const t=activeTournament();if(!t||t.id!==id)return false;
 const next={...saved,localTournament:null};if(next.tournamentBattle?.tournamentId===id)next.tournamentBattle=null;if(next.tournamentSpectatorBattle?.tournamentId===id)next.tournamentSpectatorBattle=null;
 // A failed storage write must leave the bracket, worker and paused game intact.
 try{localStorage.setItem(key,JSON.stringify(next));}catch{storageOK=false;toast('削除を保存できませんでした。トーナメントは残っています。');return false;}
 storageOK=true;saved=next;stopTournamentWorker();
 if(battle?.tournamentId===id){clearTimeout(battleTimer);aiPlayback?.dispose();aiPlayback=null;aiPlaybackBattle=null;battle=null;battleUndo=[];selectedHand=null;manualUI=newBattleUI();}
 tournamentCheckpointToken=null;tournamentDraft=null;tournamentPickerSlot=null;tournamentDeckQuery='';
 closeDialog();view='tournament';render();window.scrollTo(0,0);toast('トーナメントを削除しました');return true;
}
const tournamentSources=[['all','すべて'],['environment','環境デッキ'],['new','新弾デッキ'],['media','動画・記事の紹介デッキ'],['champion','歴代優勝デッキ'],['starter','25の王道デッキ'],['character','レジェンドデッキ'],['beginner','初心者向け'],['mine','マイデッキ'],['friends','登録した相手'],['saved','保存したデッキ']];
function initializeTournamentDraft(){
 const candidates=tournamentCandidates().map((deck,i)=>({key:'deck-'+i,deck:clone(displayDeck(deck))}));if(!candidates.length)throw Error('対戦可能なデッキがありません');
 const own=myDeck(),ownKey=own?candidates.find(c=>deckSignature(c.deck)===deckSignature(own))?.key:null;
 tournamentDraft={mode:'human',size:8,source:'all',first:'random',selected:Array(32).fill(null),candidates,expanded:false,scroll:0};tournamentDraft.selected[0]=ownKey||null;
}
async function showTournamentSetup(){if(tournamentWorker)return;await loadTournamentSources();initializeTournamentDraft();renderTournamentSetup();}
function tournamentDraftPool(source=tournamentDraft?.source){
 if(!tournamentDraft)return [];const signatures=new Set(tournamentCandidates(source).map(deckSignature));return tournamentDraft.candidates.filter(c=>signatures.has(deckSignature(c.deck)));
}
function tournamentSlotHTML(slot){
 const d=tournamentDraft,c=d.candidates.find(c=>c.key===d.selected[slot]),human=d.mode==='human'&&slot===0;
 return `<div class="tournament-slot ${human?'human-slot':''}"><span class="tournament-slot-number">${human?'自分':slot+1}</span><span class="grow"><strong>${c?esc(c.deck.name):'ランダム'}</strong><small>${human?'あなたが操作':c?'CPUが操作':'候補範囲から自動で選択'}</small></span><button class="btn sm" data-action="tournament-pick-slot" data-slot="${slot}" aria-label="${human?'自分':'参加枠'+(slot+1)}のデッキを選ぶ">選ぶ</button></div>`;
}
function tournamentOwnDeckChoices(){
 const d=tournamentDraft;if(!d)return [];const seen=new Set();return saved.decks.flatMap(deck=>{
  const reason=registrationErrors(deck)[0]||(coverage(deck).unsupported?'未対応カードが含まれています':validateDeck(deck)[0])||'',candidate=reason?null:d.candidates.find(c=>deckSignature(c.deck)===deckSignature(deck));
  if(candidate&&seen.has(candidate.key))return [];if(candidate)seen.add(candidate.key);
  return [{deck,key:candidate?.key||null,reason:reason||(!candidate?'対戦の準備を確認してください':'')}];
 });
}
function tournamentOwnDeckHTML(){
 const d=tournamentDraft,choices=tournamentOwnDeckChoices(),current=d.candidates.find(c=>c.key===d.selected[0]),used=new Set(d.selected.slice(1,d.size).filter(Boolean));
 return `<div class="setup-line tournament-own-deck"${deckMat(current?.deck)}><label for="tournament-own-deck">保存した自作デッキから選ぶ</label><select class="field" id="tournament-own-deck"><option value="" ${!current?'selected':''}>ランダム</option>${current&&!choices.some(c=>c.key===current.key)?`<option value="${current.key}" selected>選択中：${esc(current.deck.name)}</option>`:''}${choices.map((c,i)=>`<option value="${c.key||'unavailable-'+i}" ${c.key===current?.key?'selected':''} ${!c.key||used.has(c.key)?'disabled':''}>${esc([c.deck.name,c.deck.tournament?.player].filter(Boolean).join(' · '))}${c.reason?'（'+esc(c.reason)+'）':used.has(c.key)?'（他の枠で選択済み）':''}</option>`).join('')}</select><small class="small">${!choices.length?'デッキ管理で保存した自作デッキがここに表示されます。':'40枚すべて対戦対応の自作デッキを選べます。ほかのデッキは「選ぶ」から。'}</small></div>`;
}
function renderTournamentSetup(focusId=null){
 const d=tournamentDraft;if(!d)return;const human=d.mode==='human',fixed=d.selected.slice(human?1:0,d.size).filter(Boolean).length,total=d.size-(human?1:0),randomSelection=!d.expanded&&!d.selected.slice(0,d.size).some(Boolean);
 showDialog('トーナメントを作る',`<div class="tournament-setup"><p class="small">デッキを指定するか、ランダムのまま組み合わせを作れます。</p>${activeTournament()&&!activeTournament().champion?'<div class="notice mt16">開始すると、進行中のトーナメントを入れ替えます。</div>':''}<div class="setup-line"><label for="tournament-mode">対戦方法</label><select class="field" id="tournament-mode"><option value="human" ${human?'selected':''}>自分も参加（自分の試合は手動）</option><option value="cpu" ${!human?'selected':''}>すべてCPU（観戦）</option></select></div><div class="setup-line"><label for="tournament-size">参加デッキ数</label><select class="field" id="tournament-size">${TOURNAMENT_SIZES.map(n=>`<option value="${n}" ${n===d.size?'selected':''}>${n}デッキ（${human?'自分1・CPU'+(n-1):'すべてCPU'}）</option>`).join('')}</select></div><details class="simple-fold tournament-options" ${d.options||d.expanded?'open':''}><summary>参加デッキ・先攻と後攻（${randomSelection?'ランダム':'指定あり'}）</summary><section class="tournament-selection"><h3>参加デッキの選び方</h3><div class="tournament-selection-buttons" role="group" aria-label="参加デッキの選び方"><button type="button" class="btn" data-action="tournament-all-random" aria-pressed="${randomSelection}">${icon('shuffle',16)}全部ランダム</button><button type="button" class="btn" data-action="tournament-manual-slots" aria-pressed="${!randomSelection}">${icon('decks',16)}手動で選ぶ</button></div><p class="small">${randomSelection?(human?'自分のデッキも含め、全員のデッキを候補範囲からランダムに選びます。':'全員のデッキを候補範囲からランダムに選びます。'):'使いたいデッキを枠ごとに選べます。未指定の枠はランダムになります。'}</p></section>${human?`<h3 class="tournament-slots-title">自分のデッキ</h3>${tournamentSlotHTML(0)}${tournamentOwnDeckHTML()}`:''}<div class="setup-line"><label for="tournament-source">ランダムで選ぶ候補範囲</label><select class="field" id="tournament-source">${tournamentSources.map(([value,label])=>`<option value="${value}" ${value===d.source?'selected':''}>${label}${value==='all'?'からランダム':''}</option>`).join('')}</select><small class="small">指定したデッキはそのまま、残りの枠をこの範囲から選びます。${['mine','saved'].includes(d.source)?'不足した枠は、すべての対戦可能なデッキからランダムで補います。':''}</small></div>${human?`<div class="setup-line"><label for="tournament-first">自分の試合の先攻・後攻</label><select class="field" id="tournament-first"><option value="random" ${d.first==='random'?'selected':''}>ランダム</option><option value="first" ${d.first==='first'?'selected':''}>先攻</option><option value="second" ${d.first==='second'?'selected':''}>後攻</option></select></div>`:''}<details class="tournament-participants" ${d.expanded?'open':''}><summary>${human?'CPUの':'参加'}デッキを指定 <span>${fixed} / ${total}枠</span></summary><p class="small mt8">全枠を選んでも、一部だけ選んでも参加できます。組み合わせはランダムです。</p><button class="btn sm mt8" data-action="tournament-random-slots">${human?'CPUを':'全枠を'}ランダムに戻す</button><div class="tournament-slot-list">${Array.from({length:total},(_,i)=>tournamentSlotHTML(i+(human?1:0))).join('')}</div></details></details><p class="small mt16">同じ構成は重複させず、40枚すべて対戦可能なデッキから選びます。CPU戦が3試合続けて未決着の場合は抽選で勝ち上がりを決めます。</p></div>`,`<button class="btn" data-action="close-dialog">キャンセル</button><button class="btn primary" data-action="tournament-create">組み合わせを作る</button>`);
 const content=$('.dialog-content');if(content)content.scrollTop=d.scroll||0;if(focusId)$('#'+focusId)?.focus({preventScroll:true});
}
function updateTournamentSetup(e){
 const d=tournamentDraft;if(!d)return;if(e.id==='tournament-mode'&&['human','cpu'].includes(e.value))d.mode=e.value;
 else if(e.id==='tournament-size'&&TOURNAMENT_SIZES.includes(Number(e.value)))d.size=Number(e.value);
 else if(e.id==='tournament-source'&&tournamentSources.some(([id])=>id===e.value))d.source=e.value;
 else if(e.id==='tournament-first'&&['random','first','second'].includes(e.value))d.first=e.value;else return;
 d.options=$('.tournament-options')?.open||false;d.expanded=$('.tournament-participants')?.open||false;d.scroll=$('.dialog-content')?.scrollTop||0;renderTournamentSetup(e.id);
}
function tournamentPickerResultsHTML(){
 const d=tournamentDraft;if(!d)return '';const used=new Set(d.selected.slice(0,d.size).filter((key,i)=>i!==tournamentPickerSlot&&key)),query=norm(tournamentDeckQuery),list=tournamentDraftPool(tournamentPickerSource).filter(c=>norm(deckSearchText(c.deck)).includes(query));
 return list.map(c=>`<button class="opponent full tournament-pick-option" data-action="tournament-pick-deck" data-key="${c.key}"${deckMat(c.deck)} ${used.has(c.key)?'disabled':''}>${miniDeck(c.deck)}<span class="grow"><strong>${esc(c.deck.name)}</strong>${tournamentByline(c.deck)}<small>${used.has(c.key)?'他の枠で選択済み':esc(c.deck.category||'対戦可能')} · 40枚</small></span></button>`).join('')||'<p class="small mt16">一致するデッキがありません。名前や範囲を変えてください。</p>';
}
function refreshTournamentPicker(){const list=$('#tournament-pick-results');if(list){list.innerHTML=tournamentPickerResultsHTML();playmat.mountDeckCards(dialog);}}
function showTournamentDeckPicker(slot){
 const d=tournamentDraft;if(!d||!Number.isInteger(slot)||slot<0||slot>=d.size)return;
 d.options=$('.tournament-options')?.open||false;d.expanded=$('.tournament-participants')?.open||false;d.scroll=$('.dialog-content')?.scrollTop||0;tournamentPickerSlot=slot;tournamentDeckQuery='';tournamentPickerSource=slot===0&&d.mode==='human'&&saved.decks.length?'mine':'all';
 showDialog(slot===0&&d.mode==='human'?'自分のデッキを選ぶ':'参加枠'+(slot+1)+'のデッキを選ぶ',`<div class="tournament-deck-picker"><button class="btn full" data-action="tournament-slot-random">${icon('shuffle',16)}この枠はランダムにする</button><div class="setup-line"><label for="tournament-picker-source">デッキの範囲</label><select class="field" id="tournament-picker-source">${tournamentSources.map(([value,label])=>`<option value="${value}" ${value===tournamentPickerSource?'selected':''}>${label}</option>`).join('')}</select></div><div class="search-wrap">${icon('search',16)}<input class="field" id="tournament-deck-search" type="search" placeholder="デッキ名で検索" aria-label="参加デッキを名前で検索"></div><div id="tournament-pick-results">${tournamentPickerResultsHTML()}</div></div>`,`<button class="btn" data-action="tournament-picker-back">設定に戻る</button>`);
}
function selectTournamentSlot(key){const d=tournamentDraft;if(!d||tournamentPickerSlot===null)return;const slot=tournamentPickerSlot;
 if(key!==null&&(!d.candidates.some(c=>c.key===key)||d.selected.slice(0,d.size).some((v,i)=>i!==slot&&v===key))){toast('別のデッキを選んでください。同じ構成は重複できません');return;}
 d.selected[slot]=key;tournamentPickerSlot=null;renderTournamentSetup();
}
function randomizeAllTournamentSlots(){if(!tournamentDraft)return;tournamentDraft.selected.fill(null);tournamentDraft.expanded=false;tournamentDraft.scroll=0;renderTournamentSetup();}
function showManualTournamentSlots(){if(!tournamentDraft)return;tournamentDraft.expanded=true;renderTournamentSetup();$('.tournament-participants')?.scrollIntoView?.({block:'nearest',behavior:'smooth'});}
function resetTournamentSlots(){if(!tournamentDraft)return;for(let i=tournamentDraft.mode==='human'?1:0;i<32;i++)tournamentDraft.selected[i]=null;tournamentDraft.expanded=true;renderTournamentSetup();}
function createTournamentFromForm(){
 if(tournamentWorker||!tournamentDraft)return;const d=tournamentDraft,seed=randomSeed(),participants=selectTournamentParticipants({candidates:d.candidates,selected:d.selected.slice(0,d.size),size:d.size,seed,randomKeys:tournamentDraftPool().map(c=>c.key),fallbackKeys:['mine','saved'].includes(d.source)?d.candidates.map(c=>c.key):null});
 for(const deck of participants){const reason=matchBlockReason(deck,[deck]);if(reason)throw Error(reason);}
 saved.localTournament=createLocalTournament({id:uid(),participants,size:d.size,seed,first:d.first,mode:d.mode});saved.tournamentBattle=null;saved.tournamentSpectatorBattle=null;tournamentCheckpointToken=null;persist();tournamentDraft=null;tournamentPickerSlot=null;closeDialog();view='tournament';render();window.scrollTo(0,0);
}
function renderLocalTournament(){const t=activeTournament();shell(`${pageHead('アプリ内<span class="route-nowrap">トーナメント</span>',t?.mode==='cpu'?'好きなデッキの勝ち上がりを見届けよう。':'自分のデッキで優勝を目指そう。',`<button class="btn" data-action="nav" data-view="duel">遊び方を選ぶ</button>`,'LOCAL TOURNAMENT')}${t?localTournamentHTML(t,{busy:!!tournamentWorker,checkpoint:!!tournamentCheckpoint(),spectatorMatchId:tournamentSpectatorCheckpoint()?.matchId||null,autoWatch:saved.tournamentAutoWatch===true}):'<section class="panel"><p>トーナメントを作成できます。</p><button class="btn primary mt16" data-action="tournament-new">トーナメントを作る</button></section>'}`);}
function tournamentWatchContext(){return battle?.tournamentId&&activeTournament()?.id===battle.tournamentId?tournamentObservationInfo(activeTournament(),battle.tournamentMatchId):null;}
function cancelTournamentAutoAdvance(){tournamentAdvanceGeneration++;if(tournamentAdvanceTimer!==null)clearTimeout(tournamentAdvanceTimer);tournamentAdvanceTimer=null;tournamentAdvanceOwner=null;}
function canAutoWatchNext(){return view==='manual'&&!document.hidden&&!dialog.open&&!manualUI.logOpen&&saved.tournamentAutoWatch===true&&battle?.spectator&&!battle.tournamentExhibition&&[0,1].includes(battle.state.winner)&&!!tournamentWatchContext()?.nextMatchId&&!aiPlayback?.snapshot().paused&&!aiPlayback?.snapshot().hasNext;}
function syncTournamentAutoAdvance(){
 if(!canAutoWatchNext()){cancelTournamentAutoAdvance();return;}
 if(tournamentAdvanceTimer!==null&&tournamentAdvanceOwner===battle)return;
 cancelTournamentAutoAdvance();const owner=battle,token=tournamentAdvanceGeneration;tournamentAdvanceOwner=owner;
 tournamentAdvanceTimer=setTimeout(()=>{tournamentAdvanceTimer=null;tournamentAdvanceOwner=null;if(token!==tournamentAdvanceGeneration||battle!==owner||!canAutoWatchNext())return;watchNextTournamentMatch();},3000);
}
function watchNextTournamentMatch(){
 if(!battle?.tournamentId||battle.tournamentExhibition||![0,1].includes(battle.state.winner))return;
 recordManualOutcome();const info=tournamentWatchContext();if(!info?.nextMatchId)return;const id=battle.tournamentId;cancelTournamentAutoAdvance();startTournamentSpectatorMatch(id,info.nextMatchId);
}
function toggleTournamentAutoWatch(){saved.tournamentAutoWatch=saved.tournamentAutoWatch!==true;persist();if(dialog.open)closeDialog();render();syncTournamentAutoAdvance();}
function setPlaybackSpeed(value){if(!AI_SPEEDS[value])return;const p=ensureAIPlayback();if(!p)return;saved.playbackSpeed=value;p.setSpeed(value);persist();}
function returnToTournament(){aiPlayback?.suspend();closeDialog();view='tournament';render();window.scrollTo(0,0);}
function resumeTournamentBattle(){
 const checkpoint=tournamentCheckpoint(),t=activeTournament();if(!checkpoint||!t)return false;
 try{if(checkpoint.engineVersion!==ENGINE_VERSION)throw Error('対戦ルールが更新されています。この試合を最初から始めてください');const next=decodeBattleData(checkpoint.data);validateBattleResume(next,ENGINE_VERSION,getLegalActions);const match=humanTournamentMatch(t),opponent=t.players.find(p=>p.id===match.players.find(id=>id!=='human')).deck;
  if(next.tournamentId!==t.id||next.tournamentMatchId!==match.id||gameFinished(next.state)||deckSignature(next.decks[0])!==deckSignature(t.players.find(p=>p.id==='human').deck)||deckSignature(next.decks[1])!==deckSignature(opponent))throw Error('保存した対戦を確認できませんでした');
  aiPlayback?.dispose();aiPlayback=null;aiPlaybackBattle=null;battle=next;battleUndo=[];selectedHand=null;manualUI=newBattleUI();view='manual';render();window.scrollTo(0,0);scheduleAI();return true;
 }catch(e){saved.tournamentBattle=null;tournamentCheckpointToken=null;persist();toast(e.message);return false;}
}
function startTournamentHumanMatch(){const t=activeTournament(),match=humanTournamentMatch(t);if(!t||!match)return;if(tournamentCheckpoint()&&resumeTournamentBattle())return;
 const human=t.players.find(p=>p.id==='human').deck,o=t.players.find(p=>p.id===match.players.find(id=>id!=='human')).deck,reason=matchBlockReason(human,[o]);if(reason){toast(reason);return;}
 beginManualBattle(human,o,{tournamentId:t.id,tournamentMatchId:match.id,firstPlayer:t.first==='first'?0:t.first==='second'?1:match.players.indexOf('human')===0?match.first:1-match.first,seed:match.seed});
}
function startTournamentSpectatorMatch(id,matchId){
 const t=activeTournament(),m=t?.rounds.flat().find(m=>m.id===matchId);if(!t||t.id!==id||!m||m.players.includes('human')||tournamentWorker)return;
 const decks=m.players.map(id=>t.players.find(p=>p.id===id).deck),reason=matchBlockReason(decks[0],[decks[1]]);if(reason){toast(reason);return;}
 const checkpoint=tournamentSpectatorCheckpoint(m.id);
 if(checkpoint){try{
  if(checkpoint.engineVersion!==ENGINE_VERSION)throw Error('対戦ルールが更新されたため、この観戦を最初から始めます');
  const next=decodeBattleData(checkpoint.data);validateBattleResume(next,ENGINE_VERSION,getLegalActions);
  if(!next.spectator||next.tournamentExhibition||next.tournamentId!==t.id||next.tournamentMatchId!==m.id||gameFinished(next.state)||next.decks.some((d,i)=>deckSignature(d)!==deckSignature(decks[i])))throw Error('観戦の保存データを確認できないため、最初から始めます');
  aiPlayback?.dispose();aiPlayback=null;aiPlaybackBattle=null;battle=next;battleUndo=[];selectedHand=null;manualUI=newBattleUI();closeDialog();view='manual';render();window.scrollTo(0,0);scheduleAI();return;
 }catch(e){saved.tournamentSpectatorBattle=null;tournamentCheckpointToken=null;persist();toast(e.message);}}
 closeDialog();beginManualBattle(decks[0],decks[1],{spectator:true,tournamentId:t.id,tournamentMatchId:m.id,tournamentExhibition:m.winner!==null,firstPlayer:m.first,seed:m.seed});
}
function stopTournamentWorker(){tournamentWorker?.terminate();tournamentWorker=null;if(view==='tournament')render();}
function advanceLocalTournament(){
 const t=activeTournament();if(!t||t.champion||tournamentWorker)return;const observed=tournamentSpectatorCheckpoint();if(observed){startTournamentSpectatorMatch(t.id,observed.matchId);return;}if(tournamentCheckpoint()){startTournamentHumanMatch();return;}
 const round=currentTournamentRound(t),jobs=round.filter(m=>m.winner===null&&!m.players.includes('human')).map(m=>({...m,decks:m.players.map(id=>t.players.find(p=>p.id===id).deck)}));
 if(!jobs.length){startTournamentHumanMatch();return;}
 const owner=t.id,instance=new Worker(new URL('./tournament-worker.js?v=0.722.145',import.meta.url),{type:'module'});tournamentWorker=instance;view='tournament';render();
 const fail=message=>{if(tournamentWorker!==instance)return;stopTournamentWorker();toast('CPU対戦を進められませんでした：'+message);};
 instance.onmessage=({data})=>{if(tournamentWorker!==instance||activeTournament()?.id!==owner)return;
  if(data.type==='result'){try{const current=activeTournament(),m=current.rounds.flat().find(m=>m.id===data.matchId);if(!m||!([0,1].includes(data.winner)||data.winner===null&&['draw','mutual-loss','unresolved','rematch'].includes(data.outcome?.kind)))throw Error('対戦結果を確認してください');saved.localTournament=recordTournamentMatch(current,m.id,data.winner===null?null:m.players[data.winner],data.reason,data.outcome);persist();if(view==='tournament')render();}catch(e){fail(e.message);}}
  else if(data.type==='paused'){instance.terminate();tournamentWorker=null;if(view==='tournament')render();toast(data.message);}
  else if(data.type==='done'){instance.terminate();tournamentWorker=null;if(view==='tournament'){render();if(humanTournamentMatch(activeTournament()))startTournamentHumanMatch();else if(activeTournament()?.mode==='cpu'&&!activeTournament().champion)advanceLocalTournament();}}
  else if(data.type==='error')fail(data.message);
 };
 instance.onerror=()=>fail('再度お試しください');instance.postMessage({cards:battleCards,jobs});
}
function recordTournamentOutcome(){const t=activeTournament();if(!battle?.tournamentId||t?.id!==battle.tournamentId||!gameFinished(battle.state)||battle.tournamentResultRecorded)return false;
 const m=t.rounds.flat().find(m=>m.id===battle.tournamentMatchId);if(!m||m.winner!==null||battle.tournamentExhibition||battle.spectator&&m.players.includes('human'))return false;
 const winner=battle.state.winner===null?null:battle.spectator?m.players[battle.state.winner]:battle.state.winner===0?'human':m.players.find(id=>id!=='human');
 saved.localTournament=recordTournamentMatch(t,m.id,winner,battle.state.reason,battle.state.outcome||{kind:gameOutcome(battle.state)});battle.tournamentResultRecorded=true;if(battle.spectator)saved.tournamentSpectatorBattle=null;else saved.tournamentBattle=null;tournamentCheckpointToken=null;return true;
}

function matchBlockReason(d,targets){
 if(!targets.length||targets.some(x=>!x))return '相手デッキを選ぶと、対戦を開始できます。';
 if(targets.some(x=>!sameDeckFormat(d,x)))return '同じフォーマットのデッキを選んでください。';
 if(registrationErrors(d).length||targets.some(x=>registrationErrors(x).length))return 'デッキの枚数や構成を確認してください。';
 const mine=coverage(d).unsupported,opponents=targets.reduce((n,x)=>n+coverage(x).unsupported,0);
 if(mine||opponents)return `${[mine?`自分の${mine}枚`:null,opponents?`相手の${opponents}枚`:null].filter(Boolean).join('・')}のカード効果が未対応です。`;
 return [...validateDeck(d),...targets.flatMap(x=>validateDeck(x))].length?'デッキの構成・使用制限を確認してください。':'';
}
function matchDeckHTML(d,label,action,buttonLabel){const opponent=label==='相手'||label==='CPU 2';return `<article class="match-deck ${opponent&&d?'opponent-selected':''}"${deckMat(d)}><div class="match-slot-heading"><span class="match-step">${opponent?'02':'01'}</span><small>${label}のデッキ</small></div><div class="match-deck-info">${d?`${miniDeck(d)}<div class="grow"><h3>${esc(deckTitle(d))}</h3><small>${sum(d)}枚 · ${formatLabel(deckFormat(d))}</small>${readinessHTML(d)}${deckSaveStatusHTML(d)}</div>`:`<span class="match-deck-placeholder">${icon('decks',28)}</span><div class="grow"><h3>${opponent?'相手を選ぼう':'使うデッキを選ぼう'}</h3><small>保存済み・公式デッキから選べます</small></div>`}</div><div class="match-deck-buttons"><button class="btn ${!d?'primary':''}" data-action="${action}" aria-label="${buttonLabel}">${d?'デッキを変更':'デッキを選ぶ'}${icon('chevron',13)}</button>${opponent?`<button class="btn" data-action="random-opponent" aria-label="相手デッキをランダムで選ぶ">${icon('shuffle',16)}ランダム</button>`:''}</div></article>`;}
function renderMatch(){
 const spectate=mode==='spectate',d=matchDeck(),o=selectedOpponent(),base=mode==='auto'&&comparisonId?saved.history.find(r=>r.id===comparisonId):null,targets=mode==='auto'?simulationOpponents(base):[o],reason=d?matchBlockReason(d,targets):'使うデッキを選ぶと、対戦を準備できます。',multiple=mode==='auto'&&(allOpp||!!base),plan=mode==='auto'?simulationPlan(count,targets.length,base?.count):null,actualFirst=mode==='auto'&&base?base.first:first;
 const summary=multiple?`<article class="match-deck opponent-selected"><div class="match-slot-heading"><span class="match-step">02</span><small>相手のデッキ</small></div><div class="match-deck-info"><span class="match-deck-placeholder">${icon('decks',28)}</span><div class="grow"><h3>${base?(targets.length===1?esc(deckTitle(targets[0])):'履歴と同じ相手'):'登録した相手すべて'}</h3><small>${targets.length}デッキ · 合計${fmt(plan.total)}戦</small></div></div><button class="btn full" data-action="choose-opponent">相手を選び直す</button></article>`:matchDeckHTML(o,spectate?'CPU 2':'相手','choose-opponent',spectate?'CPU 2のデッキを変更':'相手デッキを変更');
 shell(`<div class="match-prep">${pageHead(spectate?'CPU同士を観戦':mode==='manual'?'CPUと対戦':'自動シミュレーション',spectate?'2つのデッキを選んで、CPUの対戦を見よう。':'デッキと相手を選んで、はじめよう。','','READY TO DUEL')}<section class="match-overview" aria-label="対戦するデッキ">${matchDeckHTML(d,spectate?'CPU 1':'自分','select-my-deck',spectate?'CPU 1のデッキを変更':'自分のデッキを変更')}${summary}</section>${base?`<div class="mb16">${notice(canCompareRun(base)?'対戦履歴と同じ相手・回数・先後・乱数条件で比較します。':plan.compare?'前回と対戦処理のバージョンが異なるため、新しい対戦として記録します。':'過去の対戦回数が上限を超えています。同じ相手で新しく対戦し、前回との勝率比較は行いません。')}</div>`:''}${mode==='auto'?`<section class="panel match-count-card"><label for="match-count">対戦回数${multiple?'（相手ごと）':''}</label><select class="field" id="match-count" ${plan.compare?'disabled':''}>${plan.choices.map(n=>`<option value="${n}" ${plan.count===n?'selected':''}>${fmt(n)}回</option>`).join('')}</select></section>`:''}<details class="panel setup-card match-options" ${base||matchOptionsOpen?'open':''}><summary><span>${icon('settings',17)}詳細設定</span><small>先攻・後攻${mode==='manual'?'・練習モード':''}</small></summary><div class="match-options-body"><div class="row gap8 wrap mb16"><button class="btn primary" data-action="nav" data-view="beginner">チュートリアル</button><button class="btn" data-action="practice-scenarios">盤面から練習する</button>${!base&&matchFormat()===ORIGINAL?'<button class="btn" data-action="weekly-cpu">デッキライブラリから相手を選ぶ</button>':''}</div>${formatField('match-format',matchFormat(),mode,!!base)}<div class="setup-line"><label for="match-first">先攻・後攻</label><select class="field" id="match-first" ${base&&mode==='auto'?'disabled':''}><option value="random" ${actualFirst==='random'?'selected':''}>${mode==='auto'?'交互に入れ替え':'ランダム'}</option><option value="first" ${actualFirst==='first'?'selected':''}>${spectate?'CPU 1が先攻':'先攻'}</option><option value="second" ${actualFirst==='second'?'selected':''}>${spectate?'CPU 2が先攻':'後攻'}</option></select></div>${mode==='auto'?`<label class="checkbox-row"><input type="checkbox" id="all-opponents" ${allOpp?'checked':''} ${!opponentDecks().some(matchesFormat)||base?'disabled':''}>登録した相手すべてと対戦</label>`:mode==='manual'?`<label class="checkbox-row"><input type="checkbox" id="practice-mode" ${practice?'checked':''}>練習モード（ヒント・待った）</label>`:'<p class="small">両方のデッキをCPUが操作します。観戦中に一時停止・速度変更ができます。</p>'}<button class="details-link" data-action="about">対応カード・ルールを確認 ${icon('chevron',11)}</button></div></details><section class="match-launch" aria-label="対戦の開始"><p id="match-block-reason" class="${reason?'match-ready-reason':'match-ready-ok'}">${esc(reason||'デッキの準備ができました。')}</p><button class="btn primary full" data-action="start-match" aria-label="${spectate?'観戦をはじめる':mode==='auto'?'シミュレーション開始':'対戦をはじめる'}" aria-describedby="match-block-reason" data-blocked="${!!reason}" ${mode==='auto'&&running||reason?'disabled':''}>${icon('play',18)}${spectate?'観戦をはじめる':mode==='auto'?(multiple?'合計':'')+fmt(plan.total)+'回シミュレーション':'対戦をはじめる'}</button></section></div>`);
}
function combinedStats(results){const keys=['total','wins','losses','draws','mutualLosses','unresolved','completed','earlyCreatures'];const out=Object.fromEntries(keys.map(k=>[k,results.reduce((s,r)=>s+(r.stats[k]||0),0)]));out.rate=out.wins+out.losses?out.wins/(out.wins+out.losses):0;out.averageTurns=out.completed?results.reduce((s,r)=>s+r.stats.averageTurns*r.stats.completed,0)/out.completed:0;out.groups=[0,1].map(i=>({count:results.reduce((s,r)=>s+r.stats.groups[i].count,0),wins:results.reduce((s,r)=>s+r.stats.groups[i].wins,0)}));out.cards={};for(const r of results)for(const[id,x]of Object.entries(r.stats.cards)){out.cards[id]||={count:0,wins:0};out.cards[id].count+=x.count;out.cards[id].wins+=x.wins;}const z=1.96,n=out.completed,p=out.rate,den=1+z*z/(n||1),center=(p+z*z/(2*(n||1)))/den,half=z*Math.sqrt(p*(1-p)/(n||1)+z*z/(4*(n||1)**2))/den;out.interval=n?[Math.max(0,center-half),Math.min(1,center+half)]:null;return out;}
let simulationStore=null,simulationResult=null,readingRun=false;
function simulationStorage(){
 return simulationStore??=createSimulationStore(appLocalStorage(),{engine:ENGINE_VERSION,ai:AI_VERSION,rules:RULE_VERSION});
}
function restoreSimulation(){
 const {run,error}=simulationStorage().restore(saved.history,matchBlockReason);
 if(error)toast(error);
 if(!run)return;
 const completed=run.games.length,total=run.count*run.opponents.length;
 const finished=new Set(run.games.map((g,i)=>g.simulationIndex??i));
 let next=0;
 while(finished.has(next))next++;
 const current=run.opponents[Math.floor(Math.min(next,total-1)/run.count)].name;
 running={...run,total,current,completed,savedCount:completed,paused:true,stats:completed?aggregate(run.games):null};
}
function saveSimulation(){
 const r=running,status=simulationStorage().save(r);
 if(status==='changed'){
  stopSimulationWorker();running=null;
  toast('別のタブで対戦状況が変わりました。再読み込みしてください。');
  refreshSimulationUI();
  return false;
 }
 if(status==='saved')r.savedCount=r.completed;
 else if(!r.saveFailed)toast('自動保存できません。空き容量やブラウザの設定を確認してください。');
 r.saveFailed=status!=='saved';
 return true;
}
function simulationStrip(){
 const r=running;
 if(!r&&!simulationResult)return '';
 const progress=r?Math.round(100*r.completed/r.total):100;
 const status=r?(r.paused?'一時停止中':'対戦中')+' '+fmt(r.completed)+' / '+fmt(r.total)+'戦':'対戦完了';
 const action=r?.paused?(r.previousGames!=null?'<button data-action="nav" data-view="analysis">再計算の確認</button>':'<button data-action="resume-run">再開</button>'):!r?'<button data-action="dismiss-run" aria-label="完了通知を閉じる">×</button>':'';
 return `<div class="simulation-status"><button data-action="nav" data-view="analysis"><span>${status}</span><span class="simulation-meter" aria-hidden="true"><i style="width:${progress}%"></i></span><span>${r?.saveFailed?'保存失敗':r?'詳細':'結果を見る'} ›</span></button>${action}</div>`;
}
function refreshSimulationUI(){
 if(view==='analysis'&&!readingRun){
  if(running)renderProgress();else render();
  return;
 }
 const strip=$('#simulation-strip');
 if(strip)strip.innerHTML=simulationStrip();
 const launch=view==='battle'&&mode==='auto'&&$('[data-action="start-match"]');
 if(launch)launch.disabled=!!running||launch.dataset.blocked==='true';
}
function stopSimulationWorker(){
 worker?.terminate();worker=null;
}
function pauseSimulation(error=''){
 if(!running)return;
 stopSimulationWorker();
 running.paused=true;
 running.error=error;
 if(saveSimulation())refreshSimulationUI();
}
function discardSimulation(){
 if(!running)return;
 stopSimulationWorker();
 simulationStorage().clear();
 running=null;closeDialog();refreshSimulationUI();
 toast('シミュレーションを終了しました');
}
function finishSimulation(data){
 const r=running;
 stopSimulationWorker();
 const results=data.results.map(x=>({...x,games:undefined,samples:[...x.games.filter(g=>g.winner===0).slice(0,4),...x.games.filter(g=>g.winner===1).slice(0,4),...x.games.filter(g=>g.winner===null).slice(0,2)]}));
 const result={id:r.id,created:new Date().toISOString(),deck:r.deck,count:r.count,seed:r.seed,first:r.first,results,stats:combinedStats(results),baseline:r.baseline,version:ENGINE_VERSION,aiVersion:AI_VERSION,rules:RULE_VERSION,checkedAt:metadata.checkedAt};
 const prior=saved.history;
 saved.history=[result,...saved.history.filter(x=>x.id!==result.id)].slice(0,HISTORY_BACKUP_LIMIT);
 persist();
 if(!storageOK){
  saved.history=prior;
  pauseSimulation('結果を保存できません。端末の空き容量を増やしてから再試行してください。');return;
 }
 simulationStorage().clear();
 running=null;
 if(dialog.open&&dialog.querySelector?.('[data-action="discard-run"]'))closeDialog();
 if(view==='analysis'&&!readingRun)activeRun=result;
 else simulationResult=result;
 refreshSimulationUI();
 toast('シミュレーションが完了しました');
}
function runSimulationWorker(){
 const r=running;
 if(!r||worker)return;
 delete r.previousGames;
 r.paused=false;r.error='';
 if(!saveSimulation())return;
 refreshSimulationUI();
 try{
  const lanes=simulationLanes(r.total-r.completed,globalThis.navigator);
  const instance=simulationPool(()=>new Worker(new URL('./worker.js?v=0.722.145',import.meta.url),{type:'module'}),lanes,aggregate);
  worker=instance;
  instance.onmessage=({data})=>{
   if(worker!==instance||running!==r)return;
   if(data.type==='progress'){
    if(data.completed!==r.games.length+1||data.total!==r.total||!data.game){pauseSimulation('対戦記録を確認できませんでした。');return;}
    r.games.push(data.game);
    r.completed=data.completed;r.current=data.current;r.stats=data.stats;
    if(saveSimulation())refreshSimulationUI();
   }else if(data.type==='done'){
    if(r.games.length!==r.total){pauseSimulation('未完了の対戦があります。');return;}
    if(saveSimulation())finishSimulation(data);
   }else if(data.type==='error')pauseSimulation('対戦を中断しました。'+data.message);
  };
  instance.onerror=()=>{if(worker===instance)insightCount?.('error','simulation');if(worker===instance)pauseSimulation('対戦処理を読み込めませんでした。');};
  instance.postMessage({cards:battleCards,deck:r.deck,opponents:r.opponents,count:r.count,seed:r.seed,first:r.first,played:r.games});
 }catch{pauseSimulation('対戦処理を開始できませんでした。');}
}

function startSimulation(deck,options={}){
 if(running)return;const errors=validateDeck(deck);if(errors.length){toast(errors[0]);return;}
 const base=comparisonId?saved.history.find(r=>r.id===comparisonId):null;
 deck=displayDeck(deck);
 const opponents=(options.opponents||simulationOpponents(base)).map(displayDeck);if(!opponents.length||opponents.some(d=>!d)){toast('相手デッキを選択してください');return;}
 if(opponents.some(o=>!sameDeckFormat(deck,o))){toast('同じフォーマットのデッキを選んでください');return;}
 const opponentErrors=opponents.flatMap(d=>validateDeck(d));if(opponentErrors.length){toast('相手デッキ：'+opponentErrors[0]);return;}
 const plan=simulationPlan(options.count??count,opponents.length,base?.count),n=plan.count,seed=options.seed??base?.seed??crypto.getRandomValues(new Uint32Array(1))[0],f=options.first||base?.first||first;
 running={id:uid(),games:[],completed:0,total:plan.total,current:opponents[0].name,deck:clone(deck),count:n,seed,first:f,opponents:clone(opponents),baseline:plan.compare&&canCompareRun(base)?base.id:null};
 comparisonId=null;simulationResult=null;readingRun=false;view='analysis';
 if(!base)rememberMatchSetup(deck,opponents[0],{mode:'auto',first:f,count:n,allOpp});
 runSimulationWorker();
}
function renderProgress(){if(view!=='analysis')return;const r=running;if(!r)return;const percent=Math.round(r.completed/r.total*100);
 const note=r.saveFailed?(r.savedCount?'保存済みは'+fmt(r.savedCount)+'戦です。':'保存できません。')+'ページを閉じると、未保存の対戦は失われます。':r.completed?'この端末に'+fmt(r.completed)+'戦分を保存しました。':'対戦が終わるたびに、この端末に自動保存します。';
 const paused=r.paused;
 shell(`${pageHead(paused?'自動対戦の再開':'自動対戦中',paused?(r.previousGames!=null?'CPUが更新されました。旧版の'+r.previousGames+'戦分は再計算を始めるまで保持します。デッキ・対戦相手・先後・乱数の条件は同じです。':r.completed===r.total?'全試合が終了しました。結果を履歴に保存できます。':'開始時のデッキで、次の試合から再開します。'):'デッキ編集中も対戦は続きます。','','SIMULATING')}<div class="panel loading-panel"><div class="row spread"><span class="badge green">${paused?'一時停止中':'<span class="running-dot"></span>実行中'}</span><span class="small">${formatLabel(deckFormat(r.deck))}</span></div>${paused?'':'<div class="progress-ring"></div>'}<h2>${esc(deckTitle(r.deck))} vs ${esc(r.current)}</h2><p class="muted mt8">${fmt(r.completed)} / ${fmt(r.total)} 戦</p><div class="progress-track"><span style="width:${percent}%"></span></div><div class="row spread mt8"><small>対戦処理・集計</small><small>${percent}%</small></div>${r.stats?`<div class="stats-grid mt24"><div class="metric"><small>現在の勝率</small><strong class="green">${pct(r.stats.rate)}%</strong></div><div class="metric"><small>勝利</small><strong>${fmt(r.stats.wins)}</strong></div><div class="metric"><small>敗北</small><strong>${fmt(r.stats.losses)}</strong></div></div>`:''}<p class="small mt16" role="status">${esc(note)}</p>
 ${r.error?`<p class="notice" role="alert">${esc(r.error)}</p>`:''}
 <div class="row gap8 wrap mt16"><button class="btn primary" data-action="${paused?'resume-run':'pause-run'}">${paused?(r.previousGames!=null?'同じ条件で最初から再計算':r.completed===r.total?'結果を保存する':'続きから再開'):'一時停止'}</button><button class="btn" data-action="nav" data-view="home">ホームへ</button></div>
 <button class="btn run-cancel" data-action="cancel-run">中止して記録を破棄</button></div>`);}
function resultBar(s){return `<div class="winbar"><span class="win" style="width:${s.total?s.wins/s.total*100:0}%"></span><span class="unresolved" style="width:${s.total?s.unresolved/s.total*100:0}%"></span></div><div class="row spread mt8"><strong class="green small">${fmt(s.wins)}勝</strong><span class="small">${s.draws?`引き分け ${s.draws}戦 · `:''}${s.unresolved?`未決着 ${s.unresolved}戦`:''}${s.mutualLosses?` · 両者敗北 ${s.mutualLosses}戦（敗に含む）`:''}</span><strong class="red small">${fmt(s.losses)}敗</strong></div>`;}
function insights(r){const s=r.stats,eligible=Object.entries(s.cards).filter(([,v])=>v.count>=10).sort((a,b)=>b[1].wins/b[1].count-a[1].wins/a[1].count),top=eligible[0],earlyRate=s.total?s.earlyCreatures/s.total:0;return `<div class="insight"><span class="insight-icon">${icon('bolt',17)}</span><div><h3>序盤の展開をチェック</h3><p>自分の3ターン目までにクリーチャーが場に出た対戦は ${fmt(s.earlyCreatures)} / ${fmt(s.total)}戦（${pct(earlyRate)}%）です。</p><small>${earlyRate<.8?'低コストの枚数や文明の配分を見直し、改良前後で比較できます。':'次は相手のブロッカーや除去への対応を対戦記録で確認しましょう。'}</small></div></div>${top?`<div class="insight"><span class="insight-icon">${icon('spark',17)}</span><div><h3>序盤に使ったカードと勝率</h3><p>「${esc(card(top[0]).name)}」を3ターン目までに使った${top[1].count}戦では、勝率 ${pct(top[1].wins/top[1].count)}%でした。</p><small>使用と勝利の関係を示す集計です。勝因と断定するものではありません。</small></div></div>`:''}<div class="insight"><span class="insight-icon">${icon('shield',17)}</span><div><h3>苦手な相手を掘り下げる</h3><p>${esc(deckTitle([...r.results].sort((a,b)=>a.stats.rate-b.stats.rate)[0]?.opponent))}との相性を、シールドが減った場面・除去された場面から見返せます。</p><button class="details-link mt8" data-action="sample-replay" data-run="${r.id}" data-outcome="loss">負けた対戦を見返す ${icon('chevron',12)}</button></div></div>`;}
function canCompareRun(run){
 return run.version===ENGINE_VERSION&&run.aiVersion===AI_VERSION&&run.rules===RULE_VERSION&&
  simulationPlan(run.count,run.results.length,run.count).compare;
}
function manualReview(){
 if(view!=='manual'||!battle||battle.spectator||battle.practiceScenario||!gameFinished(battle.state))return null;
 const sample=runSummary(battle.state),stats=aggregate([sample]);
 return {manual:true,id:battle.manualGame,deck:battle.decks[0],stats,results:[{opponent:battle.decks[1],samples:[sample],stats}]};
}
function saveAdvice(run,index){
 if(!run||running)return;
 if(run.manual){
  if(view!=='manual'||run.id!==battle?.manualGame||!dialog.open)return;
 }else if(view!=='analysis'||run.id!==activeRun?.id)return;
 const idea=deckAdvice(run,registry)[index];
 const next=idea&&swapDeck(run.deck,idea.add.id,idea.out.id,registry);
 if(!next){toast('入れ替え候補を確認できませんでした。結果を開き直してください。');return;}
 const error=matchBlockReason(next,run.results.map(x=>x.opponent));
 if(error){toast(error);return;}
 const name=deckTitle(run.deck).slice(0,36)+' 改良版・'+idea.add.c.name.slice(0,18);
 const copy=prepareDeckCopy(saved.decks,{...next,name},registry,{id:uid(),created:new Date().toISOString()});
 const state=copy.alreadyExists?{...saved}:saveDeckWithHistory(saved,copy.deck);
 if(!run.manual)state.selected=copy.deck.id;
 if(!commitDeckSnapshot(state,'改良版を保存できませんでした。端末の空き容量を確認してください。'))return;
 if(run.manual){
  closeDialog();
  toast(copy.alreadyExists?'同じ構成のデッキが保存済みです':'改良版をマイデッキに保存しました');
  return;
 }
 comparisonId=run.id;
 mode='auto';first=run.first;allOpp=run.results.length>1;selectedOpp=run.results[0].opponent.id;
 selectedFormat=deckFormat(copy.deck);count=simulationPlan(run.count,run.results.length).count;
 matchOptionsOpen=false;view='battle';render();window.scrollTo(0,0);
 toast(copy.alreadyExists?'同じ構成の保存済みデッキを選択しました':'元のデッキを残して改良版を保存しました');
}
function renderAnalysis(){
 if(!readingRun&&running){renderProgress();return;}
 if(!readingRun&&simulationResult){activeRun=simulationResult;simulationResult=null;}
 if(!ensureDetailsForView())return;const r=activeRun||saved.history[0];if(!r){shell(`${pageHead('分析・比較','自動対戦の結果から、次の1枚を考えよう。','','PERFORMANCE')}<div class="panel empty-state">${icon('analysis',44)}<h2>最初の分析をはじめよう</h2><p>デッキと相手を選んで自動対戦すると、ここに結果が表示されます。</p><button class="btn primary" data-action="nav" data-view="battle">${icon('play',15)}対戦を準備する</button></div>`);return;}activeRun=r;const s=r.stats,before=r.baseline?saved.history.find(h=>h.id===r.baseline&&h.version===r.version&&h.aiVersion===r.aiVersion&&h.rules===r.rules):null;
 shell(`${pageHead('対戦の結果','実行した対戦の記録から、デッキの強みと課題を確認。','','SIMULATION REPORT')}<div class="run-layout"><section class="stack"><div class="panel"><div class="matchup"><div class="matchup-side"${deckMat(r.deck)}><strong>${esc(deckTitle(r.deck))}</strong>${miniDeck(r.deck)}</div><span class="versus">VS</span><div class="matchup-side"${deckMat(r.results.length===1?r.results[0].opponent:null)}><strong>${esc(r.results.length>1?`${r.results.length}種類の相手`:deckTitle(r.results[0].opponent))}</strong>${miniDeck(r.results[0].opponent)}</div></div><div class="run-top mt16"><span class="row gap8"><span class="check-circle">${icon('check',13)}</span><strong>シミュレーション完了</strong></span><span class="muted">${fmt(s.total)}戦</span></div><div class="small">${r.results.length>1?'選択した相手全体の':'この相手との'}勝率</div><div class="win-number">${pct(s.rate)}<span>%</span></div>${resultBar(s)}<p class="confidence">95%信頼区間 ${s.interval?`${pct(s.interval[0])}–${pct(s.interval[1])}%`:'算出不可'} · 未決着は勝率から除外</p><div class="stats-grid"><div class="metric"><small>先攻の勝率</small><strong>${s.groups[0].count?pct(s.groups[0].wins/s.groups[0].count)+'%':'—'}</strong><small>${fmt(s.groups[0].count)}戦</small></div><div class="metric"><small>後攻の勝率</small><strong>${s.groups[1].count?pct(s.groups[1].wins/s.groups[1].count)+'%':'—'}</strong><small>${fmt(s.groups[1].count)}戦</small></div><div class="metric"><small>平均決着ターン</small><strong>${s.averageTurns.toFixed(1)}</strong><small>両者の合計ターン</small></div></div><div class="row gap8 wrap mt16"><button class="btn" data-action="run-diagnosis">初手・マナ・相性</button>${s.wins+s.losses?'<button class="btn" data-action="share-simulation">勝率を共有</button>':''}<button class="btn" data-action="run-export" data-id="${r.id}">${icon('download',15)}結果を書き出す</button></div></div>${before?`<div class="panel"><div class="panel-title"><h2>改良前後の比較</h2><span class="badge green">同じ対戦条件</span></div><p class="small">${esc(deckTitle(before.deck))} → ${esc(deckTitle(r.deck))}</p>${comparisonHTML(before,r,registry)}<button class="details-link mt8" data-action="compare-detail" data-id="${r.id}">カードの変更内容を見る ${icon('chevron',12)}</button></div>`:''}${adviceHTML(r,{registry,art,esc,withCardGuide,hostname:location.hostname,canCompare:canCompareRun(r),busy:!!running})}<details class="simple-fold panel" data-fold="breakdown"><summary>相手別の勝率・序盤に使ったカード</summary><div class="panel"><div class="panel-title"><h2>相手別の勝率</h2><span class="small">実行結果</span></div>${r.results.map((x,i)=>`<div class="matchup-row"><span class="label">${esc(deckTitle(x.opponent))}</span><div class="bar-track"><span style="width:${x.stats.rate*100}%"></span></div><strong class="green small">${pct(x.stats.rate)}%</strong><button class="icon-btn" data-action="result-detail" data-run="${r.id}" data-index="${i}" aria-label="この相手との記録">${icon('chevron',15)}</button></div>`).join('')}</div><div class="panel"><div class="panel-title"><h2>序盤に使ったカード</h2><span class="badge">3ターン目まで</span></div><div class="table-wrap"><table><thead><tr><th>カード</th><th>使用した対戦</th><th>そのときの勝率</th></tr></thead><tbody>${Object.entries(s.cards).sort((a,b)=>b[1].count-a[1].count).map(([id,x])=>`<tr><td><button class="details-link" data-action="card-detail" data-id="${id}">${esc(card(id)?.name||id)}</button></td><td>${fmt(x.count)}戦</td><td>${pct(x.wins/x.count)}%</td></tr>`).join('')}</tbody></table></div><p class="source-note mt16">各カードを使った対戦は重複します。カード単体の効果を分離した数値ではありません。</p></div></details></section><aside class="stack"><div class="panel"><div class="panel-title"><h2>勝敗のポイント</h2>${icon('analysis',17)}</div>${insights(r)}<button class="btn primary full mt16" data-action="improve" data-id="${r.id}" ${r.version!==ENGINE_VERSION?'disabled':''}>${icon('edit',15)}${canCompareRun(r)?'デッキを改良して比較':'デッキを改良して再戦'}</button>${r.version!==ENGINE_VERSION?'<p class="source-note mt8">旧バージョンの結果です。現在のエンジンで対戦し直すと、同じ条件での比較が使えます。</p>':''}</div><div class="panel"><h3>対戦を見返す</h3><p class="small mt8">実際の行動とカードの処理を、順番に確認できます。</p><div class="row mt16"><button class="btn grow" data-action="sample-replay" data-run="${r.id}" data-outcome="win">勝った対戦</button><button class="btn grow" data-action="sample-replay" data-run="${r.id}" data-outcome="loss">負けた対戦</button></div></div><div class="panel"><h3>分析の条件</h3><ul class="source-list"><li>実行：${date(r.created)}</li><li>カード・制限確認：${r.checkedAt}</li><li>${esc(r.rules)}</li><li>AI：${r.aiVersion?`先読み v${esc(r.aiVersion)}`:`ルールベース v${esc(r.version)}`}</li><li>各相手 ${fmt(r.count)}戦 / ${r.first==='random'?'先後交互':r.first==='first'?'先攻固定':'後攻固定'}</li></ul><p class="source-note">このアプリ内の対戦結果です。実際の大会勝率とは区別してください。</p></div></aside></div>`);
}
function backupDecks(){
 const keep=d=>({name:d.name,cards:d.cards,format:deckFormat(d),...copyExtraDeck(d,rows=>rows),...deckArtFields(d),...historicalMetadata(d),tags:normalizeDeckTags(d.tags),favorite:d.favorite===true});
 download('decklab-decks.json',JSON.stringify({schema:'decklab-decks-v1',decks:saved.decks.map(keep),friends:saved.friends.map(keep)}));
}
async function restoreDecks(file){
 if(!file)return;
 try{
  if(file.size>8*1024*1024)throw Error();
  const data=JSON.parse(await file.text());
  if(data.schema!=='decklab-decks-v1'||!Array.isArray(data.decks)||!Array.isArray(data.friends)||view!=='decks')throw Error();
  let skipped=0;
  const append=(rows,existing,category)=>{
   const signature=d=>JSON.stringify([d.name,deckFormat(d),d.cards,...extraDeckKeys.map(k=>d[k]||[]),deckArtFields(d),normalizeDeckTags(d.tags),!!d.favorite]);
   const seen=new Set(existing.map(signature)),added=[];
   for(const item of rows){
    try{
     if(!item||item.deck||typeof item.name!=='string'||!Array.isArray(item.cards))throw Error();
     const deck={...parseDeckText(JSON.stringify(item)),category,tags:normalizeDeckTags(item.tags),favorite:item.favorite===true};
     const key=signature(deck);
     if(seen.has(key))throw Error();
     seen.add(key);added.push(deck);
    }catch{skipped++}
   }
   return added;
  };
  const mine=append(data.decks,saved.decks,'自分'),others=append(data.friends,saved.friends,'相手');
  if(!mine.length&&!others.length){toast('追加できるデッキがありません。重複または形式をご確認ください');return;}
  if(!confirm('マイデッキ '+mine.length+'件、相手 '+others.length+'件を追加しますか？ 重複・使用できない構築は '+skipped+'件スキップします。'))return;
  saved.decks.push(...mine);saved.friends.push(...others);persist();
  if(!storageOK){saved.decks.splice(saved.decks.length-mine.length);saved.friends.splice(saved.friends.length-others.length);return;}
  render();toast('デッキを追加しました');
 }catch{toast('復元できませんでした。バックアップファイルを確認してください');}
}
function exportHistoryBackup(){const backup=makeHistoryBackup(saved,registry,{appVersion:APP_VERSION});download('duema-history-'+new Date().toISOString().replace(/[:.]/g,'-')+'.json',encodeHistoryBackup(backup));toast('履歴ファイルを保存しました');}
function showHistoryImportPreview(backup){const preview=mergeHistoryBackup(saved,backup,registry),counts=historyBackupCounts(backup.data),context=uid();showDialog('履歴の取り込み内容を確認',`<p>ファイル内：自動対戦 ${counts.automatic}件・オンライン対戦 ${counts.online}件・手動とキャラ戦績 ${counts.manual}組</p><p class="small mt16">新しく追加：自動 ${preview.report.automatic}件・オンライン ${preview.report.online}件・戦績 ${preview.report.manual}組。重複 ${preview.report.duplicates}件は追加しません。</p>${preview.report.manualConflicts?`<p class="notice mt16">同じ相手の手動・キャラ戦績が ${preview.report.manualConflicts}組あります。通常は、この端末の戦績を残します。</p><label class="small mt16"><input type="checkbox" id="history-backup-replace-manual"> 同じ相手の手動・キャラ戦績を、ファイルの内容に置き換える</label>`:''}<p class="small mt16">デッキ・設定・進行中の対戦は変更しません。現在の履歴も、先にファイルへ保存できます。</p>`,`<button class="btn" data-action="history-backup-export">現在の履歴を書き出す</button><button class="btn" data-action="close-dialog">キャンセル</button><button class="btn primary" data-action="history-backup-confirm" data-context="${context}">確認して取り込む</button>`);historyImportPreview={backup,context,fingerprint:historyBackupFingerprint(saved)};}
async function processHistoryBackupFile(file){if(!file)return;if(file.size>HISTORY_BACKUP_MAX_BYTES){toast('8MB以下の対戦履歴ファイルを選んでください');return;}const request=historyFileRequest={},origin=view;try{const text=await file.text();if(historyFileRequest!==request||view!==origin)return;const backup=decodeHistoryBackup(text,registry);showHistoryImportPreview(backup);}catch(error){if(historyFileRequest===request)toast(error.message);}finally{if(historyFileRequest===request)historyFileRequest=null;}}
function confirmHistoryBackup(context){const preview=historyImportPreview;if(!preview||!dialog.open||context!==preview.context)return;if(preview.fingerprint!==historyBackupFingerprint(saved)){showHistoryImportPreview(preview.backup);toast('履歴が更新されたため、取り込み内容をもう一度確認してください');return;}try{const merged=mergeHistoryBackup(saved,preview.backup,registry,{replaceManual:$('#history-backup-replace-manual')?.checked===true});storeHistoryRestore(appLocalStorage(),key,merged.saved);saved=merged.saved;storageOK=true;closeDialog();render();toast('履歴を取り込みました');}catch(error){toast(error.message);}}
function renderHistory(){shell(`${pageHead('対戦履歴','過去の結果も、改良のヒントに。','','YOUR PROGRESS')}${historyBackupHTML(saved)}${saved.history.length?saved.history.map(r=>`<article class="history-item" data-action="open-run"${deckMat(r.deck)} data-id="${r.id}" role="button" tabindex="0"><div class="history-rate">${pct(r.stats.rate)}<small>%</small></div><div class="grow"><h3>${esc(deckTitle(r.deck))}</h3><p>${esc(r.results.map(x=>deckTitle(x.opponent)).join(' / '))}</p><div class="row gap8 mt8"><span class="badge">${fmt(r.stats.total)}戦</span><small>${date(r.created)}</small>${r.baseline?'<span class="badge green">改良版</span>':''}</div></div>${icon('chevron',18)}</article>`).join(''):`<div class="panel empty-state">${icon('history',42)}<h2>対戦の記録はまだありません</h2><p>自動対戦を実行すると、結果をこの端末に保存します。</p><button class="btn primary" data-action="nav" data-view="battle">対戦をはじめる</button></div>`}<p class="source-note mt16">最新100件をこのブラウザに保存します。各結果には代表的な対戦の再現用データを保存しています。</p>`);}
function showSpectatorZone(owner,zone){
 if(!battle?.spectator||![0,1].includes(owner)||!['mana','grave','extra','seals','abyss'].includes(zone))return;
 const rows=battle.state.players[owner][zone]||[],labels={mana:'マナゾーン',grave:'墓地',extra:'超次元ゾーン',seals:'封印',abyss:'深淵ゾーン'};
 showDialog('CPU '+(owner+1)+'の'+labels[zone],`<p class="small">カードをタップして能力を確認できます。</p><div class="manual-field-list">${rows.map(x=>x.faceDown||zone==='seals'?'<article><span class="grow">裏向きのカード</span></article>':`<article>${art(x.cardId,{artId:x.artId})}<div class="grow"><strong>${esc(card(x.cardId).name)}</strong>${zone==='mana'?'<small>'+(x.tapped?'使用済み・タップ中':'未使用・アンタップ')+'</small>':''}</div><button class="btn sm" data-action="card-detail" data-id="${esc(x.cardId)}">詳細</button></article>`).join('')||'<p class="small">カードはありません。</p>'}</div>`);
}
function showManualStatus(player,uid){
 if(!battle)return;const s=battle.state,m=creatureStatusModel(s,player,uid);if(!m)return;
 const hyper=hyperModeModel(s,player,uid),controls=manualModel(s,manualUI);
 const artId=s.players[player].battle.find(x=>x.uid===uid)?.artId||'';
 const rinne=player===0?controls.rinne.find(a=>a.uid===uid):null;
 const stay=!battle.spectator&&player===0&&controls.human?controls.actions.find(a=>a.g2721StayBurst&&a.uid===uid):null;
 const choice=!battle.spectator&&boardChoice(s,manualUI,player,'battle',uid),attack=!battle.spectator&&!player&&controls.actions.some(a=>a.player===0&&a.kind==='attack'&&a.uid===uid);
 showDialog('カードの状態',creatureStatusHTML(s,player,uid,{art})+graveSummonStatusHTML(s,player,uid)+(hyper?`<p class="small mt16">${esc(hyper.reason)}</p>`:''),`${rinne?rinneActionHTML(rinne,controls.context):''}${stay?`<button class="btn primary" data-action="battle-step" data-index="${stay.id}">ステイ・バーストを使う</button>`:''}${!battle.spectator&&player===0&&hyper?.action?`<button class="btn primary" data-action="battle-step" data-index="${hyper.action.id}">${hyper.need===2?'OVERハイパー化する':'ハイパー化する'}</button>`:''}${choice||attack?`<button class="btn primary" data-action="manual-creature" data-player="${player}" data-uid="${esc(uid)}">${choice?'このカードを選ぶ':'攻撃先を選ぶ'}</button>`:''}${m.id?`<button class="btn" data-action="card-detail" data-id="${esc(m.id)}" data-art-id="${esc(artId)}">能力を見る</button><button class="btn" data-action="battle-report-card" data-id="${esc(m.id)}" data-art-id="${esc(artId)}">不具合を記録</button>`:''}<button class="btn" data-action="close-dialog">盤面に戻る</button>`);
}
function exportSamples(rows){
 if(!rows.length)return toast('保存できる操作はありません');
 download('duema-reviews-'+rows[0].id+'.jsonl',rows.map(r=>JSON.stringify(r)).join('\n'));
}
function currentDiagnostic(){
 return reportDiagnostic(battle,aiPlaybackBattle===battle?aiPlayback?.snapshot():null);
}
function showBattleReport(artId){
 if(!battle)return;const s=battle.state,last=battle.recentActions?.at(-1);
 const issue=currentDiagnostic();
 showDialog('不具合報告用に保存',`${issue?`<p class="notice" role="status">${esc(diagnosticText[issue])} 記録に含めます。</p>`:''}<p class="report-summary">v${APP_VERSION} · ターン${displayTurn(s)} · ${s.actions}回目の操作<br>${esc(last?.action.label||'直前の操作はまだありません')}</p>${reportCardId?`<p class="notice mb16">対象カード：${esc(card(reportCardId)?.name||reportCardId)}</p>`:''}<label class="small">気になったこと（任意）<textarea id="battle-report-note" class="field report-note" maxlength="4000" placeholder="例：EXライフのシールドがあるのに除去された">${reportCardId?esc((card(reportCardId)?.name||reportCardId)+'：'):''}</textarea></label><p class="small mt16">再現用のファイルには、直前の操作・対戦ログ・全カードの配置を保存します。CPUの手札・山札も含みます。ファイルは端末に保存され、送信はされません。</p>${canTransferReport()?`<label class="lab-board-report"><input type="checkbox" id="lab-include-board"> 盤面の枚数をフォームに添付する<small>${esc(boardCounts(battle))}</small></label>`:''}${reportFormEntry('note',reportCardId?card(reportCardId):null,artId)}<details class="mt16"><summary>個人情報を含まない検証用の集計</summary><p class="small">直近60操作までの種類別件数・異常の種類・アプリの版だけを端末に保存します。メモ・カード名・デッキ・アカウント情報は含みません。自動送信はありません。</p><button class="btn" data-action="save-duel-summary">同意して集計だけを保存</button>${canReviewLast(battle)?'<p class="small">直前の自分の操作を照合する場合は、操作の種類・ターン・前後の各ゾーンの枚数・版・無作為な照合番号を別ファイルに保存できます。送信はしません。</p><button class="btn" data-action="save-duel-review">同意して直前の操作を保存</button>':''}${!battle.spectator&&!battle.practice?'<p class="small">直近60操作のうち、この画面で確定した自分の操作の種類・ターン・前後の枚数・版・照合番号のみ。自動送信なし。</p><button class="btn" data-action="save-duel-batch">同意して自分の操作をまとめて保存</button>':''}</details><details class="mt16"><summary>直近のログを見る</summary><div class="report-log-preview">${aiResultCues({...aiPublicSnapshot(s),logIndex:Math.max(0,s.log.length-12)},s,{spectator:!!battle.spectator}).map(cue=>esc(cue.text)).join('\n')}</div></details>`,`<button class="btn primary" data-action="save-battle-report">報告用ファイルを保存</button><button class="btn" data-action="close-dialog">対戦に戻る</button>`);
}
function saveBattleReport(){
 if(!battle)return;const report=createBattleReport(battle,{appVersion:APP_VERSION,engineVersion:ENGINE_VERSION,rules:RULE_VERSION,aiVersion:AI_VERSION,note:$('#battle-report-note')?.value||'',viewport:{width:window.innerWidth,height:window.innerHeight}});
 const issue=currentDiagnostic();if(issue)report.diagnostic=issue;
 report.context={cardId:reportCardId||null,spectator:!!battle.spectator,tournamentId:battle.tournamentId||null};download('duema-report-'+new Date().toISOString().replace(/[:.]/g,'-')+'.json',encodeBattleData(report));toast('報告用ファイルを保存しました。必要な時に添付してください');
}
function paintUpdateNotice(state){const html=updateNoticeHTML(state),host=$('#app-update');if(host&&host.innerHTML!==html)host.innerHTML=html;document.body.classList.toggle('has-app-update',!!html);}
function initAppUpdates(){
 if(appUpdates)return;appUpdates=createUpdateController({onChange:paintUpdateNotice});void appUpdates.check();
 setInterval(()=>{if(!document.hidden)void appUpdates.check();},300000);
}
async function checkAppUpdates(){
 initAppUpdates();const state=await appUpdates.check({force:true});toast(state.error?'更新を確認できませんでした。通信状態を確認してください':state.available?'新しいバージョンがあります':'現在のバージョンは最新です');
}
function applyAppUpdate(){
 const release=appUpdates?.snapshot().available;if(!release)return;
 if(running||tournamentWorker||ocrBusy||view==='editor'&&photo||view==='online'&&onlineState.room?.game){toast('画像の登録・自動対戦・オンライン対戦を終えてから更新してください');return;}
 if(battle&&!gameFinished(battle.state)&&release.engineVersion!==ENGINE_VERSION){showDialog('対戦が終わってから更新',`<p>新しい版では対戦ルールが変わるため、この対戦が終わってから更新できます。今の対戦はそのまま続けられます。</p>`,`<button class="btn" data-action="battle-report">対戦データを保存</button><button class="btn primary" data-action="close-dialog">対戦に戻る</button>`);return;}
 try{
  persist();if(!storageOK)throw Error('デッキを保存できなかったため、更新を中止しました');
  const resumeManualUI=Object.fromEntries(Object.entries(manualUI).filter(([key])=>!['nextActionPrompt','nextActionMenu','nextPromptHidden','nextPromptEnabled','centralCommentary','boardOverview'].includes(key)));
  saveUpdateResume(sessionStorage,{appVersion:APP_VERSION,engineVersion:ENGINE_VERSION,view,battle,manualUI:resumeManualUI,selectedHand,battleUndo:battleUndo.slice(-3),edit,editRole,editTab,editorReturnView,deckReturnView,deckViewId,selectedOpp,randomOpponent,mode,first,practice,challengeGroup,activeRun,replayData,replayIndex});
  aiPlayback?.suspend();const url=new URL(location.href);url.searchParams.set('app_update',release.version);location.assign(url.href);
 }catch(e){toast('更新前の内容を保存できませんでした。現在の画面を保ったままです');}
}
function restoreUpdatedSession(){
 let data;try{data=readUpdateResume(sessionStorage);if(!data)return false;validateBattleResume(data.battle,ENGINE_VERSION,getLegalActions);
  if(data.edit&&(!Array.isArray(data.edit.cards)||typeof data.edit.name!=='string'))throw Error('編集中のデッキを確認できませんでした');
  if(data.randomOpponent&&(registrationErrors(data.randomOpponent).length||validateDeck(data.randomOpponent).length))throw Error('ランダムで選んだ相手デッキを確認できませんでした');
  randomOpponent=data.randomOpponent||null;battle=data.battle||null;battleUndo=Array.isArray(data.battleUndo)?data.battleUndo:[];manualUI={...newBattleUI(),...data.manualUI};selectedHand=data.selectedHand||null;
  edit=data.edit||null;editRole=data.editRole||'mine';editTab=data.editTab||'cards';editorReturnView=data.editorReturnView||'decks';deckReturnView=data.deckReturnView||'decks';deckViewId=data.deckViewId||null;selectedOpp=data.selectedOpp||null;mode=data.mode||'manual';first=data.first||'random';practice=data.practice!==false;activeRun=data.activeRun||null;replayData=data.replayData||null;replayIndex=data.replayIndex||0;
  challengeGroup=CHARACTER_ERAS.some(e=>e.id===data.challengeGroup)?data.challengeGroup:characterEra(battle?.challengeId)?.id||'shobu';view=data.view;legendStages=!battle?.challengeId&&view!=='challenge';if(view==='manual'&&!battle||view==='editor'&&!edit)view='decks';
  const url=new URL(location.href);url.searchParams.delete('app_update');history.replaceState(history.state??null,'',url.pathname+url.search+url.hash);return true;
 }catch(e){updateResumeRecovery=String(e.message||e);return false;}
}
function showUpdateRecovery(){if(!updateResumeRecovery)return;showDialog('更新前のデータを保管しています',`<p class="small">${esc(updateResumeRecovery)}</p><p class="small mt16">デッキはこの端末に保存されています。再開できなかった対戦・編集中の内容も保管しているため、確認用に書き出せます。</p>`,`<button class="btn primary" data-action="export-update-recovery">保管データを書き出す</button><button class="btn" data-action="close-dialog">閉じる</button>`);}

function characterAvailable(d){return !d?.hero||characterUnlockState(d.hero.id,{progress:saved.heroProgress,manualResults:saved.manualResults,unlocks:saved.characterUnlocks}).unlocked;}
function syncCharacterUnlocks(){const next=recordCharacterUnlocks(saved.characterUnlocks,saved.heroProgress,saved.manualResults);if(next!==saved.characterUnlocks){saved.characterUnlocks=next;persist();}}
function renderPracticeScenarios(){shell(`${pageHead('盤面から練習','試したい操作のお題を選んでください。','','PRACTICE')}<p class="small mb16">専用の練習デッキを使います。保存したデッキは変更せず、練習結果は通常の戦績に加えません。</p><div class="environment-grid">${PRACTICE_SCENARIOS.map(x=>`<article class="panel"><div class="row gap8">${previewArt(x.cardId)}<h2>${esc(x.title)}</h2></div><p class="mt16">${esc(x.goal)}</p><button class="btn primary full mt16" data-action="practice-start" data-scenario="${x.id}">この盤面から練習する</button></article>`).join('')}</div><button class="btn mt16" data-action="nav" data-view="battle">対戦の準備に戻る</button>`);}
function renderBeginnerPractice(){shell(`${pageHead('チュートリアル','ルールとアプリの操作を、一つずつ覚えよう。','','FIRST DUEL')}${beginnerMenuHTML(beginnerProgress,previewArt)}<div class="row wrap gap8 mt16"><button class="btn" data-action="practice-scenarios">墓地・進化などの盤面練習</button><button class="btn" data-action="nav" data-view="duel">遊び方を選ぶ</button></div>`);}
function requestBeginnerStart(id,deck='fire',cpu='easy'){
 if(!isBeginnerLesson(id)||!['fire','light'].includes(deck)||!['easy','normal'].includes(cpu))return;
 if(battle&&!gameFinished(battle.state)&&!battle.practiceScenario?.beginner){showDialog('チュートリアルに切り替えますか？','<p>進行中の対戦を終了して、練習を始めます。</p>',`<button class="btn" data-action="nav" data-view="manual">元の対戦に戻る</button><button class="btn primary" data-action="beginner-confirm-start" data-lesson="${id}">練習を始める</button>`);pendingPracticeStart={id,deck,cpu,battle};return;}
 startPracticeScenario(id,deck,cpu);
}
function showPracticeGoal(){if(!battle?.practiceScenario)return;if(battle.practiceScenario.beginner){const m=beginnerModel(battle);showDialog(m.title,`<p>${esc(m.instruction)}</p>${m.free?`<p class="mt16">相手：${esc(m.cpuLabel)}</p>`:''}<p class="mt16">${esc(m.complete?m.reason:'矢印の近くにある説明に沿って操作しましょう。「ヒント」で詳しい考え方や手順も確認できます。')}</p><p class="small mt16">矢印と短い説明は最初から表示します。詳しい考え方や手順は「ヒント」で確認できます。マナ・墓地は押すとカードを確認できます。練習は通常の戦績に加えません。</p>`,`<button class="btn" data-action="practice-reset">もう一度</button><button class="btn primary" data-action="close-dialog">練習に戻る</button>`);return;}const x=battle.practiceScenario;showDialog(x.title,`<p>${esc(x.goal)}</p><p class="small mt16">ヒント・待ったが使えます。練習結果は戦績に加えません。</p>`,`<button class="btn" data-action="practice-reset">はじめからやり直す</button><button class="btn primary" data-action="close-dialog">練習に戻る</button>`);}
function startPracticeScenario(id,deck='fire',cpu='easy'){const prepared=isBeginnerLesson(id)?createBeginnerBattle(id,{deck,cpu,seed:id==='beginner-free'?randomSeed():2831}):createPracticeBattle(id);beginnerFeedback='';beginnerHint={context:null,level:0};closeDialog();beginManualBattle(...prepared.decks,{practice:true,preparedPractice:prepared,firstPlayer:prepared.state.first});showPracticeGoal();}
function beginManualBattle(d,o,{trial=false,ranked=false,endurance=null,legendExpert=false,offline=false,practice=false,challengeId=null,select=false,tournamentId=null,tournamentMatchId=null,firstPlayer=null,seed=randomSeed(),spectator=false,tournamentExhibition=false,strongestCPU=null,preparedPractice=null}={}){
 if(legendExpert&&(challengeId!==o?.hero?.id||!characterEraCleared(characterEra(challengeId),saved.heroProgress,saved.manualResults))){
  toast('この編のボスを含む全員に勝利してください');return;
 }
 if(!characterAvailable(o)){toast('このボスはまだ解放されていません。世代内の通常キャラ全員に勝利してください');return;}
 cancelTournamentAutoAdvance();
 if(!sameDeckFormat(d,o)){toast('同じフォーマットのデッキを選んでください');return;}
 d=displayDeck(d);o=displayDeck(o);
 const game=uid(),state=preparedPractice?.state||createGame([d,o],{seed,first:firstPlayer??(first==='random'?seed%2:first==='second'?1:0),...(challengeId?{challenge:challengeOptions(o)}:{})});
 if(legendExpert){
  state.legendExpert=true;arrangeStrongestCPU(state,analyzeStrongestTarget(d));
 }
 if(endurance){state.enduranceCPU=true;arrangeStrongestCPU(state,analyzeStrongestTarget(d));}
 if(strongestCPU){arrangeStrongestCPU(state,strongestCPU.expert?strongestCPU.profile:null);state.strongestCPU={key:strongestCPU.key,version:STRONGEST_BUILD_VERSION,learningRevision:strongestCPU.learningRevision||0,expert:!!strongestCPU.expert,orderAdjusted:true};}
 battle={state,decks:clone([d,o]),...(trial?{trial:true}:{}),...(ranked?{ranked:true}:{}),...(endurance?{endurance}:{}),...(offline?{offline}:{}),...(strongestCPU?{strongestCPU:clone(strongestCPU)}:{}),practice:spectator?false:practice,spectator,manualGame:game,...(preparedPractice?{practiceScenario:clone(preparedPractice.scenario)}:{}),...(tournamentId?{tournamentId,tournamentMatchId,tournamentExhibition}:{}),...(challengeId?{challengeId,challengeGame:game}:{})};
 if(select){saved.selected=d.id;persist();}
 if(!spectator&&!practice&&!preparedPractice)trackPlayableStart?.(game);
 if(!spectator&&!preparedPractice&&saved.decks.some(x=>x.id===d.id))keepCareer(rememberDeck(career,d.id));
 aiPlayback?.dispose();aiPlayback=null;aiPlaybackBattle=null;battleUndo=[];selectedHand=null;manualUI=newBattleUI();view='manual';render();window.scrollTo(0,0);scheduleAI();
}
function startBattle(){const d=matchDeck(),o=selectedOpponent();if(!o){toast('相手を選択してください');return;}const errors=[...validateDeck(d),...validateDeck(o)];if(errors.length){toast(errors[0]);return;}try{beginManualBattle(d,o,{practice:mode==='manual'&&practice,spectator:mode==='spectate'});rememberMatchSetup(d,o);}catch(e){toast(e.message);}}
function rematchManualBattle(){
 if(!battle||battle.endurance||!gameFinished(battle.state))return;
 if(battle.ranked)return rankMenu();
 if(battle.practiceScenario){startPracticeScenario(battle.practiceScenario.id,battle.practiceScenario.deck||'fire',battle.practiceScenario.cpu||'normal');return;}
 recordManualOutcome();
 const {decks,practice,challengeId,tournamentId,tournamentMatchId,spectator,tournamentExhibition,strongestCPU,state}=battle;
 beginManualBattle(...decks,{trial:!!battle.trial,offline:battle.offline,legendExpert:state.legendExpert,practice,challengeId,tournamentId,tournamentMatchId,spectator,tournamentExhibition,strongestCPU,firstPlayer:state.first});
}
function retryManualBattle(d){
 if(!battle||!gameFinished(battle.state)||!d||battle.endurance||battle.tournamentId)return;
 const o=battle.decks[1],reason=matchBlockReason(d,[o]);if(reason){toast(reason);return;}
 const options={trial:!!battle.trial,offline:battle.offline,legendExpert:battle.state.legendExpert,practice:battle.practice,spectator:!!battle.spectator,challengeId:battle.challengeId||null,select:!battle.trial,firstPlayer:battle.trial?0:null};closeDialog();beginManualBattle(d,o,options);
}
function showRetryDecks(){
 if(!battle||!gameFinished(battle.state)||battle.endurance||battle.tournamentId)return;
 const o=battle.decks[1];showDialog('デッキを変えて挑戦',`<p class="small">相手：${esc(deckTitle(o))}</p><p class="small mt8">デッキを選ぶと、同じ相手との対戦を始めます。</p><div class="mt16">${saved.decks.map(d=>{const reason=matchBlockReason(d,[o]),r=manualResultSummary(saved.manualResults,{...battle,decks:[d,o]},registry,saved.heroProgress);return `<button class="opponent full retry-deck" data-action="manual-retry-deck" data-id="${esc(d.id)}"${deckMat(d)} ${reason?'disabled':''}>${miniDeck(d)}<span class="grow"><strong>${esc(deckTitle(d))}</strong><small>${sum(d)}枚${d.id===battle.decks[0].id?' · 今回使用':''}</small><small>${reason?esc(reason):r.deckWins+'勝 '+r.deckLosses+'敗 · このデッキで挑戦'}</small></span>${icon('chevron',15)}</button>`;}).join('')||'<p class="small">マイデッキを登録すると選べます。</p>'}</div>`);
}
const evolutionLayers=c=>[...(c.under||[]),...(c.godLinks||[]),...(c.psychicLinks||[])].flatMap(x=>[x,...evolutionLayers(x)]);
async function loadChallengeDecks(){
 if(heroDecks.length&&rivalDecks.length&&characterDecks.length)return;
 const [heroes,rivals,characters]=await Promise.all(['hero-decks.json','rival-decks.json','character-decks.json'].map(async file=>{const r=await fetch(file+'?v='+APP_VERSION,{cache:'no-cache'});if(!r.ok)throw Error('チャレンジデッキを読み込めませんでした');return r.json();}));
 const nextHeroes=resolveHeroDecks(heroes,registry),nextRivals=resolveRivalDecks(rivals,registry),nextCharacters=resolveCharacterDecks(characters,registry);heroDecks=nextHeroes;rivalDecks=nextRivals;characterDecks=nextCharacters;syncCharacterUnlocks();
}
let legendStages=true;
function legendStagesHTML(opponents,ids,count,mastered){
 const byId=new Map(opponents.map(d=>[d.hero.id,d]));
 return `<section class="legend-stages" aria-label="シリーズを選ぶ">${CHARACTER_ERAS.map(era=>{
  const members=ids(era),total=members.length,won=count(era),gold=won===total&&members.every(id=>mastered?.[id]);
  const cover=characterCoverId(era,byId);
  return `<button class="legend-stage${gold?' mastered':''}" data-action="challenge-tab" data-group="${esc(era.id)}">
   <span class="stage-cover" aria-hidden="true">${cover?art(cover):''}</span>
   <span class="stage-label"><strong>${esc(era.label)}</strong>
   <small>${gold?'✦ 裏制覇':won===total?'✓ 全員撃破・裏解放':won+' / '+total+'人 撃破'}</small>
   <span class="stage-track"><i style="width:${100*won/total}%"></i></span></span>
  </button>`;
 }).join('')}</section>`;
}
// An extra encounter uses the regular battle path. Only cleared series enter the draw.
function legendRematchPool(){
 const cleared=new Set(CHARACTER_ERAS.filter(e=>characterEraCleared(e,saved.heroProgress,saved.manualResults)).flatMap(e=>e.bosses));
 return [...heroDecks,...rivalDecks,...characterDecks].filter(d=>cleared.has(d.hero?.id)&&characterAvailable(d));
}
function renderHeroChallenge(){
 const facts=honorFacts();
 syncHonors(facts);
 const cleared=id=>characterCleared(id,saved.heroProgress,saved.manualResults);
 const ids=e=>[...e.normal,...e.bosses],all=CHARACTER_ERAS.flatMap(ids);
 const count=e=>ids(e).filter(cleared).length;
 syncCharacterUnlocks();if(!CHARACTER_ERAS.some(e=>e.id===challengeGroup))challengeGroup=characterEra(battle?.challengeId)?.id||'shobu';const d=myDeck(),opponents=[...heroDecks,...rivalDecks,...characterDecks],reason=d?matchBlockReason(d,[opponents[0]]):'まずは自分のデッキを登録してください。';
 if(legendStages){
  shell(`${pageHead('レジェンドデュエル','','','LEGEND DUEL')}
   <div class="stage-score"><strong>撃破 ${all.filter(cleared).length} / ${all.length}人</strong></div>
   ${all.some(cleared)?`<p class="small">${CHARACTER_ERAS.filter(e=>count(e)===ids(e).length).length} / ${CHARACTER_ERAS.length}編クリア${all.some(id=>saved.legendMastered?.[id])?'　·　裏 '+all.filter(id=>saved.legendMastered?.[id]).length+'人撃破':''}</p>`:''}
   ${allLegendsCleared()?'<button type="button" class="btn full mt8" data-action="share-legend">全員撃破の記念画像をシェア</button>':''}
   ${legendRematchPool().length?'<button class="btn full mt8" data-action="legend-exhibition">番外戦　クリア済みの編からランダムに裏ボスと対戦</button>':''}
   ${legendStagesHTML(opponents,ids,count,saved.legendMastered)}`);
  return;
 }
 const era=CHARACTER_ERAS.find(e=>e.id===challengeGroup);
 shell(`<section class="legend-opponents">
 <div class="stage-score"><h1>${esc(era.label)}</h1><span>撃破 ${count(era)} / ${ids(era).length}人</span></div>
 <details class="simple-fold" data-fold="legend-deck"${deckMat(d)} ${reason?'open':''}><summary>使用デッキ　${esc(deckTitle(d)||'選択する')}</summary><div class="row spread wrap gap12"><div><small>挑戦するデッキ</small><h3>${esc(deckTitle(d)||'デッキ未登録')}</h3></div><button class="btn" data-action="select-my-deck">自分のデッキを選ぶ</button></div>${reason?'<p class="small mt16">'+esc(reason)+'</p>':''}<div class="setup-line"><label for="match-first">先攻・後攻</label><select class="field" id="match-first"><option value="random" ${first==='random'?'selected':''}>ランダム</option><option value="first" ${first==='first'?'selected':''}>先攻</option><option value="second" ${first==='second'?'selected':''}>後攻</option></select></div></details>
 ${characterChallengeHTML(opponents,challengeGroup,{mastered:saved.legendMastered,progress:saved.heroProgress,manualResults:saved.manualResults,unlocks:saved.characterUnlocks},{art,ready:!reason})}<p class="small challenge-theme-note">五文明編以降の対戦相手はデッキラボ独自の対戦相手です。各デッキは種族・戦法を軸にしたアプリ独自のオリジナル用40枚です。原作の完全再現ではありません。ボス配置・決戦版はアプリ独自の攻略用設定です。戦績・解放状況はこの端末に保存されます。</p><button class="btn hero-return" data-action="nav" data-view="duel">遊び方を選ぶ</button></section>`);
}
function showLegendDeck(id){
 const deck=[...heroDecks,...rivalDecks,...characterDecks].find(d=>d.id===id);
 if(!deck)return;
 const rows=deck.cards.map(({id,count})=>{
  const artId=deckCardArt(deck,id);
  return `<li class="card-guide-tile legend-deck-card">
   ${art(id,{artId})}
   <div class="legend-card-caption"><strong>${esc(card(id)?.name||id)}</strong><span>${count}枚</span></div>
   ${cardGuide(id,artId)}
  </li>`;
 });
 showDialog(deck.name,`<p class="small mb16">アプリ独自の${esc(deck.category)}テーマデッキ · ${sum(deck)}枚（${rows.length}種類）</p>
  ${deck.hero.adaptationNote?`<p class="small mb16">${esc(deck.hero.adaptationNote)}</p>`:''}
  <ul class="legend-deck-grid" aria-label="デッキの内容">${rows.join('')}</ul>`);
}
function startHeroChallenge(id,legendExpert=false){const d=myDeck(),o=[...heroDecks,...rivalDecks,...characterDecks].find(x=>x.id===id);if(!d||!o)return;if(!characterAvailable(o)){toast('このボスはまだ解放されていません');return;}const errors=[...validateDeck(d),...validateDeck(o)];if(errors.length){toast(errors[0]);return;}challengeGroup=characterEra(o.hero.id).id;beginManualBattle(d,o,{challengeId:o.hero.id,legendExpert});}
function recordManualOutcome(){
 if(!battle||!gameFinished(battle.state)||battle.practiceScenario)return;
 careerResult();
 if(battle.strongestCPU){const changed=!battle.strongestRecorded;recordStrongestOutcome();if(changed)syncHonors(honorFacts());return;}
 let changed=recordTournamentOutcome();if(battle.spectator){if(changed)persist();return;}
 battle.manualGame||=battle.challengeGame||uid();
 if(!battle.manualResultRecorded){const next=recordManualResult(saved.manualResults,battle,registry);if(next!==saved.manualResults){saved.manualResults=next;rememberOpponent(appLocalStorage(),deckSignature(battle.decks[1]));changed=true;}battle.manualResultRecorded=true;}
 if(battle.challengeId&&!battle.challengeRecorded){
  if(battle.state.legendExpert&&battle.state.winner===0){
   saved.legendMastered={...saved.legendMastered,[battle.challengeId]:true};
   battle.labResult=['裏レジェンド撃破！',battle.labResult].filter(Boolean).join(' ／ ');
  }
  saved.heroProgress=recordHeroResult(saved.heroProgress,battle.challengeId,battle.challengeGame,battle.state.winner,battle.state.outcome||{kind:gameOutcome(battle.state)});battle.challengeRecorded=true;changed=true;}
 const next=recordManualVictory(saved.defeatedDecks,battle,registry);
 if(next!==saved.defeatedDecks&&battle.state.winner===0){saved.defeatedDecks=next;changed=true;}
 const unlocked=recordCharacterUnlocks(saved.characterUnlocks,saved.heroProgress,saved.manualResults);if(unlocked!==saved.characterUnlocks){const names=Object.keys(unlocked).filter(id=>!saved.characterUnlocks?.[id]).map(id=>CHARACTER_NAMES[id]);saved.characterUnlocks=unlocked;changed=true;if(names.length)toast('ボス解放：'+names.join('、'));}
 if(changed){persist();syncHonors(honorFacts());}
}
function renderManual(){
 if(manualZoomDragging){manualZoomRenderQueued=true;return;}
 if(!battle){view='battle';render();return;}
 const previousTrackSelection=captureBattleTrackSelection(root),tabletopScroll=captureTabletopScroll(root);manualUI.tabletop=tabletopView;manualUI.guide=guideView;manualUI.guideHelp=guideHelpVisible;
 const s=battle.state,beginner=beginnerModel(battle);manualUI.beginnerPractice=beginner;beginnerHint=beginnerHintState(beginner,beginnerHint);if(beginner?.complete&&!beginnerProgress.includes(beginner.id))beginnerProgress=saveBeginnerCompletion(appLocalStorage(),beginnerProgress,beginner.id);recordManualOutcome();if(battle.strongestCPU&&s.winner===0)prepareStrongestBuild(battle.decks[0]);manualUI.strongestPreparing=!!battle.strongestCPU&&strongestPreparing(battle.decks[0]);manualUI.strongestImproved=!!battle.strongestCPU&&(strongestBuildFor(battle.decks[0])?.learningRevision||0)>(battle.strongestCPU.learningRevision||0);manualUI.strongestCPU=!!battle.strongestCPU;manualUI.strongestRecord=battle.strongestCPU?(saved.strongestCPUResults||{})[battle.strongestCPU.key]||{wins:0,losses:0}:null;checkpointEndurance();checkpointTournamentBattle();manualUI.tournament=!!battle.tournamentId;manualUI.tournamentExhibition=!!battle.tournamentExhibition;const tournamentInfo=tournamentWatchContext();manualUI.tournamentTitle=tournamentInfo?.title||'';manualUI.tournamentNextMatch=!!tournamentInfo?.nextMatchId&&!battle.tournamentExhibition;manualUI.tournamentAwaitingHuman=!!tournamentInfo?.awaitingHuman;manualUI.tournamentChampion=tournamentInfo?.championName||'';manualUI.tournamentAutoWatch=saved.tournamentAutoWatch===true;manualUI.spectator=!!battle.spectator;const playback=ensureAIPlayback(),priorCue=manualUI.aiPlayback?.cue;
 manualUI.aiPlayback=playback.snapshot();
 const watchPick=manualUI.aiPlayback.cue;
 // Follow a newly announced hand action once. Retain a manual tab switch during pause or inspection.
 const followPick=battle.spectator&&watchPick!==priorCue&&watchPick?.stage==='before'&&watchPick.handIndex>=0;
 if(followPick)manualUI.spectatorHand=watchPick.actor;
 manualUI.aiSpeed=manualUI.aiPlayback.speed;manualUI.fast=manualUI.aiSpeed==='fast';manualUI.hand=selectedHand;const wasMobile=manualUI.mobile,wasLandscape=manualUI.landscape;Object.assign(manualUI,manualLayout(window));if(tabletopView)manualUI.mobile=true;const layoutChanged=wasMobile!==undefined&&(wasMobile!==manualUI.mobile||wasLandscape!==manualUI.landscape);if(wasMobile===false&&manualUI.mobile&&selectedHand&&!s.decision)manualUI.mobilePanel='card';
 const short=(window.visualViewport?.height||window.innerHeight)<620;manualUI.handPageSize=short?4:6;manualUI.choicePageSize=short?2:4;
 battle.visual=updateBoardFeedback(battle.visual,s);manualUI.feedback=battle.visual.feedback;manualUI.feedbackAge=manualUI.feedback?Date.now()-manualUI.feedback.at:0;
 rememberPractice(battle,displayTurn(s),gameFinished(s));
 manualUI.duelReview=battle.spectator?null:localReview(battle,displayTurn(s),gameFinished(s),power,effectiveCard);
 manualUI.duelHeadline=modeHeadline(battle,{boss:!!battle.challengeId&&(!!battle.decks[1]?.hero?.boss||characterEra(battle.challengeId)?.bosses?.includes(battle.challengeId)),final:battle.tournamentId&&activeTournament()?.rounds?.at(-1)?.some(x=>x.id===battle.tournamentMatchId),finished:gameFinished(s)});
 if(battle.challengeId&&gameFinished(s)&&s.winner===0){
  const era=characterEra(battle.challengeId);
  if(era&&characterEraCleared(era,saved.heroProgress,saved.manualResults)){
   manualUI.duelHeadline=allLegendsCleared()?'全シリーズ制覇！':era.label+' 全員撃破！';
  }
 }
 manualUI.nickname=battle.spectator?'':currentNickname();
 manualUI.avatars=gameFinished(s)&&!battle.spectator?[activeProfile(),{icon:'king'}]:null;
 manualUI.shareResult=gameFinished(s)&&!battle.spectator&&!battle.practiceScenario&&([0,1].includes(s.winner)||gameOutcome(s)==='draw');
 manualUI.trial=guestTrialUI();
 manualUI.firstFinish=!!battle.firstFinish;
 manualUI.firstVictory=!!battle.firstVictory;
 manualUI.firstTips=manualUI.trial&&!career.games.length;
 manualUI.reviewAvailable=gameFinished(s)&&!battle.spectator&&!battle.practiceScenario;
 manualUI.ranked=!!battle.ranked;manualUI.labResult=battle.labResult||'';
 manualUI.resultStats=gameFinished(s)&&!battle.spectator&&!battle.strongestCPU&&!battle.practiceScenario?{...manualResultSummary(saved.manualResults,battle,registry,saved.heroProgress),review:nextPractice(s)+(battle.decks[1]?.weeklyAdvice?'　この相手への対策　'+battle.decks[1].weeklyAdvice:''),opponentName:deckTitle(battle.decks[1]),deckName:deckTitle(battle.decks[0])}:null;
 const model=manualModel(s,manualUI),changed=manualUI.context!==model.context;
 const warning=reportDiagnostic(battle,manualUI.aiPlayback,model.actions);
 if(warning&&battle.lastWarningAction!==s.actions){
  battle.lastWarningAction=s.actions;
  toast(diagnosticText[warning]+' メニューから不具合を記録できます。');
 }
 const manaScroll=$('.mana-card-track')?.scrollLeft||0;
 const shelfScroll=$('.hand-shelf-cards')?.scrollLeft||0,handScroll=$('.manual-hand-cards')?.scrollLeft||0,choiceScroll=changed?0:$('.manual-choices')?.scrollTop||0;
 const boardScroll=$('.manual-board-area')?.scrollTop||0,controlsScroll=changed?0:$('.manual-console-content')?.scrollTop||0;
 const lanes=[...document.querySelectorAll('.play-creatures,.shield-tiles,.board-mana-cards')].map(el=>({left:el.scrollLeft,top:el.scrollTop||0}));
 const previous=$('.manual-console-content')?.dataset?.selectedHand||'',handChanged=previous!==String(model.hand?.uid||'');
 const active=document.activeElement,focusKey=active?.dataset?.focusKey,wasPlaying=!!active?.closest('.manual-stage');
 const choiceContext=s.decision?`${s.decision.type}:${s.decision.task?.op||''}:${s.decision.source||''}:${s.decision.player}`:'';if(manualUI.choiceContext!==choiceContext)manualUI.choiceOrigin='all';manualUI.choiceContext=choiceContext;
 if(changed){const viewingHand=manualUI.mobilePanel==='card'&&model.hand;manualUI.filter='';manualUI.choicePage=0;manualUI.confirm=null;manualUI.attackChoice=null;manualUI.handOpen=false;if(model.human||gameFinished(s))manualUI.panelMinimized=false;manualUI.mobilePanel=(model.human&&s.decision&&!(nextPromptEnabled&&s.phase==='attack'&&soleDefensePass(model.actions)))||gameFinished(s)?'actions':viewingHand?manualUI.mobilePanel:'closed';}
 if(!previewAttackAction(s,manualUI))manualUI.attackChoice=null;
 if(manualUI.choiceReview&&!manualChoiceReviewAction(s,manualUI,model.actions))manualUI.choiceReview=null;
 manualUI.hand=model.hand?.uid||null;selectedHand=manualUI.hand;manualUI.attacker=model.attacker;manualUI.context=model.context;
 const previousPrompt=manualNextActionPrompt;
 manualNextActionPrompt=observeNextActionPrompt(previousPrompt,{owner:battle,checkpoint:manualNextCheckpoint(s),group:manualNextGroup(s),model:nextActionPromptModel({human:model.human,finished:gameFinished(s),spectator:battle.spectator,complete:beginner?.complete,tutorial:!!beginner,payment:s.decision?.type==='manaPayment',phase:s.phase,decision:!!s.decision,decisionTitle:model.title,actions:model.actions,grave:s.players[0].grave,attacks:model.actions.filter(a=>a.kind==='attack').length})});
 if(model.hand||model.attacker||model.attackChoice||manualUI.confirm!==null||manualUI.choiceReview)manualUI.nextActionMenu=false;
 manualUI.nextActionPrompt=manualNextActionPrompt;manualUI.nextPromptEnabled=nextPromptEnabled;manualUI.centralCommentary=centralCommentary;boardOverviewState=observeBoardOverview(boardOverviewState,battle);manualUI.boardOverview=boardOverviewState;
 manualUI.nextPromptHidden=!!manualUI.logOpen||!!manualUI.zoomOpen||!!model.hand||!!model.attacker||!!model.attackChoice||manualUI.confirm!==null||!!manualUI.choiceReview||manualUI.mobilePanel!=='closed'&&!manualUI.panelMinimized;

 shell(manualScreenHTML(s,manualUI,{art,icon,displayCard:card,practice:battle.practice,undoCount:battleUndo.length,actionExplanation:battle.actionExplanation,practiceScenario:battle.practiceScenario,beginnerCoach:beginnerCoachHTML(beginner,beginnerFeedback,beginnerHint.level)}));highlightBeginnerTargets(root,beginner,beginnerHint.level,{...manualPrimaryAction(s,manualUI,model),attackChoice:model.attackChoice});
 const manaTrack=$('.mana-card-track');if(manaTrack)manaTrack.scrollLeft=manaScroll;
 const shelf=$('.hand-shelf-cards');if(shelf)shelf.scrollLeft=shelfScroll;
 if(followPick)for(const pick of document.querySelectorAll('.watch-hand-pick')){
  const strip=pick.closest('.hand-shelf-cards');
  if(!strip?.clientWidth||strip.scrollWidth<=strip.clientWidth)continue;
  const bounds=strip.getBoundingClientRect(),box=pick.getBoundingClientRect();
  if(box.left<bounds.left||box.right>bounds.right)strip.scrollLeft+=(box.left+box.right-bounds.left-bounds.right)/2;
 }
 const hand=$('.manual-hand-cards');if(hand)hand.scrollLeft=handScroll;
 const board=$('.manual-board-area');if(board)board.scrollTop=boardScroll;
 const controls=$('.manual-console-content');if(controls){controls.dataset.selectedHand=manualUI.hand||'';controls.scrollTop=handChanged?0:controlsScroll;}
 const choices=$('.manual-choices');if(choices)choices.scrollTop=choiceScroll;
 applyAIHighlights(board,manualUI.aiPlayback?.cue);
 const stopFit=guideView?bindGuideScreen(root,{view:window}):tabletopView?bindTabletopScreen(root,{view:window}):bindFittedBoard(board,window),stopZoom=tabletopView?()=>{}:bindBattleZoom($('.manual-page'),manualUI,{view:window,onInteraction:(busy,cancelled=false)=>{manualZoomDragging=busy;if(cancelled){manualZoomRenderQueued=false;return;}if(!busy&&manualZoomRenderQueued){manualZoomRenderQueued=false;render();}}}),stopArrow=bindAttackArrow(board,$('.attack-overlay'),attackRoute(s,manualUI),window),stopHints=bindBeginnerArrows(root,window),stopCommentary=bindCentralCommentary(root,window),stopResults=bindResultCues(root,manualResultCues.observe(battle,resultSnapshot(s.players,s.actions)),{view:window});const currentBattle=battle,revision=s.actions;
 const stopDuel=bindDuelBoard(root,{game:s,finished:gameFinished(s)||battle.spectator,actions:model.human?model.actions:[],progress:s.decision&&model.human?selectionProgressModel(s,0,model.actions):null,lookup:card,
  inspect:c=>showCard(c.cardId,{artId:c.artId}),attack:id=>{if(!manualUI.attackChoice&&!manualUI.choiceReview&&manualUI.confirm==null)humanAction(id);},
  valid:()=>view==='manual'&&battle===currentBattle&&s===battle.state&&s.actions===revision&&!dialog.open});
 manualVisualCleanup=()=>{stopDuel();stopCommentary();stopResults();stopHints();stopZoom();stopFit();stopArrow();};
 document.querySelectorAll('.play-creatures,.shield-tiles,.board-mana-cards').forEach((el,i)=>{el.scrollLeft=lanes[i]?.left||0;el.scrollTop=lanes[i]?.top||0;});
 if(handChanged&&manualUI.mobilePanel==='card')$('.hand-inspector h3')?.focus({preventScroll:true});
 else if(focusKey&&(!changed||focusKey.startsWith('mana-')||focusKey==='battle-zoom-range'))document.querySelector(`[data-focus-key="${CSS.escape(focusKey)}"]`)?.focus({preventScroll:true});
 else if(wasPlaying&&changed){const guide=$('.manual-guide');guide?.focus({preventScroll:true});if(!manualUI.mobile&&model.human&&s.decision&&guide&&guide.getBoundingClientRect().top>window.innerHeight*.65)guide.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}
 if(layoutChanged){const selected=document.querySelector(manualUI.mobile?'.hand-shelf-card.is-selected':'.manual-hand-card.is-selected');selected?.scrollIntoView?.({block:'nearest',inline:'nearest'});const viewport=selected?.closest?.('.battle-zoom-viewport');if(viewport)manualUI.zoomScroll.hand={left:viewport.scrollLeft,top:viewport.scrollTop};}
 restoreTabletopScroll(root,tabletopScroll);battleTrackCleanup=bindBattleTracks(root,{view:window,previous:previousTrackSelection});
 syncTournamentAutoAdvance();
}
let manualNextActionPrompt=null,onlineNextActionPrompt=null,boardOverviewState=null;
const manualNextCheckpoint=s=>JSON.stringify([s.actions,s.turn,s.active,s.phase,s.decision]);
const manualNextGroup=s=>JSON.stringify([s.turn,s.active,s.phase,s.decision?.type,s.decision?.task?.op,s.decision?.source,s.decision?.player]);
const onlineNextOwner=()=>[accountState.user?.uid,onlineState.room?.code,onlineState.room?.seat].join(':');
function manualNextPromptMatches(el){return !!battle&&view==='manual'&&matchesNextActionPrompt(manualNextActionPrompt,{owner:battle,checkpoint:manualNextCheckpoint(battle.state),token:el.dataset.token});}
function onlineNextPromptMatches(el){const room=onlineState.room;return view==='online'&&!!room&&String(room.revision)===el.dataset.revision&&matchesNextActionPrompt(onlineNextActionPrompt,{owner:onlineNextOwner(),checkpoint:room.revision,token:el.dataset.token});}
let manualQrPending2713=null;
async function humanAction(i,confirmed=false,number=undefined,officialQrReading=null){
 if(!battle||battle.spectator&&!battle.state.decision?.externalFact2742)return;const s=battle.state,legal=getLegalActions(s),a=legal[Number(i)];if(!a||a.player!==0)return;const beginner=beginnerModel(battle),reason=beginnerActionReason(battle,a,beginner?.complete);if(reason){beginnerFeedback=reason;closeDialog();render();return;}beginnerFeedback='';if(number!==undefined){if(s.decision?.task?.op!=='g9Number'||!(number==='∞'||Number.isSafeInteger(number)&&number>=0))return;a.number=number;}manualUI.panelMinimized=false;manualUI.mobilePanel='actions';
 if(a.kind==='readQr2713'&&!officialQrReading){
  const pending={owner:battle,state:s,decision:s.decision,index:Number(i)};manualQrPending2713=pending;
  const current=()=>manualQrPending2713===pending&&battle===pending.owner&&battle.state===pending.state&&battle.state.decision===pending.decision;
  showDialog('公式QRの能力', '<p role="status">公式ページの能力を読み取っています…</p>');
  try{
   const response=await fetch('/api/qr-ability',{cache:'no-store',signal:AbortSignal.timeout(6500)}),body=await response.json();
   if(!response.ok||!validQrAbilityReading2713(body.reading))throw Error('公式の能力を確認できません');
   if(!current())return;manualQrPending2713=null;return humanAction(i,true,number,body.reading);
  }catch{
   if(!current())return;
   showDialog('公式QRの能力を確認',`<div class="stack"><p>公式ページを開き、表示された能力を選んでください。</p><a class="btn" href="${QR_ABILITY_SOURCE}" target="_blank" rel="noopener noreferrer">公式の能力ページを開く ↗</a>${Object.entries(QR_ABILITIES2713).map(([key,row])=>`<button class="btn" data-action="manual-qr-choose" data-qr-key="${key}">${esc(row.text)}</button>`).join('')}<p class="small">能力を確認できない場合は、読み取らずに召喚できます。</p></div>`,`<button class="btn" data-action="close-dialog">対戦に戻る</button>`);return;
  }
 }
 if(!confirmed&&a.kind==='attack'){manualUI.attackChoice=clone(a);manualUI.attackReviewToken=globalThis.crypto.randomUUID();manualUI.attacker=a.uid;manualUI.confirm=null;manualUI.mobilePanel='actions';selectedHand=null;closeDialog();render();return;}
 if(!confirmed&&manualChoiceNeedsReview(s,a,legal)){manualUI.choiceReview=prepareManualChoiceReview(s,a);closeDialog();render();return;}
 if(!confirmed&&confirmEndTurn(s,a,legal)){manualUI.confirm=a.id;manualUI.endReviewToken=globalThis.crypto.randomUUID();manualUI.mobilePanel='actions';render();return;}
 if(battle.practice&&s.decision?.type!=='manaPayment'){battleUndo.push(clone(s));battleUndo=battleUndo.slice(-20);}
 const playback=ensureAIPlayback(),before=playback.capture();playback.reset();sampleHand(battle,a);recordBattleAction(battle,a,{manualMana:true,...(officialQrReading?{officialQrReading}:{})},step);rememberManualCounts(battle);playback.recordHuman(before);selectedHand=null;manualUI={...newBattleUI(),zoom:manualUI.zoom,zoomOpen:manualUI.zoomOpen,zoomScroll:manualUI.zoomScroll,aiSpeed:manualUI.aiSpeed,fast:manualUI.fast,logOpen:manualUI.logOpen,logFilter:manualUI.logFilter,logLimit:manualUI.logLimit,choiceOrigin:manualUI.choiceOrigin,choiceContext:manualUI.choiceContext};closeDialog();render();scheduleAI();
}
function showManualShields(player,page=0){if(!battle)return;const model=manualShieldModel(battle.state,manualUI,player);if(!model)return;const pane=pageWindow(model.actions,page,8);showDialog(`${player?'相手':'自分'}のシールド · ${model.groups.length}つ`,`<p class="small mb16">緑色の番号を選べます。複数のシールドは下の操作から選びます。</p><div class="shield-picker-grid">${model.groups.map(g=>`<article><button class="shield-picker-tile ${g.action?'is-target':''}" ${g.action?`data-action="battle-step" data-index="${g.action.id}"`:'disabled'} aria-label="シールド${g.number}${g.action?'を選ぶ':''}"><strong>${g.number}</strong>${g.count>1?`<span>${g.count}枚の束</span>`:''}${g.ex?'<span>EXライフ</span>':''}</button>${g.faceUp.map(c=>`<button class="shield-picker-face" data-action="card-detail" data-id="${esc(c.id)}">${esc(c.name)}</button>`).join('')}</article>`).join('')||'<p class="small">シールドはありません。</p>'}</div>${pane.items.length?`<h3 class="mt24">選べる操作</h3><div class="shield-picker-actions mt16">${pane.items.map(a=>`<button class="btn" data-action="battle-step" data-index="${a.id}">${esc(a.label)}</button>`).join('')}</div>`:''}`,`${pane.pages>1?`<button class="btn" data-action="manual-shields" data-player="${player}" data-page="${pane.index-1}" ${pane.index===0?'disabled':''}>前へ</button><span>${pane.index+1} / ${pane.pages}</span><button class="btn" data-action="manual-shields" data-player="${player}" data-page="${pane.index+1}" ${pane.index+1>=pane.pages?'disabled':''}>次へ</button>`:''}<button class="btn primary" data-action="close-dialog">盤面に戻る</button>`);}
function showManualField(player,page=0){if(!battle||![0,1].includes(player))return;const s=battle.state,m=manualModel(s,manualUI),pane=pageWindow(s.players[player].battle,page,manualUI.choicePageSize||4);showDialog(`${player?'相手':'自分'}の場 · ${s.players[player].battle.length}体`,`<div class="manual-field-list">${pane.items.map(x=>{const c=card(x),selectable=boardChoice(s,manualUI,player,'battle',x.uid)||(m.human&&!player&&m.actions.some(a=>a.kind==='attack'&&a.uid===x.uid));return `<article>${art(c.id)}<div class="grow"><strong>${esc(c.name)}</strong><small>${x.g2694NameIgnored?'名前指定で無視中':x.sealed?'封印 '+(s.players[player].seals||[]).filter(y=>y.sealOf===x.uid).length+'枚':c.type==='gear'?'クロスギア · '+(x.crossedTo?'装備：'+esc(card(s.players[player].battle.find(y=>y.uid===x.crossedTo.uid))?.name||''):'未クロス'):c.type==='seed'?'タマシード':c.type==='artifact'?'アーティファクト':c.type==='field'?'フィールド':'パワー '+esc(power(x,false,s))} · ${x.tapped?'タップ中':'アンタップ'}${attackLocked(s,player,x)?' · 攻撃不可':''}</small></div><button class="btn sm" data-action="${selectable?'manual-creature':'manual-status'}" data-player="${player}" data-uid="${esc(x.uid)}">${selectable?'選ぶ':'状態'}</button>${selectable?`<button class="btn sm" data-action="manual-status" data-player="${player}" data-uid="${esc(x.uid)}">状態</button>`:''}<button class="btn sm" data-action="card-detail" data-id="${esc(c.id)}">能力</button>${x.under?.length?`<button class="btn sm" data-action="evolution-stack" data-player="${player}" data-uid="${esc(x.uid)}">${sourceCardLabel(x,isEvolution(x))}</button>`:''}</article>`;}).join('')||'<p class="small">クリーチャーはいません。</p>'}</div>`,`<button class="btn" data-action="manual-field" data-player="${player}" data-page="${pane.index-1}" ${pane.index===0?'disabled':''}>前へ</button><span>${pane.index+1} / ${pane.pages}</span><button class="btn" data-action="manual-field" data-player="${player}" data-page="${pane.index+1}" ${pane.index+1>=pane.pages?'disabled':''}>次へ</button><button class="btn primary" data-action="close-dialog">盤面に戻る</button>`);}
function showManualMethods(kind,page=0){if(!battle)return;const m=manualModel(battle.state,manualUI),actions=m.actions.filter(a=>a.player===0&&(kind==='attack'?a.kind==='attack'&&a.uid===m.attacker:kind==='hyper'?a.kind==='hyper':(a.kind==='play'&&['mana','grave','deck','extra','battle'].includes(a.origin))||(a.kind==='mugenStart'&&a.uid!==manualUI.hand)||a.kind==='pandora'&&a.origin!=='hand'||a.kind==='hyper'||a.kind==='crossGear'||a.g2721StayBurst)),pane=pageWindow(actions,page,manualUI.choicePageSize||4),action=kind==='attack'?'manual-target-list':kind==='hyper'?'manual-hyper-methods':'manual-extra-methods';showDialog(kind==='attack'?'攻撃先を選ぶ':kind==='hyper'?'ハイパー化するクリーチャーを選ぶ':'場・山札・マナ・墓地などから使う',`<div class="stack">${pane.items.map(a=>`<button class="btn" data-action="battle-step" data-index="${a.id}">${esc(a.label)}</button>`).join('')||'<p class="small">選べる行動はありません。</p>'}</div>`,`<button class="btn" data-action="${action}" data-page="${pane.index-1}" ${pane.index===0?'disabled':''}>前へ</button><span>${pane.index+1} / ${pane.pages}</span><button class="btn" data-action="${action}" data-page="${pane.index+1}" ${pane.index+1>=pane.pages?'disabled':''}>次へ</button><button class="btn primary" data-action="close-dialog">盤面に戻る</button>`);}
function showManualTop(){const x=battle&&peekDeckTop(battle.state,0);if(x)showCard(x.cardId);}
function battleGuideMenuHTML(){return duelSettings(appLocalStorage(),view==='manual'?battle:null)+(view==='manual'?practicePicker(battle):'')+battleGuideSettingsHTML({information:centralCommentary,operation:nextPromptEnabled,operationAvailable:!(view==='manual'&&battle?.spectator)});}
function showManualOptions(){if(!battle)return;const conditions=externalConditionStatus2750(battle.state,0).length&&!gameFinished(battle.state)?'<button class="btn full mt16" data-action="manual-conditions">場外の状況を更新</button>':'';if(battle.spectator){const playback=ensureAIPlayback().snapshot();showDialog('観戦メニュー',`${conditions}<button class="btn full mt16" data-action="battle-layout-picker">対戦画面のレイアウト</button>${battleGuideMenuHTML()}${manaOrientationSettingsHTML(manaOrientation)}<button class="btn full mt16" data-action="display-settings">表示設定</button><button class="btn full mt16" data-action="battle-report">不具合報告用に保存</button><p class="small">CPU 1：${esc(deckTitle(battle.decks[0]))}<br>CPU 2：${esc(deckTitle(battle.decks[1]))}</p><div class="ai-speed-options mt16 watch-speeds">${Object.entries(AI_SPEEDS).map(([key,v])=>`<button class="btn" data-action="manual-ai-speed" data-speed="${key}" aria-pressed="${manualUI.aiSpeed===key}">${v.label}</button>`).join('')}</div><button class="btn full mt16" data-action="manual-ai-pause">${ensureAIPlayback().snapshot().paused?'観戦を再開':'観戦を一時停止'}</button><button class="btn full mt16" data-action="manual-ai-next" ${playback.hasNext&&!playback.thinking?'':'disabled'}>${playback.position<playback.total?'次の処理へ':'次の行動へ'}</button>${playback.cue?'<button class="btn full mt16" data-action="manual-ai-detail">行動の解説・処理順</button>':''}<button class="btn full mt16" data-action="manual-log">対戦ログ</button>${battle.tournamentId?'<button class="btn full mt16" data-action="tournament-auto-watch" aria-pressed="'+(saved.tournamentAutoWatch===true)+'">連続観戦 '+(saved.tournamentAutoWatch===true?'ON':'OFF')+'</button><button class="btn full mt16" data-action="tournament-return">途中経過を保存してトーナメント表へ</button>':''}`,`<button class="btn" data-action="close-dialog">観戦に戻る</button><button class="btn primary" data-action="leave-battle">観戦を終了</button>`);return;}const m=manualModel(battle.state,manualUI);showDialog('対戦メニュー',`<div class="stack">${battle.endurance?`<p>連勝チャレンジ　${battle.endurance.wins}連勝<br>相手　${esc(battle.decks[1].name)}</p>`:''}${battle.practiceScenario?'<button class="btn" data-action="practice-goal">練習のお題・やり直す</button>':''}${conditions}<button class="btn" data-action="battle-layout-picker">対戦画面のレイアウト</button>${battleGuideMenuHTML()}${manaOrientationSettingsHTML(manaOrientation)}<button class="btn" data-action="display-settings">表示設定</button>${peekDeckTop(battle.state,0)?'<button class="btn" data-action="manual-peek-top">山札の上を見る</button>':''}<button class="btn" data-action="manual-help">${icon('help',17)}今の操作を確認</button><button class="btn" data-action="manual-speed">${icon('bolt',17)}AIの速さ：${aiSpeedLabel(manualUI.aiSpeed)}</button><div class="ai-speed-options" aria-label="AIの速さ">${Object.entries(AI_SPEEDS).map(([key,value])=>`<button class="btn" data-action="manual-ai-speed" data-speed="${key}" aria-pressed="${manualUI.aiSpeed===key}">${value.label}</button>`).join('')}</div><div class="row"><button class="btn" data-action="manual-ai-pause">${ensureAIPlayback().snapshot().paused?'AIを再開':'AIを一時停止'}</button><button class="btn" data-action="manual-ai-next" ${ensureAIPlayback().snapshot().hasNext?'':'disabled'}>次へ</button></div>${m.human&&!battle.state.decision&&battle.state.phase==='main'?'<button class="btn" data-action="manual-extra-methods">場・山札・マナ・墓地などから使う</button>':''}${battle.practice&&battle.state.winner===null?`<button class="btn" data-action="battle-hint" ${m.human?'':'disabled'}>${icon('spark',17)}次の一手のヒント</button><button class="btn" data-action="undo-battle" ${battleUndo.length?'':'disabled'}>${icon('history',17)}待った（1つ戻す）</button>`:''}<button class="btn" data-action="manual-field" data-player="0">自分の場を拡大</button><button class="btn" data-action="manual-field" data-player="1">相手の場を拡大</button><button class="btn" data-action="battle-report">${icon('download',17)}不具合報告用に保存</button><button class="btn" data-action="check-update">更新を確認</button><button class="btn" data-action="manual-log">${icon('history',17)}対戦ログを見る</button></div>`,`<button class="btn" data-action="close-dialog">対戦に戻る</button><button class="btn primary" data-action="${battle.endurance&&gameFinished(battle.state)?'end-battle':'leave-battle'}">${battle.endurance?(gameFinished(battle.state)?'チャレンジに戻る':'チャレンジを中断'):'対戦を終了'}</button>`);}
function ensureAIPlayback(){
 if(!battle)return null;
 if(aiPlayback&&aiPlaybackBattle===battle)return aiPlayback;
 aiPlayback?.dispose();const owner=battle;aiPlaybackBattle=owner;
 aiPlayback=createAIPlayback({...beginnerCPUOptions(owner),thinkSpeed:()=>duelPrefs(appLocalStorage()).think,spectator:!!owner.spectator,cards:battleCards,getState:()=>owner.state,execute:(s,a)=>recordBattleAction(owner,a,{manualMana:false},step),isActive:()=>battle===owner&&view==='manual'&&!document.hidden,isBlocked:()=>!!dialog.open||!!(owner.practiceScenario?.beginner&&!owner.practiceScenario.free&&beginnerModel(owner)?.complete),timer:(fn,delay)=>setTimeout(fn,delay),cancelTimer:id=>clearTimeout(id),speed:AI_SPEEDS[saved.playbackSpeed]?saved.playbackSpeed:manualUI.aiSpeed||'normal',onChange:()=>{if(battle===owner&&view==='manual')render();}});
 return aiPlayback;
}
function scheduleAI(){clearTimeout(battleTimer);ensureAIPlayback()?.start();}

function openReplay(run,result,sample){if(run.version!==ENGINE_VERSION){showDialog('旧バージョンの対戦記録',`<p class="small">この結果はAI v${esc(run.version||'旧版')}の記録です。現在のエンジンでは同じ行動の再現を保証できないため、リプレイは開けません。保存済みの勝率・結果はそのまま確認できます。現在のエンジンで再度対戦してください。</p>`);return;}const s=runGame([run.deck,result.opponent].map(displayDeck),{seed:sample.seed,first:sample.first});replayData={state:s,title:`${deckTitle(run.deck)} vs ${deckTitle(result.opponent)}`,fromRun:run.id};replayIndex=0;view='replay';render();}
function replayParent(){
 return replayData&&!replayData.fromRun&&battle&&gameFinished(battle.state)?'manual':'analysis';
}
function renderReplay(){
 if(!ensureDetailsForView())return;
 if(!replayData){view='analysis';render();return;}
 const {state:s,spectator,title}=replayData;
 const actor=player=>player!==0&&player!==1?'対戦':spectator?'CPU '+(player+1):player===0?'自分':'相手';
 const events=spectator?aiResultCues({...aiPublicSnapshot(s),logIndex:0},s,{spectator:true}).map((c,i)=>({...s.log[i],text:c.text,cardId:c.cardId})):s.log;
 const parent=replayParent();
 const back=`<button class="btn" data-action="nav" data-view="${parent}">${icon('back',14)}${parent==='manual'?'対戦結果に戻る':'分析へ'}</button>`;
 if(!events.length){shell('<p>再生できる記録がありません。</p>'+back);return;}
 const winner=[0,1].includes(s.winner)?(spectator?s.players[s.winner].name:actor(s.winner))+'の勝利':outcomeLabel(s)||'未決着';
 const badges={break:'ブレイク',trigger:'S・トリガー',finish:'決着'};
 shell(`${pageHead('対戦リプレイ',esc(title),back,'MATCH RECORD')}
 <div class="panel" id="replay-controls">
  <div class="row spread mb16"><span class="badge green">${esc(winner)}</span><small>${events.length}件の行動・処理</small></div>
  ${replayReview(events,spectator?null:0,displayTurn)}
  <div class="row gap8 wrap mb16">
   <button class="btn sm" data-action="replay-jump" data-turn="-1">前のターン</button>
   <button class="btn sm" data-action="replay-jump" data-turn="1">次のターン</button>
   <button class="btn sm" data-action="replay-highlight">次のブレイク・決着</button>
  </div>
  <div class="replay-steps">
   <button class="btn sm" data-action="replay-step" data-delta="-1" aria-label="前の行動">${icon('back',14)}</button>
   <button class="btn sm" data-action="replay-play" aria-label="再生">${icon('play',14)}</button>
   <input type="range" id="replay-range" min="0" max="${events.length-1}" aria-label="対戦記録の位置">
   <button class="btn sm" data-action="replay-step" data-delta="1" aria-label="次の行動">${icon('chevron',14)}</button>
  </div>
  <div class="notice" id="replay-focus"><span class="badge"></span><div><strong></strong><div class="small"></div></div></div>
  <div class="replay-list mt16" id="replay-list">${events.map((event,i)=>`<div class="replay-event" data-action="replay-jump" data-index="${i}" role="button" tabindex="0"><span class="event-turn">T${displayTurn(event)} · ${actor(event.player)}</span><span>${esc(event.text)}</span>${Object.hasOwn(badges,event.type)?'<span class="badge green">'+badges[event.type]+'</span>':''}</div>`).join('')}</div>
 </div>
 <div class="mt16">${notice('カードの使用、ブロック、除去、シールドの変化を実際の処理順に表示しています。')}</div>`);
 const controls=$('#replay-controls'),list=$('#replay-list'),range=$('#replay-range'),focus=$('#replay-focus');
 const play=controls.querySelector('[data-action="replay-play"]'),highlight=controls.querySelector('[data-action="replay-highlight"]');
 const last=events.length-1;
 let current;
 function pause(){
  clearInterval(replayTimer);replayTimer=null;
  play.setAttribute('aria-label','再生');
  play.innerHTML=icon('play',14);
 }
 // Preserve the slider's pointer capture, keyboard focus and the page's scroll position.
 function seek(index){
  replayIndex=Number.isInteger(index)?Math.min(last,Math.max(0,index)):0;
  if(replayIndex===last&&replayTimer)pause();
  const event=events[replayIndex],turn='T'+displayTurn(event),position=(replayIndex+1)+' / '+events.length;
  range.value=String(replayIndex);
  range.setAttribute('aria-valuetext',turn+'　'+position);
  focus.querySelector('.badge').textContent=turn;
  focus.querySelector('strong').textContent=actor(event.player)+'：'+event.text;
  focus.querySelector('.small').textContent=position;
  for(const b of controls.querySelectorAll('[data-turn]')){
   const target=replayTarget(events,replayIndex,Number(b.dataset.turn),displayTurn);
   b.dataset.index=String(target);
   b.disabled=target===replayIndex;
  }
  const next=events.findIndex((e,i)=>i>replayIndex&&['break','finish'].includes(e.type));
  highlight.disabled=next<0;
  highlight.dataset.index=String(next);
  controls.querySelector('[data-delta="-1"]').disabled=replayIndex===0;
  controls.querySelector('[data-delta="1"]').disabled=replayIndex===last;
  current?.classList.remove('highlight');
  current?.removeAttribute('aria-current');
  current=list.children[replayIndex];
  current.classList.add('highlight');
  current.setAttribute('aria-current','step');
  const box=list.getBoundingClientRect(),row=current.getBoundingClientRect();
  if(row.top<box.top||row.bottom>box.bottom)list.scrollTop+=row.top-box.top-Math.max(0,(box.height-row.height)/2);
 }
 play.disabled=last===0;
 range.addEventListener('pointerdown',pause);
 range.addEventListener('input',()=>{pause();seek(range.valueAsNumber)});
 controls.addEventListener('click',event=>{
  const button=event.target.closest('[data-action]');
  if(!button||button.disabled)return;
  event.stopPropagation();
  const playing=!!replayTimer;
  pause();
  if(button===play){
   if(playing)return;
   if(replayIndex===last)seek(0);
   play.setAttribute('aria-label','一時停止');
   play.innerHTML=icon('pause',14);
   replayTimer=setInterval(()=>{
    if(view!=='replay'||!controls.isConnected){pause();return}
    seek(replayIndex+1);
   },700);
  }else seek(button.dataset.delta?replayIndex+Number(button.dataset.delta):Number(button.dataset.index));
 });
 pause();
 seek(replayIndex);
}
function render(){if(!['manual','online'].includes(view))boardOverviewState=observeBoardOverview(boardOverviewState,null);if(edit&&view!=='editor')flushEditorDraft();if(view==='home')renderHome();else if(view==='duel')renderDuelHub();else if(view==='endurance')renderEndurance();else if(view==='offline')renderOffline();else if(view==='records')renderRecords();else if(view==='tournament')renderLocalTournament();else if(view==='deck')renderSavedDeck();else if(view==='account')renderAccount();else if(view==='online')renderOnline();else if(view==='editor')renderEditor();else if(view==='challenge')renderHeroChallenge();else if(view==='strongest')renderStrongestCPU();else if(view==='beginner')renderBeginnerPractice();else if(view==='practice')renderPracticeScenarios();else if(view==='battle')renderMatch();else if(view==='analysis')renderAnalysis();else if(view==='history')renderHistory();else if(view==='manual')renderManual();else if(view==='replay')renderReplay();else renderDecks();applyTextSize(root,displayPreferences.textSize);if(view!=='online')nextActionDrag.sync(view==='manual'?manualNextActionPrompt?.owner:null);}
function norm(s){return String(s).normalize('NFKC').toLowerCase().replace(/[\s・･「」『』《》ー\-―_!！?？。、,:：/\\()（）]/g,'');}
function showOCRPicker(index){showDialog('カード名を修正',`<input id="ocr-card-search" class="field" placeholder="カード名を検索" data-index="${index}" aria-label="修正するカード名を検索"><div id="ocr-search-results" class="mt16">カード名の一部を入力してください。</div>`);$('#ocr-card-search').focus();}
function parseOCR(text){return parseCandidates(text,cards.filter(c=>!c.deckSelectionError));}
async function processPhoto(file){if(editTab==='support')return processSupportPhoto(file);if(!file)return;if(ocrBusy){toast('読み取りが終わるまでお待ちください');return;}if(!/^image\//.test(file.type)){toast('画像ファイルを選択してください');return;}if(file.size>15*1024*1024){toast('15MB以下の画像を選択してください');return;}if(photo?.url)URL.revokeObjectURL(photo.url);photo={url:URL.createObjectURL(file),file,source:photo?.source||'photo',rows:[],text:''};render();await readPhoto();}
async function readPhoto(){if(ocrBusy||!photo?.file)return;const current=photo;ocrBusy=true;current.error=null;render();
 try{
  await ensureOCRWorker();await ocrWorker.setParameters({tessedit_pageseg_mode:'3'});
  const result=await ocrWorker.recognize(current.file);if(photo!==current)return;current.text=result.data.text||'';current.rows=parseOCR(current.text);if(!current.rows.length)current.error='対応カードの名前を見つけられませんでした。名前が大きく写った画像で再度試すか、読み取った文字を修正してください。';
 }catch{if(photo===current)current.error='読み取りを開始できませんでした。ブラウザを更新して再度お試しください。カード一覧からも登録できます。';ocrPromise=null;ocrWorker=null;}
 finally{ocrBusy=false;if(view==='editor'&&editTab==='photo')render();}
}
async function ensureOCRWorker(){
  if(!globalThis.Tesseract){await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='vendor/tesseract.min.js';script.onload=resolve;script.onerror=reject;document.head.append(script);});}
  if(!ocrWorker){ocrPromise||=globalThis.Tesseract.createWorker('jpn',1,{workerPath:new URL('vendor/worker.min.js',location.href).href,corePath:new URL('vendor/',location.href).href,langPath:new URL('vendor/',location.href).href,logger:m=>{const el=$('#ocr-percent'),bar=$('#ocr-bar');if(el)el.textContent=m.status==='recognizing text'?Math.round(m.progress*100)+'%':'準備中';if(bar)bar.style.width=(m.progress||.05)*100+'%';}});ocrWorker=await ocrPromise;}
return ocrWorker;
}
async function processSupportPhoto(file){
 if(!file)return;if(ocrBusy||photo?.preparing){toast('読み取りが終わるまでお待ちください');return;}
 if(!/^image\//.test(file.type)){toast('画像ファイルを選択してください');return;}if(file.size>15*1024*1024){toast('15MB以下の画像を選択してください');return;}
 clearPhoto();const current=photo={source:'support',file,url:URL.createObjectURL(file),rows:[],text:'',progress:0,preparing:true};render();
 try{const prepared=await prepareSupportScreenshot(file,current.url);if(photo!==current)return;current.prepared=prepared;current.preparing=false;render();if(prepared.grid.detected)await readSupportPhoto();}
 catch(e){if(photo===current){current.error=e.message||'画像を読み込めませんでした';current.preparing=false;render();}}
}
let imageMatcherPromise=null;
async function loadImageMatcher(){
 imageMatcherPromise??=fetch('image-index.json?v='+APP_VERSION,{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('画像照合データを取得できません');return r.json();}).then(index=>createImageMatcher(index,cards)).catch(e=>{imageMatcherPromise=null;throw e;});return imageMatcherPromise;
}
async function readSupportPhoto(){
 if(ocrBusy||photo?.source!=='support'||!photo.prepared)return;const current=photo;ocrBusy=true;current.error=null;current.progress=0;current.rows=[];render();
 try{let matchImage;current.imageWarning='';try{matchImage=await loadImageMatcher();}catch{current.imageWarning='画像照合データを取得できなかったため、文字認識で読み取っています。通信環境を確認して読み直すと画像照合も使えます。';}if(photo!==current)return;let psm=null;const result=await readSupportScreenshot(current.prepared,{cards,matchImage,cancelled:()=>photo!==current,recognize:async(image,mode)=>{await ensureOCRWorker();if(mode!==psm){await ocrWorker.setParameters({tessedit_pageseg_mode:String(mode),preserve_interword_spaces:'1',user_defined_dpi:'300'});psm=mode;}const r=await ocrWorker.recognize(image);return r.data;},onProgress:(done,total)=>{if(photo!==current)return;current.progress=done;const text=$('#support-progress'),bar=$('#support-progress-bar');if(text)text.textContent=done+' / '+total+'枚';if(bar)bar.style.width=done/total*100+'%';}});
  if(photo!==current||!result)return;Object.assign(current,result);if(current.rows.every(r=>!r.id))current.error='カード名を確定できませんでした。元の画像と候補を確認し、名前を検索して修正できます。';
 }catch(e){if(photo===current)current.error='読み取りを完了できませんでした。再度読み取るか、画像の配置を調整してください。';ocrPromise=null;ocrWorker?.terminate?.();ocrWorker=null;}
 finally{ocrBusy=false;if(view==='editor'&&editTab==='support')render();}
}
function registerSupportDeck(confirmed=false){
 if(!edit||photo?.source!=='support'||ocrBusy)return;const result=screenshotReview(photo.rows,registry);if(!result.ready){toast(result.errors[0]);return;}
 if(edit.cards.length&&!confirmed){showDialog('この40枚で登録しますか？','<p class="small">編集中のカード構成を、画像から確認した40枚に置き換えて保存します。デッキ名はそのまま使います。</p>', '<button class="btn" data-action="close-dialog">編集を続ける</button><button class="btn primary" data-action="support-register-confirm">40枚に置き換えて保存</button>');return;}
 edit.cards=result.cards;closeDialog();if(requiredMainDeckSize(edit,card)>40){clearPhoto();editTab='deck';refreshEditor();toast(`40枚を読み込みました。残り${requiredMainDeckSize(edit,card)-40}枚を追加して保存してください`);return;}saveDeck();if(!edit)clearPhoto();
}
function guideCandidate(c,print){
 if(!c||c.deckSelectionError||extraDeckZone(c)||c.ritual){toast('メインデッキには追加できません');return}
 const art=cardPrinting(c.id,print);
 const printNote=art?'<p class="small">追加する絵柄　'+esc(art.label)+'</p>':
  print&&print!==c.id?'<p class="small">この絵柄は未対応のため、標準の絵柄で追加します。</p>':'';
 if(!edit){
  const draft=readEditorDraft(appLocalStorage(),registry);
  if(!draft){
   showDialog('追加先を選択',`<h3>${esc(c.name)}</h3><div class="stack">${saved.decks.map(d=>`<button class="btn" data-action="lab-target" data-id="${esc(c.id)}" data-print="${esc(print||c.id)}" data-deck="${esc(d.id)}"${deckMat(d)}>${esc(d.name)} · ${sum(d)}枚</button>`).join('')}<button class="btn primary" data-action="lab-target" data-id="${esc(c.id)}" data-print="${esc(print||c.id)}">新しいデッキ</button></div>`);
   return;
  }
  resumeEditorDraft();
 }
 if(!edit)return;
 const {mana,swaps,allies}=fit(edit,c,card),full=sum(edit)>=requiredMainDeckSize(edit,card);
 const limit=(edit.cards.find(x=>x.id===c.id)?.count||0)>=maxCopies(c);
 showDialog('デッキとの相性',`<h2>${esc(c.name)}</h2>${printNote}<p>${esc(edit.name)} · ${sum(edit)}枚</p>
 ${mana.length?`<p>同じ文明のカード　${mana.map(([color,n])=>color+' '+n+'枚').join(' / ')}</p>`:''}
 ${allies.length?'<p>種族が共通　'+allies.slice(0,3).map(x=>esc(x.c.name)).join('、')+'</p>':''}
 ${!c.supported?'<p>登録はできますが対戦効果には未対応です。</p>':''}
 ${limit?'<p>このデッキでの採用上限に達しています。</p>':full?`<label>抜くカード（共通点の多い順）<select class="field" id="lab-out"><option value="">1枚選んでください</option>${swaps.map(x=>`<option value="${esc(x.id)}">${esc(x.c.name)} ×${x.count}　${esc(x.reason)}</option>`).join('')}</select></label>`:''}
 <p class="small">編集画面で元に戻せます。保存するまで元のデッキは変わりません。</p>`,limit?'':`<button class="btn primary" data-action="lab-apply" data-id="${esc(c.id)}" data-print="${esc(art?.id||c.id)}">${full?'1枚入れ替える':'1枚追加する'}</button>`);
}
async function compareMeta(target,prior){
 const valid=d=>d&&deckFormat(d)===ORIGINAL&&!validateDeck(d).length;
 if(!valid(target)){toast('対戦できるオリジナルのデッキで試してください');return}
 const decks=valid(prior)?[prior,target]:[target];
 showDialog('環境別CPUテスト','<p>先攻と後攻を半分ずつ、変更前後で同じ乱数を使います。引き分け・未決着を除いた参考勝率です。</p><div id="lab-result" role="status">準備中…</div>');
 const result=$('#lab-result'),controller=new AbortController();
 const stop=()=>controller.abort();
 dialog.addEventListener('close',stop);
 try{
  const {period,opponents}=await import('./weekly-practice.js?v=0.722.104');
  const choices=opponents.filter(valid);
  if(!choices.length)throw Error('対戦できる相手がいません');
  if(controller.signal.aborted||!result.isConnected)return;
  result.innerHTML=`<p>環境集計　${esc(period)}</p>
   <label>対戦相手<select id="lab-opp">${choices.map((x,i)=>`<option value="${i}">${esc(x.name)}</option>`).join('')}<option value="all">全${choices.length}デッキ</option></select></label>
   <label>各構成・相手ごとの試合数<select id="lab-count"><option value="2">2戦（お試し）</option><option selected value="10">10戦</option><option value="20">20戦</option></select></label>
   <p>${decks.length===2?'変更前と変更後を比較します。':'現在の構成だけで試します。'}閉じると中止します。</p>
   <button type="button" class="primary" id="lab-go">テスト開始</button>`;
  const select=$('#lab-opp'),amount=$('#lab-count'),go=$('#lab-go');
  const update=()=>{go.textContent='合計'+(select.value==='all'?choices.length:1)*decks.length*Number(amount.value)+'戦を開始'};
  select.onchange=amount.onchange=update;
  update();
  await new Promise(resolve=>{
   go.onclick=resolve;
   controller.signal.addEventListener('abort',resolve,{once:true});
  });
  if(controller.signal.aborted||!result.isConnected)return;
  const opponentsReady=select.value==='all'?choices:[choices[Number(select.value)]];
  const count=Number(amount.value);
  result.textContent='対戦中…';
  const runs=await pairedRuns({decks,opponents:opponentsReady,count,cards:battleCards,seed:Date.now()>>>0,signal:controller.signal,
   progress:(done,total,name)=>{if(!result.isConnected||!dialog.open)stop();else result.textContent=done+' / '+total+' 戦　'+name}});
  result.innerHTML=`<h3>${esc(target.name)}</h3><p>環境集計　${esc(period)}<br>${runs.length===2?(target===edit?'保存時 → 編集中':'前回保存 → 現在'):'比較可能な旧構成がないため、現在の結果のみ表示します。'}</p>`+opponentsReady.map((opp,i)=>`<p class="mt16"><strong>${esc(opp.name)}</strong><br>${runs.map(r=>describeStats(r[i])).join(' → ')}</p>`).join('');
 }catch(e){if(!controller.signal.aborted)result.textContent='テストを完了できませんでした。'+e.message}
 finally{dialog.removeEventListener('close',stop)}
}
function updateQuantity(id,delta){if(!edit||!Number.isInteger(delta)||![-1,1].includes(delta))return;const c=card(id);if(!c||extraDeckZone(c))return;if(delta>0&&c.deckSelectionError){toast(c.deckSelectionError);return;}const row=edit.cards.find(r=>r.id===id);if(delta<0&&!row)return;if(delta>0&&((row?.count||0)>=maxCopies(c)||sum(edit)>=requiredMainDeckSize(edit,card))){toast('上限に達しています');return;}rememberEdit();if(row)row.count=Math.max(0,row.count+delta);else edit.cards.push({id,count:1});edit.cards=edit.cards.filter(r=>r.count>0);if(delta>0)finderStorageOK=cardFinder.remember(c.id);refreshEditor();}
function opponentChoice(d,action,label){const errors=registrationErrors(d),unsupported=coverage(d).unsupported;return `<button class="opponent-choice" data-action="${action}" data-id="${esc(d.id)}"${deckMat(d)} ${errors.length?'disabled':''}>${miniDeck(d)}<span class="grow"><strong>${esc(deckTitle(d))}</strong>${tournamentByline(d)}${opponentMark(d)}<small>${esc(label)} · ${sum(d)}枚</small><small>${errors.length?`編集中：${requiredMainDeckSize(d,card)}枚の構成を確認してください`:unsupported?`効果未対応 ${unsupported}枚 · 対戦は準備中`:'対戦可能'}</small></span>${icon('chevron',14)}</button>`;}
function opponentSourceButton(title,note,action,extra=''){return `<button class="source-choice" data-action="${action}" ${extra}><span><strong>${title}</strong><small>${note}</small></span>${icon('chevron',15)}</button>`;}
function showOpponentPicker(){
 if(view==='battle'&&matchFormat()===ADVANCE){showSavedOpponentPicker();return;}
 showDialog('相手の選び方',libraryButton('opponent')+`<div class="opponent-picker-sources">${opponentSourceButton('ランダムで選ぶ','対戦できる全構成から · マットもランダム','random-opponent','aria-label="相手デッキをランダムで選ぶ"')}${opponentSourceButton('保存したデッキ','相手一覧・マイデッキ','opponent-saved')}</div><details class="mt16"><summary>大会・商品別に保存する</summary><div class="opponent-picker-sources">${opponentSourceButton('環境デッキ','年代別の大会構成から','choose-environment','data-role="opponent" aria-label="相手の環境デッキを選ぶ"')}${opponentSourceButton('歴代の優勝デッキ','公式大会の構成から','choose-champions','data-role="opponent"')}${opponentSourceButton('25の王道デッキ','公式25種類から','choose-starter25','data-role="opponent"')}</div></details><button class="details-link mt16" data-action="new-opponent">相手デッキを新しく作る・登録する ${icon('plus',13)}</button>`);}
function savedOpponentListHTML(){const matches=d=>matchesFormat(d)&&norm(deckSearchText(d)).includes(norm(opponentQuery)),friends=opponentDecks().filter(matches),mine=saved.decks.filter(matches);return `<h3 class="mt16 mb16">登録した相手</h3>${friends.map(d=>`<div class="saved-opponent-row">${opponentChoice(d,'pick-opponent','相手デッキ')}<button class="details-link" data-action="edit-opponent" data-id="${esc(d.id)}">編集する</button></div>`).join('')||'<p class="small">一致する相手がありません。</p>'}<h3 class="mt24 mb16">マイデッキから選ぶ</h3>${mine.map(d=>opponentChoice(d,'mine-as-opponent','マイデッキ')).join('')||'<p class="small">一致するマイデッキがありません。</p>'}`;}
function showSavedOpponentPicker(){opponentQuery='';showDialog('保存したデッキから相手を選ぶ',libraryButton('opponent')+`<div class="search-wrap">${icon('search',17)}<input class="field" id="opponent-search" placeholder="デッキ名で検索" aria-label="相手のデッキ名で検索" value="${esc(opponentQuery)}"></div><div id="saved-opponent-results">${savedOpponentListHTML()}</div>`,`${view==='battle'&&matchFormat()===ADVANCE?
  '<button class="btn" data-action="new-opponent">相手デッキを作る</button><button class="btn" data-action="random-opponent">ランダムで選ぶ</button>':
  '<button class="btn" data-action="choose-opponent">選び方に戻る</button>'}`);}
function commitDeckSnapshot(next,error='保存できませんでした。編集中の内容と保存前のデッキは残しています'){try{localStorage.setItem(key,JSON.stringify(next));}catch{storageOK=false;toast(error);return false;}saved=next;storageOK=true;return true;}
function saveDeck(){
 if(!edit)return;const errors=registrationErrors(edit);if(errors.length){toast(errors[0]);return;}
 const opponent=editRole==='opponent',nextDeck=clone(edit);nextDeck.cards=registry.resolveRows(nextDeck.cards);
 for(const key of extraDeckKeys){
  if(nextDeck[key]?.length)nextDeck[key]=registry.resolveRows(nextDeck[key]);
  else delete nextDeck[key];
 }
 if(nextDeck.historicalId&&!historicalProfile(nextDeck)){delete nextDeck.historicalId;delete nextDeck.tournament;}
 pruneDeckArt(nextDeck);nextDeck.name=nextDeck.name.trim()||'名前のないデッキ';nextDeck.category=opponent?'相手':'自分';nextDeck.updated=new Date().toISOString();
 const next=saveDeckWithHistory(saved,nextDeck,{role:opponent?'opponent':'mine'});if(!opponent)next.selected=nextDeck.id;if(!commitDeckSnapshot(next))return;
 if(opponent){selectedOpp=nextDeck.id;selectedFormat=deckFormat(nextDeck);opponentQuery='';allOpp=false;}else{homeQuery='';selectedFormat=deckFormat(nextDeck);}
 clearTimeout(draftTimer);clearEditorDraft(appLocalStorage());draftBaseline='';edit=null;editRole='mine';view=opponent||comparisonId?'battle':editorReturnView==='deck'?'deck':'decks';if(view==='deck')deckQuery='';render();window.scrollTo(0,0);toast(opponent?'相手デッキを保存しました':'デッキを保存しました');
}
function historyDeck(role,id){return (role==='opponent'?saved.friends:saved.decks).find(d=>d.id===id);}
function showDeckHistory(role,id){
 if(!['mine','opponent'].includes(role))return;const d=historyDeck(role,id);if(!d)return;deckHistoryContext={role,id};const rows=deckRevisions(saved,role,id);
 showDialog('デッキの保存履歴',`<h3>${esc(d.name)}</h3><p class="small mt8">以前の構成を最大${DECK_HISTORY_LIMIT}件、この端末に保存します。戻す前の構成も履歴に残ります。</p><div class="deck-revision-list mt16">${rows.map(r=>`<button class="deck-revision-entry" data-action="deck-revision-preview" data-revision="${esc(r.id)}"><strong>${esc(r.deck.name)}</strong><small>${esc(date(r.savedAt))}の構成 · ${sum(r.deck)}枚 · ${r.deck.cards.length}種類</small><span>内容を確認 ›</span></button>`).join('')||'<p class="small">まだ保存履歴はありません。構成を変更して保存すると、変更前のデッキがここに残ります。</p>'}</div>`,`<button class="btn primary" data-action="close-dialog">閉じる</button>`);
}
function deckRevisionContext(revisionId){const c=deckHistoryContext;if(!c)return null;const current=historyDeck(c.role,c.id),revision=deckRevisions(saved,c.role,c.id).find(r=>r.id===revisionId);return current&&revision?{...c,current,revision}:null;}
function revisionMatch(c){
 if(!c||c.role!=='mine'||edit||updateResumeRecovery||battle&&!gameFinished(battle.state))return;
 const previous=deckFromRevision(c.current,c.revision);
 if(!deckCardChanges(c.current,previous).length||matchBlockReason(c.current,[previous]))return;
 previous.id='history-'+c.revision.id;
 previous.name=previous.name+'（変更前）';
 delete previous.templateId;delete previous.tournament;
 return previous;
}
function showDeckRevision(revisionId){
 const c=deckRevisionContext(revisionId);if(!c){toast('保存履歴が見つかりません');return;}
 const editing=view==='editor'&&edit?.id===c.id&&editRole===c.role,base=editing?edit:c.current,previous=deckFromRevision(base,c.revision),errors=registrationErrors(previous),changes=deckCardChanges(base,previous);
 showDialog('以前のデッキを確認',`<h3>${esc(previous.name)}</h3><p class="small mt8">${esc(date(c.revision.savedAt))} · ${sum(previous)}枚 · ${formatLabel(deckFormat(previous))}</p>${c.role==='mine'?`<p class="small">手動CPU戦の勝率　${compareRecipes(c.current,previous)}</p>${revisionMatch(c)?`<button class="btn full mt8" data-action="deck-revision-battle" data-revision="${esc(revisionId)}">今のデッキでこの構成と対戦</button>`:''}`:''}<div class="deck-revision-changes mt16"><strong>${editing?'編集中の構成':'いまの構成'}との差</strong>${changes.map(r=>`<p><span class="${r.count>0?'green':'red'}">${r.count>0?'+':''}${r.count}枚</span> ${esc(card(r.id)?.name||r.id)}${r.zone?'（'+EXTRA_DECK_ZONES[r.zone+'Cards'].label+'）':''}</p>`).join('')||'<p class="small">カードと枚数の変更はありません。</p>'}</div><p class="small mt16">${editing?'編集中の内容をこの構成に置き換えます。登録済みのデッキは、保存するまで変わりません。':errors.length?esc(errors[0])+'。編集画面で調整してから保存できます。':'この構成に戻すと、いまの構成を履歴に残して保存します。'}</p><div class="deck-revision-cards mt16">${previous.cards.map(r=>`<div class="deck-detail-row">${previewArt(r.id,{artId:deckCardArt(previous,r.id)})}<span class="grow">${esc(card(r.id)?.name||r.id)}</span><b>${r.count}枚</b></div>`).join('')}</div>${extraDeckHTML(previous)}`,`<button class="btn" data-action="deck-history-back">履歴に戻る</button><button class="btn primary" data-action="deck-revision-apply" data-revision="${esc(revisionId)}">${editing||errors.length?'この構成で編集':'この構成に戻す'}</button>`);
}
function applyDeckRevision(revisionId){
 const c=deckRevisionContext(revisionId);if(!c){toast('保存履歴が見つかりません');return;}
 const editing=view==='editor'&&edit?.id===c.id&&editRole===c.role,restored=deckFromRevision(editing?edit:c.current,c.revision),errors=registrationErrors(restored);
 if(editing){rememberEdit();edit=restored;editTab='deck';deckQuery='';closeDialog();render();return;}
 if(errors.length){closeDialog();startEdit(restored,{target:c.role,tab:'deck'});return;}
 restored.cards=registry.resolveRows(restored.cards);restored.updated=new Date().toISOString();const next=saveDeckWithHistory(saved,restored,{role:c.role});if(!commitDeckSnapshot(next))return;
 closeDialog();if(c.role==='mine'){deckViewId=c.id;view='deck';}else view='battle';render();toast('以前の構成に戻しました');
}
function startScreenshotIssue(){
 if(!battle||view!=='manual')return;
 const selected=!battle.spectator&&battle.state.players[0].hand.find(x=>x.uid===manualUI.hand),previous=screenshotIssueOwner===battle?screenshotIssue?.fields:null;
 screenshotIssue={report:captureScreenshotReport(battle,APP_VERSION),fields:screenshotReportFields(previous||{card:selected?card(selected.cardId)?.name:''})};screenshotIssueOwner=battle;showScreenshotIssueForm();
}
function showScreenshotIssueForm(){
 if(!screenshotIssue||screenshotIssueOwner!==battle)return;
 showDialog('不具合を報告',screenshotReportFormHTML(screenshotIssue.fields),'<button class="btn" data-action="issue-report-log">ログに戻る</button><button class="btn primary" data-action="issue-report-preview">報告内容を確認</button>');const content=$('#dialog .dialog-content');if(content)content.scrollTop=0;
}
function updateScreenshotIssueField(el){if(!screenshotIssue||screenshotIssueOwner!==battle)return;const field=el.dataset?.issueField;if(['card','effect','memo','logCount','includeBoard'].includes(field))screenshotIssue.fields=screenshotReportFields({...screenshotIssue.fields,[field]:field==='includeBoard'?el.checked:el.value});}
function showScreenshotIssuePreview(){
 if(!screenshotIssue||screenshotIssueOwner!==battle)return;
 for(const id of ['issue-card','issue-effect','issue-memo','issue-log-count','issue-board']){const el=$('#'+id);if(el)updateScreenshotIssueField(el);}
 const values=screenshotIssue.fields;if(!values.card.trim()||!values.effect.trim()){toast('カード名と、使えなかった効果を記入してください');$('#'+(!values.card.trim()?'issue-card':'issue-effect'))?.focus?.();return;}
 showDialog('報告内容を確認',screenshotReportPreviewHTML(screenshotIssue.report,values)+reportFormEntry('preview'),'<button class="btn" data-action="issue-copy">報告文をコピー</button><button class="btn" data-action="issue-report-edit">内容を直す</button><button class="btn primary" data-action="issue-report-log">ログに戻る</button>');dialog.classList?.add('screenshot-report-dialog');const content=$('#dialog .dialog-content');if(content)content.scrollTop=0;
}
function showManualLog(){if(!battle)return;showDialog('対戦ログ',manualLogHTML(battle.state,{spectator:!!battle.spectator,filter:manualUI.logFilter,limit:manualUI.logLimit}),`<button class="btn primary" data-action="close-dialog">盤面に戻る</button>`);manualLogDialogOpen=true;}
function refreshManualLog(){if(!battle)return;if(manualLogDialogOpen&&dialog.open)showManualLog();else{manualUI.logOpen=true;render();}}

function abilityHTML(f){if(!f.abilityText)return esc((f.missingFields||[]).includes('abilities')?'公式の能力文欄が未掲載です。':'能力文なし（公式の欄は空欄です）');let html=esc(f.abilityText);for(const symbol of f.abilitySymbols||[]){try{const url=new URL(symbol.source);if(url.origin!=='https://dm.takaratomy.co.jp')continue;html=html.replaceAll(esc(symbol.token),`<img class="ability-symbol" src="${esc(url.href)}" alt="公式の能力記号" loading="lazy">`);}catch{}}return html;}
function showCard(id,{choice='',returnToLog=false,artId}={}){if(detailsLoader&&!detailsLoader.loaded){showDetailsForCard(id,{choice,returnToLog,artId});return;}const c=card(id);if(!c)return;if(!['online','manual','replay'].includes(view))insightCount?.('card',id);const guideDeck=view==='editor'?edit:view==='deck'?saved.decks.find(d=>d.id===deckViewId):null;
 if(guideDeck)artId??=deckCardArt(guideDeck,id);
 const showReport=guideDeck&&!c.deckSelectionError&&guideURL(view,id,artId,location.hostname);
 const faces=cardFaces(c),ownHand=battle&&view==='manual'&&!battle.spectator&&battle.state.players[0].hand.find(x=>x.cardId===c.id),readiness=ownHand?handCardModel(battle.state,ownHand.uid,manualUI.hand===ownHand.uid?manualUI.handFace:preferredHandFace(battle.state,ownHand.uid)):null;showDialog(c.name,`${choice?`<section class="choice-detail-context" aria-label="確認中の選択肢"><small>確認中の選択肢</small><strong>${esc(choice)}</strong></section>`:''}${readiness?`<p class="notice mt8" role="status">${esc(readiness.status)}</p>`:''}${virtualRuleNote2761(c)}<div class="card-info-head">${previewArt(id,{artId,strictPrint:!!guideDeck})}<div>${guideDeck&&guideDeck.cardArt?.[id]?.length?`<strong class="small">${artId&&artId!==id?esc(artId.toUpperCase()):'標準の絵柄'}</strong>`:''}${c.supported?'':'<span class="badge">効果の自動処理 未対応</span>'}<p class="small mt8">${faces.length>1?`${faces.length}面のカード情報`:faces.length?'名前・文明・コスト・種類・能力文を登録済み':'カード名のみ登録済み'}</p><p class="source-note mt8">公式情報確認：${esc(c.detailCheckedAt||detailsMetadata.checkedAt||metadata.checkedAt)}</p></div></div>${c.deckSelectionError?`<p class="notice mt16">${esc(c.deckSelectionError)}</p>`:!c.supported?'<p class="small mt16">デッキ登録・編集に利用できます。対戦効果は未対応です。</p>':''}${faces.length?faces.map((f,i)=>`<section class="card-face mt24"><div class="row gap8 mb16">${faces.length>1?`<span class="badge">面 ${i+1}</span>`:''}<h3>${esc(f.name||c.name)}</h3></div><dl class="card-info-grid"><div><dt>文明</dt><dd>${esc(civilizationLabel(f))}</dd></div><div><dt>コスト</dt><dd>${esc(f.costText||'未掲載')}</dd></div><div class="wide"><dt>種類</dt><dd>${esc(f.typeText||'未掲載')}</dd></div></dl><h4 class="mt16">能力文</h4><div class="ability-text mt8">${abilityHTML(f)}</div>${f.race||f.powerText?`<p class="source-note mt16">${f.race?`種族：${esc(f.race)}`:''}${f.race&&f.powerText?' · ':''}${f.powerText?`パワー：${esc(f.powerText)}`:''}</p>`:''}${f.missingFields?.length?'<p class="source-note mt16">公式ページに情報がない欄は「未掲載」としています。</p>':''}</section>`).join(''):`<div class="mt16">${notice('詳細情報は未登録です。公式のカード情報を確認してください。','amber')}</div>`}<p class="source-note mt24">使用制限・特殊な構築条件は、このカード情報だけでは判定していません。</p><a class="details-link mt8" href="${esc(c.detailSource||c.source)}" target="_blank" rel="noopener">公式のカード情報を開く ↗</a>${showReport?cardReportLink(c,artId):''}`,`${battle&&view==='manual'?`<button class="btn" data-action="battle-report-card" data-id="${esc(c.id)}" data-art-id="${esc(artId||'')}">このカードの不具合を記録</button>`:''}${returnToLog?'<button class="btn primary" data-action="manual-log-return">元のログに戻る</button>':choice?'<button class="btn primary" data-action="close-dialog">効果の選択に戻る</button>':''}`);logCardReturnActive=returnToLog;}
function showDeck(d){if(!d)return;if(saved.decks.some(x=>x.id===d.id)){openSavedDeck(d);return;}showDialog(deckTitle(d),`${tournamentHTML(d)}${starter25SourceHTML(d)}${d.category==='環境'?`<div class="mb16">${notice(coverage(d).unsupported?'登録・編集に利用できます。効果込みの対戦は準備中です。':'手動・自動対戦で使えます。',coverage(d).unsupported?'amber':'green')}</div>`:''}<div class="row spread mb16 deck-preview-count"${deckMat(d)}><span class="badge">${formatLabel(deckFormat(d))}</span><span class="small">${sum(d)}枚 · ${d.cards.length}種類</span></div>${d.description?`<p class="small mb16">${esc(d.description)}</p>`:''}${d.cards.filter(r=>card(r.id)).sort((a,b)=>(primaryCost(card(a.id))??Infinity)-(primaryCost(card(b.id))??Infinity)).map(r=>`<div class="deck-detail-row">${previewArt(r.id,{artId:deckCardArt(d,r.id)})}<div class="grow"><strong>${esc(card(r.id).name)}</strong><div class="small">${esc(cardCivilizations(card(r.id)).join(' / ')||'文明未掲載')} · コスト ${esc(costLabel(card(r.id)))}<br>${esc(typeLabel(card(r.id)))}${card(r.id).supported?'':' · 効果未対応'}</div></div><strong>${r.count}枚</strong></div>`).join('')}`,`<button class="btn" data-action="export-deck" data-id="${esc(d.id)}">${icon('download',14)}書き出す</button><button class="btn primary" data-action="${d.category==='環境'?'create-environment':'copy-to-mine'}" data-id="${esc(d.id)}">${d.category==='環境'?(editRole==='opponent'?'相手に選ぶ':'この40枚で作成'):'自分用にコピー'}</button>`);}
function download(filename,text,type='application/json'){const url=URL.createObjectURL(new Blob([text],{type})),a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function parseDeckText(text){let decoded;try{decoded=JSON.parse(text);}catch{}if(decoded){const d=decoded.deck||decoded;const errors=registrationErrors(d);if(errors.length)throw Error(errors.join(' / '));return {id:uid(),name:String(d.name||'読み込んだデッキ').slice(0,50),cards:registry.resolveRows(d.cards),...historicalMetadata(d,registry.resolveRows(d.cards)),format:deckFormat(d),...copyExtraDeck(d,registry.resolveRows),...deckArtFields({...d,cards:registry.resolveRows(d.cards),...copyExtraDeck(d,registry.resolveRows)}),category:'自分',created:new Date().toISOString()};}
 return {id:uid(),name:'読み込んだデッキ',cards:parseList(text,registry),format:'original',category:'自分',created:new Date().toISOString()};}
function showAbout(){if(detailsLoader&&!detailsLoader.loaded){showDetailsThenAbout();return;}showDialog('この版の対応範囲',`<button class="btn sm" data-action="check-update">更新を確認</button> ${updateResumeRecovery?'<button class="btn sm" data-action="update-recovery">更新前の保管データ</button>':''} <span class="badge green">v${APP_VERSION}</span><h3 class="mt16">登録 ${fmt(cards.length)}種類 / 同名で集約</h3><p class="small mt8">公式検索の${fmt(nameMetadata.officialResultCount)}項目を照合し、名前の掲載があるカードを登録しています。名称未掲載は${nameMetadata.unnamedRecords?.length||0}項目。名称確認：${nameMetadata.checkedAt}。</p><button class="btn mt16" data-action="library-history">更新履歴</button><h3 class="mt24">手動対戦の操作</h3><p class="small mt8">手札を選んで召喚・呪文を使い、「攻撃可」のクリーチャーから攻撃先を選べます。緑の枠が付く対象は盤面からも選べます。効果の起点、選択中の枚数・体数、使用できるカード、適用中の制限を表示します。ログの開閉や相手AIの速さの切り替えも使えます。</p><h3 class="mt24">カード情報</h3><p class="small mt8">${fmt(detailsMetadata.processedCount)}種類の公式ページを照合し、名前・文明・コスト・種類・能力文を保存しています。確認：${detailsMetadata.checkedAt}。${detailsMetadata.partialCount?`公式欄の一部が未掲載：${fmt(detailsMetadata.partialCount)}種類。`:''}公式欄が空欄の場合は空欄として記録し、情報を補いません。</p><p class="small mt8">ツインパクトなどは面ごとに表示します。文明・コスト・種類の絞り込みは、同じ面で条件を満たすカードが対象です。デッキのコストバランスは面1の数値コストを集計します。</p><ul class="note-list mt16"><li>全登録カード：カード情報の検索・閲覧、デッキ保存・共有・編集</li><li>写真・スクリーンショット：カード名の候補を確認して登録。スクショの画像照合は2,361種類・3,981版。照合画像がない版は文字認識で候補を探します。作成画面の「スクショから40枚」でデュエマサポートアプリの一覧画像を読み込めます</li><li>対戦対応 ${battleCards.length}種類：手動・自動対戦、勝率と対戦ログの分析</li></ul><p class="small mt16">能力文の登録と対戦中の自動処理は別です。未対応の効果があるデッキでは対戦できません。使用制限・特殊な構築条件は未確認です。登録は大会で使用できる保証にはなりません。</p><h3 class="mt24">デッキライブラリ</h3><p class="small mt8">「マイデッキ」や対戦準備から、環境デッキ、新弾デッキ、動画・記事の紹介デッキ、歴代優勝デッキ、25の王道デッキなどを選べます。大会当時の使用制限は確認済みの固定構成に適用します。</p><h3 class="mt24">相手デッキ</h3><p class="small mt8">カード一覧・写真・スクリーンショットから作成、登録済みの相手やマイデッキから選択、環境デッキの選択に対応しています。この端末のデッキを、アカウント画面から自分のGoogleアカウントへ保存・取込みできます（Firebase初期設定が必要）。「オンライン対戦」からGoogleアカウント同士でルーム対戦できます。ルームコードまたは招待リンクを共有し、40枚すべての効果に対応したデッキで参加します。アカウント名による検索は今後対応します。</p><h3 class="mt24">出典</h3><ul class="source-list"><li><a href="https://dm.takaratomy.co.jp/card/" target="_blank" rel="noopener">タカラトミー公式カード検索 ↗</a></li><li><a href="https://dm.takaratomy.co.jp/rule/rulechange/" target="_blank" rel="noopener">公式ルール ↗</a></li><li><a href="https://dm.takaratomy.co.jp/rule/regulation/" target="_blank" rel="noopener">殿堂レギュレーション ↗</a></li></ul><p class="source-note mt16">非公式の練習アプリです。通常の保存先はこの端末のブラウザです。アカウント画面で保存すると、デッキ名・カードID・枚数などをFirebaseに送信します。ログイン中はプレイ時間も自動同期します。対戦履歴と写真はアカウント保存に含みません。写真は端末内でOCR処理します。オンライン対戦では名前・使用デッキ・対戦状態をサーバーへ送信して保存します。相手に送るのはルール上見える情報と操作候補です。共有リンクにはデッキ構成が含まれます。カード画像はタカラトミー公式カード検索の画像を表示します。同名カードは代表の絵柄です。画像を取得できない場合はカード名を表示します。</p><p class="source-note mt16">OCR：Tesseract.js（Apache-2.0）。<a href="vendor/TESSERACT-LICENSE.md" target="_blank">ライセンス</a></p>`);}
function showDeckMenu(d){if(!d)return;showDialog(deckTitle(d),`<div class="stack"><button class="btn" data-action="view-deck" data-id="${esc(d.id)}">${icon('eye',16)}リスト</button><button class="btn" data-action="edit" data-id="${d.id}">${icon('edit',16)}デッキを編集</button><button class="btn" data-action="deck-history" data-role="mine" data-id="${esc(d.id)}">${icon('history',16)}保存履歴</button><button class="btn" data-action="clone-deck" data-id="${d.id}">${icon('copy',16)}コピーを作成</button><button class="btn" data-action="share-deck" data-id="${d.id}">${icon('share',16)}共有リンク・QRコード</button><button class="btn" data-action="export-deck" data-id="${d.id}">${icon('download',16)}JSONで書き出す</button><button class="btn danger" data-action="confirm-delete" data-id="${d.id}">${icon('trash',16)}削除する</button></div>`);}
function sharedRecipe(d){
 const rows=list=>list.map(({id,count})=>({id,count}));
 return {name:d.name,cards:rows(d.cards),format:deckFormat(d),...copyExtraDeck(d,rows),...deckArtFields(d),...historicalMetadata(d)};
}
function sharedURL(d){const payload=sharedRecipe(d);const bytes=new TextEncoder().encode(JSON.stringify(payload));let binary='';for(const b of bytes)binary+=String.fromCharCode(b);return location.origin+location.pathname+'#deck='+encodeURIComponent(btoa(binary));}
function allLegendsCleared(){
 return CHARACTER_ERAS.every(e=>characterEraCleared(e,saved.heroProgress,saved.manualResults));
}
function shareScore(streak=false){
 const room=!streak&&view==='online'?onlineState.room:null;
 if(!streak&&view==='online'){
  if(room?.phase!=='finished'||!room.game||![0,1].includes(room.seat))return;
 }else if(!streak&&(!battle||battle.spectator||!gameFinished(battle.state)))return;
 const s=room?room.game:battle?.state;
 if(streak&&!book.best?.wins)return;
 const fields=resultFields(streak?{streak:book.best.wins}:{
  winner:room&&[0,1].includes(s.winner)?Number(s.winner!==room.seat):s.winner,
  turn:displayTurn(s),mode:room?'オンライン対戦':battle.endurance?'連勝チャレンジ':battle.challengeId?'レジェンドデュエル':battle.ranked?'CPUランク戦':battle.strongestCPU?'最強CPU戦':'CPU対戦'
 });
 if(streak)fields.caption='自己ベスト！ この記録に挑戦しよう';
 if(!streak&&!room&&battle.enduranceResult?.wins>0){
  const run=battle.enduranceResult;
  fields.score=run.wins+'連勝';fields.caption=run.record?'自己ベスト更新！':run.ended?'チャレンジ終了':'チャレンジ継続中！';
 }
 const era=!room&&!streak&&battle.challengeId&&characterEra(battle.challengeId);
 if(era&&s.winner===0){
  fields.score='撃破';
  fields.caption=era.label+' ・ '+displayTurn(s)+'ターンで勝利';
 }
 if(era&&s.winner===0&&characterEraCleared(era,saved.heroProgress,saved.manualResults)){
  fields.label='レジェンドデュエル';fields.score='制覇';fields.caption=allLegendsCleared()?'全シリーズ・全員撃破':era.label+'・全員撃破';
 }
 shareGraphic(fields,streak||battle?.endurance&&!room?'#start=endurance':era?'#start=legend':room?'#start=online':'#quick-cpu');
}
async function imageCode(link){
 try{return await (await import('./deck-qr.js')).qrMatrix(link);}
 catch{return null;} // Keep PNG save and text links available when offline or over capacity.
}
async function shareGraphic(fields,route,portrait=null){
 const url=location.origin+location.pathname+route;
 const from=view,game=battle;
 const code=await imageCode(url);
 if(view!==from||game!==battle)return;
 let data;
 try{data=resultImage(fields,portrait,code);}
 catch(err){
  if(!portrait?.image)throw err;
  data=resultImage(fields,{...portrait,image:null},code);
  portrait.image=null;
 }
 const text=resultPostText(fields,route,!!portrait);
 const kind=portrait?'profile':route==='#start=endurance'?'streak':route==='#start=legend'?'legend':route==='#start=auto'?'auto':route==='#start=online'?'online':'result';
 const intent=xIntent(text,publicPost(url,kind));
 const withDeck=route==='#start=auto'?activeRun?.deck:view==='manual'&&!battle?.spectator?battle?.decks?.[0]:null;
 showDialog(portrait?'プレイヤーカード':'結果をシェア',`<img style="width:100%;border-radius:12px" id="result-preview" alt="${esc(text)}" src="${data}">
  <p class="small">${portrait?.profile.creature&&!portrait.image?'画像を取り込めなかったため標準アイコンで表示しています。':''}${portrait?'ニックネーム・レベル・装備中の枠と称号を含みます。画像のアイコンも確認してから共有してください。':'プレイヤー名・相手・手札は含みません。'}Xに画像を付けるには「画像を保存」後、投稿画面で添付してください。LINEには文章とリンクを送れます。</p>
  <div class="row wrap gap8"><button type="button" class="btn" id="copy-score">${portrait?'紹介文をコピー':'結果をコピー'}</button><a class="btn" download="decklab-result.png" href="${data}">画像を保存</a><a class="btn" target="_blank" rel="noopener noreferrer" href="${esc(intent)}">Xに投稿</a><a class="btn" target="_blank" rel="noopener noreferrer" href="${esc(lineIntent(text,url))}">LINEで送る</a></div>
  ${withDeck?'<button type="button" class="btn full mt16" id="share-build">デッキ名と構成も別に共有する</button>':''}`);
 const shareBuild=document.getElementById('share-build');
 if(withDeck&&shareBuild)shareBuild.onclick=()=>shareDeck(withDeck);
 const copy=document.getElementById('copy-score');
 if(copy)copy.onclick=async()=>{
  try{await navigator.clipboard.writeText(text+'\n'+url);toast(portrait?'紹介文をコピーしました':'結果をコピーしました');}
  catch{copy.textContent=text;}
 };
 const preview=document.getElementById('result-preview');
 if(!portrait&&preview&&typeof ClipboardItem==='function'&&navigator.clipboard?.write){
  const copyImage=document.createElement('button');
  copyImage.type='button';copyImage.className='btn';copyImage.textContent='画像をコピー';
  copyImage.onclick=async()=>{
   try{
    const bytes=Uint8Array.from(atob(data.split(',')[1]),c=>c.charCodeAt(0));
    await navigator.clipboard.write([new ClipboardItem({'image/png':new Blob([bytes],{type:'image/png'})})]);
    toast('Xの投稿欄に貼り付けられます');
   }catch{toast('画像を保存して添付してください')}
  };
  copy?.after(copyImage);
 }
 offerImageShare(preview,data,'decklab-result.png',text,url);
}
function offerImageShare(preview,data,filename,text,url){
 if(!preview||!navigator.share||!navigator.canShare)return;
 try{
  const bytes=Uint8Array.from(atob(data.split(',')[1]),c=>c.charCodeAt(0));
  const files=[new File([bytes],filename,{type:'image/png'})];
  const payload={files,text:text+'\n'+url};
  if(!navigator.canShare(payload))return;
  const share=document.createElement('button');share.type='button';share.className='btn primary full';share.textContent='画像を共有';
  share.onclick=async()=>{try{await navigator.share(payload)}catch(e){if(e.name!=='AbortError')toast('「画像を保存」をお使いください')}};
  preview.after(share);
 }catch{/* The download link remains available on browsers without file sharing. */}
}
function shareDeck(d,openImage=false){if(!d)return;const url=sharedURL(d);showDialog('デッキの共有',`<p class="small">リンクやQRコードで、デッキ名・カード構成・選んだ絵柄を共有します。送る相手を確認してください。</p><div id="deck-social"></div><details id="deck-qr"><summary>QRコードを表示</summary><div class="deck-qr-box" role="status">QRコードを準備中…</div></details><details id="deck-link"><summary>共有リンクを表示</summary><div class="link-box" id="shared-link">${esc(url)}</div></details>`,`<button class="btn primary" data-action="copy-share" data-id="${d.id}">${icon('copy',14)}リンクをコピー</button>`);
 const panel=document.getElementById('deck-qr');
 const social=document.getElementById('deck-social');
 if(social)void import('./deck-qr.js').then(m=>m.compactLink(url)).catch(()=>url).then(link=>{
  if(!social.isConnected)return;
  const target=document.getElementById('shared-link');
  if(target)target.textContent=link;
  const text='私のデッキ「'+d.name+'」に挑戦！ #デュエマ';
  const intent=xIntent(text,publicPost(link,'deck')),line=lineIntent(text,link);
  social.innerHTML=`<div class="row wrap gap8">
   ${intent.length<4000?`<a class="btn grow" target="_blank" rel="noopener noreferrer" href="${esc(intent)}">Xで共有</a>`:''}
   ${line.length<4000?`<a class="btn grow" target="_blank" rel="noopener noreferrer" href="${esc(line)}">LINEで送る</a>`:''}
   </div>${Math.max(intent.length,line.length)>=4000?'<p class="small">長いデッキはリンクをコピーして共有できます。</p>':''}
   <details><summary>デッキ紹介画像を保存・共有</summary><p class="small">画像を保存してから、Xの投稿画面で添付できます。</p></details>`;
  const preview=social.lastElementChild;
  preview.addEventListener('toggle',async()=>{
   const code=await imageCode(link);
   if(!preview.isConnected)return;
   try{
    const rows=list=>list.map(({id,count})=>({name:registry.get(id)?.name||id,civ:registry.get(id)?.civ,count}));
    const extras=extraDeckKeys.filter(key=>d[key]?.length).map(key=>({label:EXTRA_DECK_ZONES[key].label,cards:rows(d[key])}));
    const image=recipeImage(d.name,rows(d.cards),code,extras);
    preview.insertAdjacentHTML('beforeend',`${code?'':'<p class="small">QRコードを作成できなかったため、共有リンクを別にお送りください。</p>'}<img style="width:100%;height:auto" alt="デッキリストと枚数" src="${image}"><a class="btn full" download="decklab-deck.png" href="${image}">画像を保存</a>`);
    offerImageShare(preview.querySelector('img'),image,'decklab-deck.png',text,link);
   }catch{preview.append('画像を作成できませんでした。共有リンクをお使いください。')}
  },{once:true});
  if(openImage)preview.open=true;
 });
 panel.addEventListener('toggle',async()=>{
  const output=panel.querySelector('.deck-qr-box');
  try{
   const svg=await (await import('./deck-qr.js')).deckQR(url);
   if(!panel.isConnected)return;
   output.innerHTML=svg;
   const save=document.createElement('a');
   save.download='decklab-qr.svg';save.className='btn full';save.textContent='デッキのQRコードを保存';
   save.href='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
   output.after(save);
  }
  catch{output.textContent='QRコードを作れませんでした。下の共有リンクをお使いください。';}
 },{once:true});
}
function selectDeckDialog(){const savedOnly=view==='strongest'||view==='endurance'||view==='offline';showDialog(savedOnly?'自分のデッキを選択':'使用するデッキ',libraryButton('mine')+(savedOnly||view==='battle'&&matchFormat()===ADVANCE?'':'<details><summary>大会・商品別に保存する</summary>'+environmentEntryHTML('mine')+starter25EntryHTML('mine')+'</details>')+`<h3 class="${savedOnly?'':'mt24 '}mb16">保存したマイデッキ</h3>`+saved.decks.filter(d=>savedOnly?deckFormat(d)===ORIGINAL:view!=='battle'||matchesFormat(d)).map(d=>`<button class="opponent ${saved.selected===d.id?'active':''}" data-action="pick-my-deck" data-id="${esc(d.id)}"${deckMat(d)}>${miniDeck(d)}<div class="grow"><h3>${esc(deckTitle(d))}</h3>${tournamentByline(d)}<small>${sum(d)}枚</small></div>${icon('chevron',15)}</button>`).join('')+(savedOnly&&!saved.decks.length?'<p>保存したデッキがありません。マイデッキでデッキを作成してください。</p>':''));}

let arena=null,stopOnlineClocks;
let pendingFriendCode=/^#friend=([A-F0-9]{12})$/.exec(location.hash||'')?.[1]||'';
window.addEventListener('hashchange',()=>{
 pendingFriendCode=/^#friend=([A-F0-9]{12})$/.exec(location.hash||'')?.[1]||'';
 if(pendingFriendCode&&view==='online'&&!onlineState.room&&!dialog.open){
  if(arena?.state.open&&typeof arena.state.data?.me?.friendCode==='string')consumeFriendLink();
  else void checkOnlineLobby();
 }
});
function consumeFriendLink(){
 const code=pendingFriendCode;pendingFriendCode='';
 if(location.hash==='#friend='+code)window.history.replaceState(window.history.state,'',location.pathname+location.search);
 friendRequestDialog(code);
}
function friendRequestDialog(code=''){
 showDialog('コードでフレンド申請',`<label>フレンドコード<input class="field" id="friend-code" autocomplete="off" autocapitalize="characters" maxlength="14" placeholder="1234-ABCD-5678" value="${esc(code)}"></label><p class="small">相手に公開名が届きます。相手が承認するとフレンドになります。</p>`,'<button class="btn primary" data-action="arena-send-code">申請する</button>');
}
async function showFriendCode(hub,who,rotate){
 let code=hub.state.data?.me?.friendCode;
 if(!code||rotate)code=(await hub.update('friend-code',{rotate}))?.lobby.me.friendCode;
 if(!code||who!==accountState.user?.uid||view!=='online')return;
 const link=location.origin+location.pathname+'?view=online#friend='+code;
 showDialog('マイフレンドコード',`<div class="online-room-code">${esc(code.match(/.{4}/g).join('-'))}</div><div class="deck-qr-box" id="friend-qr"></div><p class="small">友達のスマホで読み取り、申請してもらいましょう。</p><details><summary>コードの再発行</summary><p>以前のコードとQRは使えなくなります。</p><button class="btn" data-action="arena-friend-rotate">再発行する</button></details>`,'<button class="btn primary" data-action="arena-friend-copy">コードをコピー</button>');
 const box=$('#friend-qr');
 if(box)try{box.innerHTML=await (await import('./deck-qr.js')).friendQR(link);}catch{box.textContent='コードを入力してもらってください。';}
}
function updateArenaBanner(){
 const prefix='【対戦成立】';
 if(typeof document.title==='string'){
  const ready=!!arena?.state.data?.current;
  if(ready&&!document.title.startsWith(prefix))document.title=prefix+document.title;
  if(!ready&&document.title.startsWith(prefix))document.title=document.title.slice(prefix.length);
 }
 const bar=$('#arena-banner');
 if(!bar)return;
 const html=view!=='online'&&arena?arenaBanner(arena.state.data,arena.state.error,arena.state.invited):'';
 if(bar.innerHTML!==html)bar.innerHTML=html;
}
function updateOnlineQueue(){
 const note=$('#friend-note');
 const hasCode=!!$('#online-code')?.value;
 if(note&&!hasCode)note.textContent=friendNote(arena?.state);
 const slot=$('#online-shortcut');
 if(slot){
  const hint=hasCode||onlineState.busy||onlineState.error?'':lobbyShortcut(arena?.state,onlineDeck(),saved.decks,d=>!validateFriendDeck(d).length,Date.now(),onlineActionScope?.token);
  if(slot.innerHTML!==hint)slot.innerHTML=hint;
 }
 const label=$('#online-queue');
 if(!label)return false;
 const html=queueStatus(arena?.state,onlineDeck());
 if(label.innerHTML!==html)label.innerHTML=html;
 return true;
}
async function checkOnlineLobby(){
 if(view!=='online'||!accountState.user?.uid||onlineState.room||onlineState.busy||arena?.state.open)return;
 const hub=arenaSession(),result=await hub.update('status',{tab:'rooms'},true);
 if(!result||view!=='online'||onlineState.room||onlineState.busy||hub.state.open||hub.state.data!==result.lobby)return;
 if(result.lobby?.current||result.lobby?.waiting){
  onlineClient.setActive(false);
  hub.state.open=true;
  renderOnline();
 }else if(pendingFriendCode&&typeof result.lobby?.me?.friendCode==='string'&&!dialog.open){
  consumeFriendLink();
 }else updateOnlineQueue(); // A fresh timestamp alone does not trigger the silent poll's refresh.
}
function arenaSession(){
 if(!arena){
  arena=arenaController({
   send:(task,args)=>onlineClient.arena(task,args),
   visible:()=>navigator.onLine!==false&&!document.hidden&&(view==='online'&&!onlineState.room?.game||view==='manual'&&arena?.state.open||!!arena?.state.data?.waiting),
   notify:message=>toast(message),
   refresh:()=>{
    if(view==='online'&&!onlineState.room?.game&&!dialog.open){
     // Keep the invitation input, selection and focus intact during a background check.
     if(arena.state.open||!updateOnlineQueue())renderOnline();
    }
    updateArenaBanner();
   }
  });
  arena.reset(accountState.user?.uid);
  // Only after a supported lobby reports a friend or a recent opponent.
  setInterval(()=>{
   if(view!=='online'&&view!=='manual'&&!document.hidden&&navigator.onLine!==false&&accountState.user?.uid)
    void arena?.inbox();
  },45000);
 }
 return arena;
}
function enterArenaLobby(){
 clearTimeout(battleTimer);aiPlayback?.suspend();closeDialog();
 view='online';onlineClient.setActive(true);render();window.scrollTo(0,0);
}
function showMatchDeck(deck,note){
 const zones=[['cards','メイン'],['extraCards','超次元'],['grCards','超GR'],['startCards','ゲーム開始時']];
 const lists=zones.map(([key,name])=>{
  const rows=deck[key];
  if(!Array.isArray(rows)||!rows.length)return '';
  return '<h4>'+name+' · '+rows.reduce((n,r)=>n+r.count,0)+'枚</h4><ul class="match-deck-list">'+rows.map(r=>'<li><span>'+esc(card(r.id)?.name||r.id)+'</span><b>'+esc(r.count)+'枚</b></li>').join('')+'</ul>';
 }).join('');
 showDialog(deck.name,'<p>'+esc(note)+'</p>'+lists);
}
async function arenaAction(action,arg,shownDeck=''){
 if(action==='ranked'||action==='tab'&&arg==='rank')return;
 if(!onlineClient||!accountState.user?.uid)return;
 const hub=arenaSession(),s=hub.state,room=onlineState.room,who=accountState.user.uid;
 let deck=onlineDeck(),changeDeck=false;
 if(s.busy)return;
 if(action==='quick-join'||action==='switch-format'){
  if(view!=='online'||room||onlineState.busy||onlineState.error||s.open||s.error||s.data?.current||s.data?.waiting||!arg||$('#online-code')?.value)return;
  if(!s.checkedAt||Date.now()-s.checkedAt>90000){await checkOnlineLobby();toast('待ち状況を更新しました。内容をご確認ください。');return;}
  if(action==='switch-format'){
   const next=saved.decks.find(d=>d.id===arg&&!validateFriendDeck(d).length);
   if(!next||!s.data?.counts?.some(x=>x.mode==='random'&&x.format===deckFormat(next)))return;
   const picker=$('#online-deck');if(!picker)return;
   picker.value=arg;picker.dispatchEvent(new Event('change',{bubbles:true}));picker.focus();return;
  }
  const invitation=s.data?.invitations?.find(x=>x.key===arg);
  if(!invitation||s.data.invitations.length!==1||(invitation.reuseDeck?shownDeck!=='':!deck||deck.id!==shownDeck||deckFormat(deck)!==invitation.format))return;
  onlineClient.setActive(false);s.open=true;s.tab='friends';action='join';
 }
 if(action==='recruit'){
  const wait=s.data?.waiting;
  if(view!=='online'||!wait||s.error||s.data.current||wait.mode!=='random'||!arg||arg!==wait.key)return;
  const link=publicPost(location.origin+location.pathname+'#start=online','online');
  const text='デュエマのランダム対戦で相手を募集中！（'+formatLabel(wait.format)+'）同じ形式で「ランダム対戦」を選んでね。相手は自動で決まります。 #デュエマ';
  window.open(xIntent(text,link),'_blank','noopener,noreferrer');return;
 }
 const inGame=room?.arena&&room.phase==='playing';
 if(view==='online'&&!room?.game){
  if(action==='friend-add'){friendRequestDialog();return;}
  if(action==='friend-show'||action==='friend-rotate'){
   if(dialog.open)closeDialog();await showFriendCode(hub,who,action==='friend-rotate');return;
  }
  if(action==='friend-copy'){
   const code=s.data?.me?.friendCode;
   if(code)try{await navigator.clipboard.writeText(code);toast('フレンドコードをコピーしました');}
   catch{toast('表示されたコードを長押ししてコピーしてください');}
   return;
  }
  if(action==='send-code'){
   const friendCode=$('#friend-code')?.value.trim().toUpperCase().replace(/[ -]/g,'');
   if(!/^[0-9A-F]{12}$/.test(friendCode||'')){toast('12文字のフレンドコードを確認してください');return;}
   if(await hub.update('request',{friendCode})){closeDialog();toast('フレンド申請を送りました');}
   return;
  }
  if(action==='favorite'){
   const peer=s.data?.friends?.find(x=>x.id===arg);
   if(peer)await hub.update('favorite',{peer:arg,on:!peer.favorite});
   return;
  }
 }
 if(action==='wait-list'){
  if(view==='online'&&!room?.game&&!s.data?.current&&arg&&s.data?.waiting?.key===arg&&s.entryDeck?.key===arg&&s.entryDeck.owner===who)
   showMatchDeck(s.entryDeck.deck,'待機を始めたときの構成です。編集しても今回の対戦には反映されません。');
  return;
 }
 if(action==='peer-deck'){
  if(view!=='online'||!room?.arena?.peer||room.phase!=='finished'||arg!==room.code||onlineState.busy)return;
  const result=await hub.update('practice',{peer:room.arena.peer});
  if(who!==accountState.user?.uid||view!=='online'||onlineState.room?.code!==arg||onlineState.room?.phase!=='finished'||dialog.open)return;
  if(result?.recipe)showMatchDeck(result.recipe,'相手が現在公開している構成です。今回の対戦で使ったデッキとは異なる場合があります。');
  else toast('公開デッキを確認できませんでした。');
  return;
 }
 if(['wait-decks','wait-records','sound'].includes(action)){
  if(view!=='online'||!s.data?.waiting||s.data.current||room?.game)return;
  if(action==='sound'){await hub.toggleSound();return;}
  onlineClient.setActive(false);view=action==='wait-decks'?'decks':'records';render();window.scrollTo(0,0);return;
 }
 if((action==='enter'&&s.data?.current||action==='open')&&view==='editor'&&edit){
  if(!flushEditorDraft()){toast('下書きを保存できません。編集内容を保存してから移動してください。');return;}
  clearPhoto();edit=null;editRole='mine';comparisonId=null;
 }
 if(action==='open'){
  if(!s.open)s.tab='friends';
  if(view!=='online')enterArenaLobby();
  if(!onlineState.room?.game){onlineClient.setActive(false);await hub.open();}
  return;
 }
 if(action==='close'){if(!s.data?.waiting&&!s.data?.current){hub.close();onlineClient.setActive(true);}return;}
 if(action==='enter'||action==='result'){
  const code=action==='result'?s.data?.finished:s.data?.current;
  if(!code||onlineState.busy||action==='result'&&(view!=='online'||s.data.waiting||s.data.current))return;
  closeDialog();clearTimeout(battleTimer);aiPlayback?.suspend();
  view='online';hub.entered();
  const joined=await onlineClient.openArena(code);
  if(!joined&&who===accountState.user?.uid&&!onlineState.room?.game){
   onlineClient.clear();onlineClient.setActive(false);await hub.open();
   toast('対戦を開けませんでした。もう一度お試しください。');
  }
  window.scrollTo(0,0);return;
 }
 if(view!=='online')return;
 if(action==='tab'){await hub.tab(arg);return;}

 if(action==='rename'){
  showDialog('ニックネームを変更','<label for="ar-name">2〜12文字。個人情報は入れないでください。</label><input id="ar-name" maxlength="24" class="field" value="'+esc(s.data.me.name)+'">','<button class="btn primary" data-action="arena-save-name">保存</button>');
  return;
 }
 if(action==='idle'||action==='idle-confirm'){
  if(room?.phase!=='playing'||!(room.arena?.canEndIdle??room.canEndIdle)||!onlineState.connected||onlineState.busy)return;
  if(action==='idle'){
   showDialog('未決着で中断しますか？','<p>相手の操作が3分以上ありません。勝敗はつきません。</p>',
    '<button class="btn" data-action="close-dialog">戻る</button><button class="btn primary" data-action="arena-idle-confirm" data-arg="'+esc(room.code)+':'+room.revision+'">中断する</button>');
  }else{
   closeDialog();
   if(arg===room.code+':'+room.revision)await onlineClient.endIdle();
   else toast('盤面が変わりました。');
  }
  return;
 }
 if(['change','join-change','changed','join-changed'].includes(action)){
  const accept=action.startsWith('join-');
  const invite=accept&&s.data?.invitations?.find(x=>x.key===arg&&x.reuseDeck);
  if(accept?!invite:!room||room.code!==arg||room.phase!=='finished'||!(room.canChangeDeck||room.arena?.canChangeDeck))return;
  const format=accept?invite.format:room.format||ORIGINAL;
  const choices=saved.decks.filter(d=>!validateFriendDeck(d).length&&deckFormat(d)===format);
  if(!choices.length){toast('同じ形式の対戦可能なデッキがありません');return;}
  if(!action.endsWith('changed')){
   showDialog('再戦で使うデッキ',`<label>使用デッキ<select class="field" id="rematch-deck">${choices.map(d=>'<option value="'+esc(d.id)+'">'+esc(d.name)+'</option>').join('')}</select></label><p class="small">変更するのは自分のデッキだけです。</p>`,`<button class="btn primary" data-action="arena-${action}d" data-arg="${esc(arg)}">このデッキで再戦</button>`);
   return;
  }
  deck=choices.find(d=>d.id===$('#rematch-deck')?.value);
  if(!deck||!dialog.open)return;
  changeDeck=true;action=accept?'join':'rematch';onlineDeckId=deck.id;
 }
 if(action==='next'){
  if(room?.code!==arg||room.phase!=='finished'||room.arena?.mode!=='random'||onlineState.busy)return;
  if(!deck||deckFormat(deck)!==(room.format||ORIGINAL)){toast('ロビーで同じ形式のデッキを選んでください。');return;}
  onlineClient.setActive(false);onlineClient.clear();hub.entered();
  await arenaAction('random','');return;
 }
 if(action==='rematch'){
  if(!(room?.arena||room?.privateRematch)||room.phase!=='finished'||room.code!==arg||onlineState.busy)return;
  if(!onlineState.connected){await onlineClient.refresh();toast('接続を確認後、もう一度お試しください。');return;}
 }
 if(action==='stamp'){
  if(!room?.arena)return;
  closeDialog();
  const sent=await onlineClient.stamp(Number(arg));
  if(sent)toast('スタンプを送りました');
  return;
 }
 if(action==='person'){
  showDialog('プレイヤーの管理','<p>ブロックするとフレンド関係が解除され、以後の募集や招待を相互に非表示にします。</p>'+arenaPerson(arg,s.data?.friends?.some(x=>x.id===arg)));
  return;
 }
 if(action==='report'){showDialog('通報の理由','<p>運営に相手と理由を送ります。対戦中は該当の対戦も記録します。</p>'+arenaReport(arg));return;}
 if(['block','remove','publish'].includes(action)){
  const message={block:'この相手をブロックしますか？',remove:'フレンドから解除しますか？',publish:'「'+esc(deck?.name)+'」のカード構成を公開しますか？ 以前の公開デッキは置き換わります。'}[action];
  showDialog('確認','<p>'+message+'</p>','<button class="btn" data-action="close-dialog">戻る</button><button class="btn primary" data-action="arena-confirm-'+action+'" data-arg="'+esc(action==='publish'?deck?.id:arg)+'">確定</button>');
  return;
 }
 if(action==='confirm-publish'&&deck?.id!==arg)return;
 action=action.replace(/^confirm-/,'');
 if(inGame&&!['block','send-report'].includes(action))return;
 if(action==='cpu'||action==='practice'){
  if(!deck)return;
  // A match can arrive between the tap and dispatch of an old CPU button.
  if(action==='cpu'&&(!s.open||!s.data?.waiting||s.data.current||s.error))return;
  if(battle&&!gameFinished(battle.state)){toast('中断中のCPU戦を再開します');onlineClient.setActive(false);view='manual';render();scheduleAI();return;}
  let opponent;
  if(action==='practice'){
   const result=await hub.update('practice',{peer:arg});
   if(!result?.recipe||view!=='online'||who!==accountState.user?.uid)return;
   opponent={...result.recipe,id:uid(),category:'相手'};
  }else{
   const pool=[...environmentDecks,...starterDecks,...saved.friends].filter(d=>!matchBlockReason(deck,[d]));
   opponent=pool[Math.floor(Math.random()*pool.length)]||deck;
  }
  const reason=matchBlockReason(deck,[opponent]);
  if(reason){toast(reason);return;}
  onlineClient.setActive(false);closeDialog();beginManualBattle(deck,opponent);return;
 }
 const args={};
 if(action==='private-friend'){
  if(view!=='online'||!room?.canRequestFriend||room.arena||room.phase!=='finished'||arg!==room.code||onlineState.busy)return;
  args.code=arg;args.privateRoom=true;action='request';
 }
 if(action==='history-request'){
  if(!/^[A-F0-9]{16}$/.test(arg))return;
  args.code=arg;action='request';
 }
 if(changeDeck)args.changeDeck=true;
 if(changeDeck||['host','join','random','invite','publish'].includes(action)&&!(action==='join'&&s.data?.invitations?.some(x=>x.key===arg&&x.reuseDeck))){
  if(!deck){toast('対戦できるデッキを選んでください。');return;}
  const {cards,format,extraCards,grCards,startCards,cardArt,historicalId}=deck;
  args.deck={name:'対戦用デッキ',cards,format,extraCards,grCards,startCards,cardArt,historicalId};
 }
 if(['cancel','join','decline'].includes(action))args.ticket=arg;
 if(action==='presence'){
  if(!['on','off'].includes(arg)||typeof s.data?.me?.presence!=='boolean')return;
  args.visible=arg==='on';
 }
 if(action==='save-name'){action='rename';args.name=normalizeNickname($('#ar-name')?.value);if(!args.name){toast('文字・数字・「ー・_」で2〜12文字にしてください。');return;}}
 if(action==='send-report'){
  action='report';
  const [peer,index]=arg.split(':');arg=peer;args.index=Number(index);
 }
 if(action==='rematch'&&!room?.arena&&room?.privateRematch){args.code=arg;args.privateRoom=true;}
 if(['report','invite','block','unblock','accept','reject','remove','request','rematch'].includes(action)){
  if(args.code||room?.arena&&arg===room.code)args.code=arg;
  else args.peer=arg;
 }
 if(dialog.open)closeDialog();
 if(action==='random'){
  onlineClient.setActive(false);
  s.open=true;s.tab='random';s.style='any';
 }
 const submitted=args.deck&&['host','invite','random','rematch'].includes(action)?clone({...args.deck,name:deck.name}):null;
 const result=await hub.update(action,args);
 if(!result||who!==accountState.user?.uid||view!=='online')return;
 if(submitted&&result.lobby.waiting){
  s.entryDeck={owner:who,key:result.lobby.waiting.key,deck:submitted};renderOnline();
 }else if(!result.lobby.waiting)s.entryDeck=null;
 if(action==='cancel'&&!s.data?.waiting&&!s.data?.current){
  hub.close();onlineClient.setActive(true);return;
 }
 if(!s.open&&!room?.arena&&action!=='rematch')hub.entered();
 if(room?.arena&&action!=='rematch')hub.entered();
 const message={rename:'公開名を変更しました',report:'通報を受け付けました',accept:'フレンドになりました',request:'申請を送りました',block:'ブロックしました',unblock:'解除しました',publish:'デッキを公開しました',unpublish:'公開を取り消しました',invite:'対戦に招待しました',rematch:'再戦を申し込みました'}[action];
 if(message)toast(message);
 if(action==='rematch'){onlineClient.setActive(false);onlineClient.clear();s.open=true;renderOnline();}
 if(result.lobby.current&&['join','random','invite','rematch'].includes(action))await arenaAction('enter','');
}


function onlineEntryHTML(){return '<section class="panel online-lobby"><div class="row spread"><div><strong>オンライン対戦</strong><p class="small">友達と対戦、またはランダム対戦を選べます。</p></div><button class="btn primary" data-action="nav" data-view="online">オンライン対戦へ</button></div></section>';}
const friendEdition=$('#friend-edition');
let validateFriendDeck=validateDeck;
async function createOnlineRoom(rematch){
  const previous=onlineState.room?.code,d=onlineDeck(),who=accountState.user?.uid;
  if(!d)return;
  if(rematch){
   if(onlineState.room?.phase!=='finished'||d.id!==rematch)return;
   closeDialog();
  }
  const room=await onlineClient?.create(d);
  await rememberOnlinePlaymat(room,d,who);
  if(rematch&&who&&accountState.user?.uid===who&&view==='online'&&room?.code&&room.code!==previous&&
     room.code===onlineState.room?.code&&onlineState.room.phase==='waiting'&&room.seat===0){
   try{
    await navigator.clipboard.writeText(location.origin+location.pathname+'?view=online&room='+encodeURIComponent(room.code));
    toast('再戦リンクをコピーしました。相手に送ってください');
   }catch{toast('「招待リンクを共有」から相手に送ってください')}
  }
 }
function onlineDeck(){return saved.decks.find(d=>d.id===onlineDeckId&&!validateFriendDeck(d).length)||saved.decks.find(d=>!validateFriendDeck(d).length);}
function onlineDialogOptions(){
 const {connected,busy,feedback,transport,retry}=onlineState;
 return {connected,busy,feedback,transport,retry,art,actionContext:onlineActionScope?.token||''};
}
function showOnlineDialog(kind,options={}){
 const room=onlineState.room,content=onlineDialogContent(room,{kind,...options},onlineDialogOptions());
 if(!accountState.user||!content)return false;
 showDialog(content.title,content.html);
 onlineDialog={uid:accountState.user.uid,code:room.code,kind,...options,title:content.title,html:content.html};return true;
}
function previewOnlineReport(el){
 const r=onlineState.room;
 if(view!=='online'||!dialog.open||onlineDialog?.kind!=='log'||!r||r.code!==el.dataset.code||
    onlineDialog.uid!==accountState.user?.uid||String(r.revision)!==el.dataset.revision)return;
 const draft=publicReportDraft(r,Number(el.dataset.id),card);
 if(!draft)return;
 const c=draft.number?card(draft.number):null;
 showDialog('不具合報告の確認',`<p>${esc(draft.card||'カード名はフォームで入力できます。')} ${esc(draft.number)}</p>
  <p>${esc(draft.problem).replaceAll('\n','<br>')}</p>
  <p class="small">上記の公開情報だけを使います。フォームで不具合の内容を追記してください。ここでは送信されません。</p>

  ${r.events[Number(el.dataset.id)].player===r.seat&&r.events[Number(el.dataset.id)].action?'<details><summary>照合用の記録を保存</summary><p class="small">操作の種類・ターン・シールド枚数・版・無作為な照合番号だけを端末に保存します。自動送信はありません。</p><button class="btn" id="online-save-review">同意して操作を保存</button><button class="btn" id="online-save-batch">同意してログ内の自分の操作をまとめて保存</button></details>':''}
  <p id="online-report-status" role="status"></p>${canTransferReport()?'<button class="btn primary" id="online-report-transfer">報告フォームに引き継ぐ</button>':'<p>上記をコピーしてフォームに貼り付けてください。</p>'+cardReportLink(c,draft.number)}`);
 const saveReview=$('#online-save-review'),reviewUser=accountState.user?.uid;
 if(saveReview)$('#online-save-batch').onclick=()=>{
  if(dialog.open&&view==='online'&&onlineState.room?.code===r.code&&onlineState.room.seat===r.seat&&accountState.user?.uid===reviewUser)exportSamples(onlineSamples(r,APP_VERSION));
 };
 if(saveReview)saveReview.onclick=()=>{
  if(!dialog.open||view!=='online'||onlineState.room?.code!==r.code||onlineState.room?.seat!==r.seat||accountState.user?.uid!==reviewUser)return;
  const sample=onlineReview(r,Number(el.dataset.id),APP_VERSION);
  if(sample)download('duema-review-'+sample.id+'.json',JSON.stringify(sample,null,2));
 };
 const trigger=$('#online-report-transfer');
 if(trigger)trigger.onclick=()=>{
  if(dialog.open&&onlineState.room?.code===r.code&&view==='online')transferReport(draft,$('#online-report-status'),c,draft.number);
 };
}
function syncOnlineDialog(){
 const scope=onlineDialog;if(!scope)return;
 if(!dialog.open||view!=='online'||scope.uid!==accountState.user?.uid||scope.code!==onlineState.room?.code){closeDialog();return;}
 const content=onlineDialogContent(onlineState.room,scope,onlineDialogOptions());
 if(!content){closeDialog();return;}
 if(scope.title===content.title&&scope.html===content.html)return;
 const scroll=$('#dialog .dialog-content')?.scrollTop||0,focused=dialog.contains?.(document.activeElement)?document.activeElement:null;
 const focusKey=focused?{uid:focused.dataset?.uid,action:focused.dataset?.action,id:focused.dataset?.id,mode:focused.dataset?.mode}:null;
 showOnlineDialog(scope.kind,{player:scope.player,zone:scope.zone,displayMode:scope.displayMode,cardUid:scope.cardUid});
 if(focusKey){const buttons=Array.from(dialog.querySelectorAll?.('[data-action]')||[]),target=buttons.find(el=>el.dataset.action===focusKey.action&&el.dataset.uid===focusKey.uid&&el.dataset.id===focusKey.id&&el.dataset.mode===focusKey.mode)||buttons.find(el=>el.dataset.action==='close-dialog');target?.focus?.({preventScroll:true});}
 const area=$('#dialog .dialog-content');if(area)area.scrollTop=scroll;
}
function onlineResignContextMatches(scope){
 const room=onlineState.room;
 return !!scope&&dialog.open&&view==='online'&&scope.uid===accountState.user?.uid&&scope.code===room?.code&&scope.seat===room?.seat&&[0,1].includes(room?.seat)&&room.phase==='playing'&&onlineState.connected&&!onlineState.busy;
}
function syncOnlineResignConfirmation(){if(onlineResignConfirmation&&!onlineResignContextMatches(onlineResignConfirmation))closeDialog();}
function showOnlineResignConfirmation(){
 const room=onlineState.room,scope={uid:accountState.user?.uid,code:room?.code,seat:room?.seat,token:crypto.randomUUID()};
 if(!scope.uid||view!=='online'||room?.phase!=='playing'||![0,1].includes(room?.seat)||!onlineState.connected||onlineState.busy)return;
 showDialog('投了しますか？','<p>投了すると相手の勝利になります。</p>',`<button class="btn" data-action="close-dialog">対戦を続ける</button><button class="btn primary" data-action="online-resign" data-confirmation="${scope.token}">投了する</button>`);
 onlineResignConfirmation=scope;
}
function onlineActionContext(){
 const uid=accountState.user?.uid,room=onlineState.room,code=room?.code??null,seat=room?.seat??null;
 if(view!=='online'||!uid){onlineActionScope=null;return '';}
 // Each rendered set of controls owns its token, including selection-only changes.
 onlineActionScope={uid,code,seat,token:crypto.randomUUID()};
 return onlineActionScope.token;
}
function onlineActionContextMatches(el){
 const scope=onlineActionScope,room=onlineState.room;
 return view==='online'&&!!scope&&!!accountState.user?.uid&&scope.uid===accountState.user.uid&&scope.code===(room?.code??null)&&scope.seat===(room?.seat??null)&&el.dataset.context===scope.token;
}
function onlineNumberContext(){const r=onlineState.room;return r?.phase==='playing'&&r.game?.numberChoice&&r.game.actor===r.seat?JSON.stringify([accountState.user?.uid,r.code,r.seat,r.revision]):null;}
function syncOnlineNumberDraft(){const context=onlineNumberContext();if(context!==onlineNumberDraft.context)onlineNumberDraft={context,value:''};else if(context){const input=$('#online-number');if(input)onlineNumberDraft.value=input.value;}}
function renderOnline(){const roomForPrompt=onlineState.room,gForPrompt=roomForPrompt?.game;
 onlineNextActionPrompt=observeNextActionPrompt(onlineNextActionPrompt,{owner:onlineNextOwner(),checkpoint:roomForPrompt?.revision,group:JSON.stringify([gForPrompt?.turn,gForPrompt?.active,gForPrompt?.phase,gForPrompt?.decision,gForPrompt?.actor]),model:gForPrompt?nextActionPromptModel({human:gForPrompt.actor===roomForPrompt.seat,finished:['finished','expired'].includes(roomForPrompt.phase),payment:!!gForPrompt.manaPayment,phase:gForPrompt.phase,decision:!!gForPrompt.waitingForChoice||!!gForPrompt.decision,decisionTitle:gForPrompt.decision,actions:gForPrompt.actions,grave:gForPrompt.players?.[roomForPrompt.seat]?.grave,attacks:gForPrompt.actions?.filter(a=>a.kind==='attack').length}):null});
 boardOverviewState=observeBoardOverview(boardOverviewState,gForPrompt?onlineNextOwner():null);const previousTrackSelection=captureBattleTrackSelection(root),tabletopScroll=captureTabletopScroll(root);syncOnlineNumberDraft();const actionContext=onlineActionContext();if(usesDedicatedRoomServer()){const invite='https://duema-deck-lab.netlify.app/?view=online'+(onlineCode?'&room='+encodeURIComponent(onlineCode):'');shell(`${pageHead('オンライン対戦','アカウント同士の対戦は、専用ページで開きます。')}<section class="panel"><h3>対戦用ページを開く</h3><p class="small mt16">Googleアカウントでログインして、ルームを作成・参加できます。専用ページで対応カードの一致を確認します。版が異なる場合は、アプリと対戦サーバーの更新が必要です。</p><p class="small mt16">デッキはアカウント画面で保存し、対戦用ページで同じアカウントへログインして取り込めます。このURLでコンピュータとの手動・自動対戦は利用できます。</p><div class="row wrap gap12 mt24"><a class="btn primary" href="${esc(invite)}" target="_blank" rel="noopener">対戦用ページを開く ↗</a></div></section>`);nextActionDrag.sync(null);return;}const track=$('.online-hand-track'),scroll=track&&!track.hidden?track.scrollLeft:onlineHandScroll;onlineHandScroll=scroll||0;const paymentScroll=$('.online-mana-payment')?$('.online-action-drawer')?.scrollTop:null;const current=onlineDeck();if(current)onlineDeckId=current.id;shell(onlineScreenHTML(onlineState,{nickname:currentNickname(),avatar:activeProfile(),lookupCard:battleCard,friendOpen:!!$('#online-friend')?.open,queue:arena?.state,arenaHTML:arena?.state.open?arenaPanel(arena.state,deckFormat(current),!!current,guidePage):'',user:accountState.user,actionContext,decks:saved.decks.map(displayDeck),selectedDeckId:onlineDeckId,code:onlineCode,selected:onlineSelected,page:onlinePage,art,actionsOpen:onlineActionsOpen,pending:onlinePending,centralCommentary,boardOverview:boardOverviewState,nextActionPrompt:onlineNextActionPrompt,nextPromptEnabled,nextPromptHidden:!nextPromptEnabled||onlineActionsOpen||!!onlineSelected||!!onlinePending,numberValue:onlineNumberDraft.value,handCollapsed:tabletopView?false:onlineHandCollapsed,tabletop:tabletopView,guide:guideView,guideHelp:guideHelpVisible,separateRules:!!friendEdition,valid:d=>!validateFriendDeck(d).length,evolutionCard:c=>!c.hidden&&!c.sealed&&!!c.id&&isEvolution({cardId:c.id,under:c.under}),history:(saved.onlineHistory||[]).filter(x=>x.uid===accountState.user?.uid)}));stopOnlineClocks=bindOnlineClocks(root);const next=$('.online-hand-track');if(next)next.scrollLeft=scroll;const drawer=$('.online-action-drawer');if(drawer&&paymentScroll!=null&&$('.online-mana-payment'))drawer.scrollTop=paymentScroll;manualVisualCleanup=guideView?bindGuideScreen(root,{view:window}):tabletopView?bindTabletopScreen(root,{view:window}):bindFittedBoard($('.online-board'),window);restoreTabletopScroll(root,tabletopScroll);battleTrackCleanup=bindBattleTracks(root,{view:window,previous:previousTrackSelection});const stopFit=manualVisualCleanup,stopCommentary=bindCentralCommentary(root,window),stopResults=bindResultCues(root,onlineResultCues.observe(onlineNextOwner(),gForPrompt?resultSnapshot(gForPrompt.players,roomForPrompt.revision):null),{seat:roomForPrompt?.seat,view:window});const stopOnlineDuel=bindDuelOnline(root,onlineState,{lookup:card,inspect:c=>showCard(c.id,{artId:c.artId}),attack:id=>{if(!onlinePending)onlineMove(id);},valid:()=>view==='online'&&onlineState.room===roomForPrompt&&!dialog.open&&onlineState.connected&&!onlineState.busy,bindAttackArrow,attackOverlayHTML,pending:onlinePending,client:onlineClient});
 manualVisualCleanup=()=>{stopOnlineDuel();stopCommentary();stopResults();stopFit();};nextActionDrag.sync(onlineNextActionPrompt?.owner);}
// Static deployments send room invitations to the dedicated friend-battle server.
function usesDedicatedRoomServer(){
 return location.origin==='https://atsushisora.github.io';
}
async function initOnline(){arena?.visibility();await initAccount();if(usesDedicatedRoomServer())return;ensureOnlineClient().setActive(view==='online'&&!arena?.state.open);}
function ensureOnlineClient(){
 if(!onlineClient)onlineClient=createOnlineClient({getNickname:currentNickname,onNickname:rememberNickname,getAvatar:activeProfile,onUsage:d=>arenaUsage(appLocalStorage(),d),onLobby:checkOnlineLobby,friendSource:friendEdition?()=>({metadata,edition:JSON.parse(friendEdition.textContent)}):null,onCatalogue:cards=>{validateFriendDeck=createDeckValidator(cards);},getToken:()=>accountClient.getIdToken(),watchRoom:(code,onUpdate,onError)=>accountClient.watchOnlineRoom(code,onUpdate,onError),onChange:state=>{const old=onlineState.room;if(state.error&&!onlineState.error)insightCount?.('error','online');linkReviewEvents(old,state.room);onlineState=state;
 if((old?.code!==state.room?.code||state.room?.phase!=='waiting')&&$('#dialog [data-room-qr]')){
  if(dialog.open)closeDialog();
  $('#dialog [data-room-qr]')?.remove();
 }
 if(state.transport?.phase==='repaired'||old?.revision!==state.room?.revision||old?.code!==state.room?.code){onlinePage=0;onlineSelected=null;onlinePending=null;onlineActionsOpen=!!state.room?.game?.decision&&state.room?.game?.actor===state.room?.seat||['finished','expired'].includes(state.room?.phase);}const room=state.room;
 if(onlineOpening(room,old))trackPlayableStart?.(room.code);
 if(room?.phase==='finished'&&room.game&&room.seat>=0){saved.onlineHistory||=[];if(!saved.onlineHistory.some(x=>x.code===room.code&&x.uid===accountState.user?.uid)){if(room.seat===0&&([0,1].includes(room.game.winner)||['draw','mutual-loss'].includes(room.game.outcome?.kind)))insightCount?.('battle',room.arena?.mode==='random'?'random':'friend');
 if([0,1].includes(room.game.winner))insightCount?.('milestone','finish',room.code);
 if(room.game.winner===room.seat)keepCareer({...career,onlineWins:career.onlineWins+1});
 saved.onlineHistory.unshift({code:room.code,...onlineReceipt(room,saved.decks,deckSignature,card,activeProfile()),...(room.arena?{arenaUntil:room.expiresAt}:{}),uid:accountState.user.uid,board:[room.seat,1-room.seat].map(i=>{const p=room.game.players[i];return [p.shieldCount,p.battle.length,p.mana.length,p.deckCount]}),result:outcomeLabel(room.game)||(room.game.winner===room.seat?'勝ち':[0,1].includes(room.game.winner)?'負け':'中断・未決着'),reason:room.game.reason||'',...(room.game.outcome?{outcome:{...room.game.outcome}}:{}),opponent:room.players[1-room.seat].name,turn:room.game.turn,round:displayTurn(room.game),date:new Date().toISOString()});saved.onlineHistory=saved.onlineHistory.slice(0,HISTORY_BACKUP_LIMIT);persist();}}if(view==='online')renderOnline();syncOnlineDialog();syncOnlineResignConfirmation();}});
 onlineClient.setIdentity(accountState.user?.uid);
 return onlineClient;
}
async function onlineMove(index,confirmed=false,number){
 const room=onlineState.room,g=room?.game,a=g?.actions?.find(a=>a.id===Number(index));
 if(view!=='online'||!a||room.phase!=='playing'||g.actor!==room.seat||onlineState.busy||!onlineState.connected)return;
 if(!confirmed&&(a.kind==='attack'||a.kind==='endTurn'&&g.actions.some(a=>a.kind==='attack')||onlineChoiceNeedsReview(room,a))){onlinePending={revision:room.revision,action:clone(a)};onlineActionsOpen=true;render();return;}
 await onlineClient?.move(a.id,number,{code:room.code,revision:room.revision});
}
// Only the two public release identifiers belong in the support link.
function onlineReportLink(edition=friendEdition){
 if(location.origin!=='https://duema-deck-lab.com')return '';
 let rules;
 if(edition)try{rules=JSON.parse(edition.textContent)?.version;}catch{/* keep the form available without an unverified version */}
 const extra=/^\d{1,4}\.\d{1,4}\.\d{1,4}$/.test(rules)?'&rules='+rules:'';
 const href='/contact/#card-report?version='+APP_VERSION+'&scene=friend'+extra;
 return `<a class="card-report-link" href="${esc(href)}" target="_blank" rel="noopener noreferrer">カードの不具合を報告 <span aria-hidden="true">↗</span></a>`;
}
function onlineMenu(){const r=onlineState.room;if(!r?.game)return;const conditions=r.game.externalConditions2750?.length&&r.phase==='playing'?'<button class="btn" data-action="online-conditions">場外の状況を更新</button>':'';showDialog('オンライン対戦メニュー',r.arena?'<p class="small">対戦相手　'+esc(r.players[1-r.seat].name)+'<br>同じアカウントでオンライン対戦から再接続できます。</p>'+arenaTools(r)+onlineReportLink():'<p class="small">ページを閉じても対戦は保存されます。同じアカウントで「進行中の対戦を再開」から戻れます。手札・山札・シールドの中身は相手に送信しません。</p>'+onlineReportLink(),`${!r.arena&&r.canEndIdle?'<button class="btn" data-action="arena-idle">未決着で中断する</button>':''}${conditions}${r.game.actor===r.seat&&r.phase==='playing'?'<button class="btn" data-action="online-all-actions">使える操作を見る</button>':''}<button class="btn" data-action="battle-layout-picker">対戦画面のレイアウト</button>${battleGuideMenuHTML()}${manaOrientationSettingsHTML(manaOrientation)}<button class="btn" data-action="display-settings">画面の色・表示設定</button><button class="btn" data-action="online-log">対戦ログ</button><button class="btn" data-action="online-account">アカウント</button><button class="btn" data-action="online-leave">対戦画面を離れる</button>${r.phase==='playing'&&!r.drawOffer?'<button class="btn" data-action="online-draw-offer" data-code="'+esc(r.code)+'">引き分けを提案する</button>':''}${r.phase==='playing'?'<button class="btn" data-action="online-confirm-resign">投了する</button>':''}<button class="btn primary" data-action="close-dialog">盤面へ戻る</button>`);}

let profileDraft=null,profileSyncUid=null,avatarFilter={};
const nicknames=nicknameCache(appLocalStorage());
let nicknameRequested=null,nicknameTimer=null;
function currentNickname(){return nicknames.get(accountState.user?.uid);}
function rememberNickname(name,uid){
 if(accountState.user?.uid!==uid||!nicknames.set(uid,name))return false;
 nicknameRequested=uid;
 const visible=$('[data-nickname]');
 if(visible)visible.textContent=name;
 const badge=$('[data-online-name]');
 if(badge)badge.textContent=name;
 if(arena?.state.data?.me)arena.state.data.me.name=name;
 return true;
}
async function loadNickname(){
 const uid=accountState.user?.uid;
 if(!uid||nicknameRequested===uid||usesDedicatedRoomServer()||globalThis.navigator?.onLine===false)return;
 nicknameRequested=uid;
 try{await ensureOnlineClient().arena('status',{tab:'rooms'});}
 catch{if(nicknameRequested===uid)nicknameRequested=null;}
}
function editNickname(){
 const uid=accountState.user?.uid,shared=!!uid&&!usesDedicatedRoomServer();
 const note=shared?'次の対戦から相手やフレンドに表示されます。個人情報は入れないでください。':'この端末で使用します。'+(uid?'':'ログイン後のニックネームは別に設定できます。');
 showDialog('ニックネームを変更',`<form id="nickname-form"><label for="nickname">ニックネーム</label>
  <input id="nickname" class="field" type="text" value="${esc(currentNickname())}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="nickname-info nickname-error">
  <p class="small" id="nickname-info">文字・数字・「ー」「・」「_」で2〜12文字。空白は使えません。<br>${note}</p>
  <p id="nickname-error" role="alert"></p><button class="btn primary" type="submit">保存する</button></form>`);
 const form=$('#nickname-form'),input=$('#nickname'),error=$('#nickname-error'),save=form.querySelector('button');
 form.onsubmit=async event=>{
  event.preventDefault();
  if(save.disabled||accountState.user?.uid!==uid)return;
  const name=normalizeNickname(input.value);
  if(!name){error.textContent='使える文字と文字数を確認してください。';input.focus();return;}
  save.disabled=true;input.readOnly=true;save.textContent='保存中…';error.textContent='';
  try{
   if(shared){
    const result=await ensureOnlineClient().arena('rename',{name});
    if(normalizeNickname(result.lobby?.me?.name)!==name)throw Error();
   }else if(!rememberNickname(name,uid))throw Error();
   if(dialog.open&&form.isConnected){closeDialog();toast('ニックネームを保存しました');}
  }catch{
   error.textContent=shared?'保存できませんでした。通信状態を確認してもう一度お試しください。':'この端末で保存するには、ブラウザの保存設定をご確認ください。';
   save.disabled=false;input.readOnly=false;save.textContent='保存する';
  }
 };
}
function renderAccount(){
 const titles=honorsHTML();
 const profile=playerProfileHTML(career,honorFacts(),id=>saved.decks.find(d=>d.id===id)?.name,esc,playtimeValue(),currentNickname());
 shell(accountScreenHTML(accountState,saved,playtimeSnapshot(),profile+titles+honorSyncHTML(accountState)));
 // Skip the extra status read when login is just a step on the way to the lobby.
 clearTimeout(nicknameTimer);
 if(accountState.user?.uid)nicknameTimer=setTimeout(()=>{if(view==='account')void loadNickname();},450);
}
function refreshAvatarChoices(){
 const choices=$('#avatar-choices');
 if(choices&&profileDraft)choices.innerHTML=avatarChoices(profileDraft,avatarFilter);
}
function editProfile(){
 showDialog('プロフィールの見た目',profileOptions(profileDraft,frameProgress(career,honorFacts()),avatarFilter),'<button class="btn primary" data-action="profile-apply">変更を保存</button>');
 const content=$('#dialog .dialog-content');
 if(content)content.scrollTop=0;
}
function confirmHonorSync(){
 if(!accountState.user||accountState.busy)return;
 profileSyncUid=accountState.user.uid;
 showDialog('称号を同期','<p>'+esc(accountState.user.name||'ログイン中のアカウント')+' とこの端末の称号・獲得日をまとめて保存します。デッキ、対戦履歴、プロフィールの見た目は変更しません。</p><p>装備をどちらに合わせますか？ 初回はこの端末の装備が使われます。</p><div class="stack"><button class="btn primary" data-action="honor-transfer" data-id="local">この端末の装備で同期</button><button class="btn" data-action="honor-transfer" data-id="cloud">クラウドの装備で同期</button></div>');
}
async function transferHonors(source){
 const who=profileSyncUid;
 if(!who||who!==accountState.user?.uid||!dialog.open)return;
 profileSyncUid=null;closeDialog();
 try{
  const result=await accountClient.syncHonors(who,mergeHonors(career),source==='cloud');
  if(accountState.user?.uid!==who)return;
  const next=applyHonors(career,result);
  if(keepCareer(next))toast('称号を同期しました');
  if(view==='account')renderAccount();
 }catch{toast('称号を同期できませんでした。ログインと通信を確認して再度お試しください');}
}
async function initAccount(){
 if(!accountClient)accountClient=createAccountClient({registry,onRegistered:id=>trackRegistration?.created(id),onChange:state=>{
  const wasGuest=showGuestDuel(accountState);
  if(view==='home'&&accountState.busy==='login'&&state.user?.uid)toast('ログインしました。デッキは「アカウント」から保存できます。');
  if(state.phase==='signed-in'&&state.user?.uid&&!guestIntroDone){
   guestIntroDone=true;
   try{appLocalStorage()?.setItem(guestIntroKey,'1');}catch{/* Keep hidden for this session. */}
  }
  const guestDuelChanged=wasGuest!==showGuestDuel(state);
  const loginChanged=view==='home'&&!guestIntroDone&&
   (accountState.phase!==state.phase||accountState.busy!==state.busy||accountState.error!==state.error);
  if(accountState.user?.uid!==state.user?.uid){
   playtime?.flush();onlineActionScope=null;
   nicknameRequested=null;
   if(accountDialog||onlineDialog||onlineResignConfirmation||profileSyncUid||dialog.open&&$('#nickname-form'))closeDialog();
   profileSyncUid=null;
  }
  const saveChanged=view==='home'&&firstDeckSave(accountState)!==firstDeckSave(state);
  accountState=state;
  syncMaster?.();
  playtimeSync?.setUser(state.user?.uid);
  if(arena&&arena.state.entryDeck?.owner!==state.user?.uid)arena.state.entryDeck=null;
  arena?.reset(state.user?.uid);
  onlineClient?.setIdentity(state.user?.uid);
  if(view==='online')renderOnline();
  if(view==='account')renderAccount();
  else if(guestDuelChanged&&view==='manual'&&battle?.trial)renderManual();
  else if(saveChanged||loginChanged||['decks','deck','editor'].includes(view)||(guestDuelChanged&&['home','duel'].includes(view)))render();
  else{
   const label=$('[data-account-label]');
   if(label)label.textContent=currentNickname()||'アカウント';
  }
 }});
 await accountClient.init();
}
function confirmAccountSave(){
 const preview=accountClient.prepareSave(saved);accountImportPreview=null;accountDialog={kind:'save',uid:preview.uid};
 showDialog('アカウントにデッキを保存',`<p class="small">${esc(accountState.user.name)} の保存内容を、この端末のマイデッキ ${preview.snapshot.decks.length}件・相手デッキ ${preview.snapshot.friends.length}件で${preview.cloud?'更新':'作成'}します。</p>${preview.cloud?`<p class="small mt16">現在のクラウド保存：マイデッキ ${preview.cloud.snapshot.decks.length}件・相手デッキ ${preview.cloud.snapshot.friends.length}件。別の端末にある変更を残す場合は、先に「取り込む」を使ってください。</p>`:''}<p class="small mt16">対戦履歴と写真は送信しません。この端末のデッキも残ります。</p>`,'<button class="btn" data-action="close-dialog">キャンセル</button><button class="btn primary" data-action="account-confirm-save">アカウントに保存する</button>');
}
function accountImportBase(){return JSON.stringify([saved.decks,saved.friends]);}
function previewAccountImport(){
 const remote=accountClient.getSnapshot();
 const {report}=mergeAccountSnapshot(saved,remote.snapshot,registry);
 accountImportPreview={...remote,localDecks:accountImportBase()};
 accountDialog={kind:'import',uid:remote.uid};
 const deckNames=(groups)=>Object.entries(groups).flatMap(([zone,names])=>names.map(name=>
  `<li>${zone==='decks'?'マイデッキ':'相手デッキ'} · ${esc(name)}</li>`)).join('');
 const updates=deckNames(report.updated),conflicts=deckNames(report.conflicts);
 showDialog('保存したデッキを取り込む',
  `<p>追加するデッキ：マイデッキ ${report.decks}件・相手デッキ ${report.friends}件</p>
   ${updates?`<p class="mt16">同名の次のデッキは、アカウントに保存した構成で上書きします。変更前の構成は保存履歴から戻せます。</p><ul>${updates}</ul>`:''}
   ${conflicts?`<p class="mt16">次の名前は、この端末またはアカウントに同名デッキが複数あるため、更新の対象外です。</p><ul>${conflicts}</ul>`:''}
   ${report.duplicates?`<p class="small mt16">名前と構成が同じ ${report.duplicates}件は重複を省きます。</p>`:''}`,
  '<button class="btn" data-action="close-dialog">キャンセル</button><button class="btn primary" data-action="account-confirm-import">この内容で取り込む</button>');
}
function showDeckDeletion(){
 deckDeletion={selected:new Set(),confirmed:null};
 const decks=[...saved.decks].sort((a,b)=>a.name.localeCompare(b.name,'ja')||String(b.updated||b.created||'').localeCompare(String(a.updated||a.created||'')));
 const nameCounts=new Map();
 for(const deck of decks)nameCounts.set(deck.name,(nameCounts.get(deck.name)||0)+1);
 const rows=decks.map(d=>{
  const updated=[d.updated,d.created].find(value=>Number.isFinite(Date.parse(value)));
  const cardRows=rows=>(rows||[]).map(r=>`<li>${esc(card(r.id)?.name||r.id)} ×${r.count}</li>`).join('');
  return `<div><label class="opponent-choice"${deckMat(d)}>
   <input type="checkbox" data-delete-deck-id="${esc(d.id)}">
   <span class="grow"><strong>${esc(d.name)}</strong><br>
   <small>${formatLabel(deckFormat(d))} · ${sum(d)}枚${updated?` · ${esc(date(updated))}`:''}${d.id===saved.selected?' · 使用中':''}</small>
   <br><small>${esc(d.cards.slice(0,3).map(r=>`${card(r.id)?.name||r.id} ×${r.count}`).join(' / '))}</small></span>
  </label>
  ${nameCounts.get(d.name)>1?`<details class="small mt8"><summary>カード構成を確認</summary><ul>${cardRows(d.cards)}</ul>${extraDeckKeys.filter(key=>d[key]?.length).map(key=>`<strong>${esc(EXTRA_DECK_ZONES[key].label)}</strong><ul>${cardRows(d[key])}</ul>`).join('')}</details>`:''}</div>`;
 }).join('');
 showDialog('削除するデッキを選択',`<div class="stack">${rows}</div>`,
  '<button class="btn" data-action="close-dialog">キャンセル</button><button class="btn danger" id="review-deck-deletion" data-action="review-deck-deletion" disabled>0件を選択中</button>');
}
function reviewDeckDeletion(){
 if(!deckDeletion)return;
 const rows=saved.decks.filter(d=>deckDeletion.selected.has(d.id));
 if(!rows.length)return;
 deckDeletion.confirmed=new Set(rows.map(d=>d.id));
 showDialog(`${rows.length}件のデッキを削除しますか？`,
  `<ul>${rows.map(d=>`<li>${esc(d.name)}</li>`).join('')}</ul><p class="small mt16">この端末のマイデッキと、そのデッキの保存履歴を削除します。対戦履歴は残ります。</p>`,
  '<button class="btn" data-action="close-dialog">キャンセル</button><button class="btn danger" data-action="confirm-deck-deletion">削除する</button>');
}
function deleteLocalDecks(ids){
 const rows=saved.decks.filter(d=>ids.has(d.id));
 if(!rows.length)return;
 let next=saved;
 for(const deck of rows)next=forgetDeckRevisions(next,'mine',deck.id);
 next.decks=next.decks.filter(d=>!ids.has(d.id));
 if(ids.has(next.selected))next.selected=next.decks[0]?.id||null;
 if(!commitDeckSnapshot(next,'削除を保存できませんでした。デッキは残っています'))return;
 closeDialog();
 render();
 toast(`デッキを${rows.length}件削除しました`);
}
function showResultDetail(run,index){const r=run.results[index];showDialog(deckTitle(r.opponent),`<div class="win-number" style="font-size:54px">${pct(r.stats.rate)}<span>%</span></div>${resultBar(r.stats)}<h3 class="mt24">実際の対戦記録</h3><p class="small mt8">代表的な勝ち・負けの対戦を最大8戦保存しています。</p>${r.samples.map((s,i)=>`<button class="opponent mt8" data-action="open-sample" data-run="${run.id}" data-result="${index}" data-sample="${i}"><span class="badge ${s.winner===0?'green':''}">${s.winner===0?'勝ち':s.winner===1?'負け':outcomeLabel(s)||'未決着'}</span><div class="grow"><h3>${s.first===0?'先攻':'後攻'} · ${displayTurn(s)}ターン</h3><p>${esc(s.reason)}</p></div>${icon('chevron',15)}</button>`).join('')}`);}
// A guide tab can hand a public card ID to the original editor. No deck data leaves it.
if(typeof BroadcastChannel!=='undefined'&&globalThis.crypto?.randomUUID){
 const bridge=new BroadcastChannel('decklab.editor.v1'),editor=crypto.randomUUID();
 let offered=null;
 bridge.onmessage=({data})=>{
  if(!edit||view!=='editor'||battle||running||!data||typeof data.request!=='string')return;
  if(data.probe){offered=data.request;bridge.postMessage({request:offered,editor});return}
  if(data.editor!==editor||data.request!==offered||typeof data.id!=='string')return;
  offered=null;
  if(dialog.open)closeDialog();
  guideCandidate(registry.get(data.id),typeof data.print==='string'?data.print:undefined);
 };
}
document.addEventListener('click',async event=>{
 const el=event.target.closest('[data-action]');if(!el||el.disabled)return;const action=el.dataset.action,id=el.dataset.id;
 if(el.isConnected===false&&(action.startsWith('manual-')||action==='battle-step'))return;
 if(['manual-cancel-payment','manual-confirm-end','manual-cancel-end','manual-cancel-choice','manual-cancel-attack','manual-confirm-attack','manual-clear-hand','manual-clear-attacker'].includes(action)){
  if(!battle||view!=='manual'||battle.spectator)return;
  if(el.dataset.context!==undefined&&el.dataset.context!==manualModel(battle.state,manualUI).context)return;
  if(action==='manual-cancel-choice'&&(!manualUI.choiceReview||el.dataset.review!==undefined&&el.dataset.review!==manualUI.choiceReview.token))return;
  if(action.endsWith('-end')&&(manualUI.confirm==null||el.dataset.review!==undefined&&el.dataset.review!==manualUI.endReviewToken))return;
  if(action.endsWith('-attack')&&(!manualUI.attackChoice||el.dataset.review!==undefined&&el.dataset.review!==manualUI.attackReviewToken))return;
 }
 if(['arena-quick-join','arena-switch-format','online-random','online-rematch','online-create','online-join','online-cancel','online-move','online-primary','online-number-submit','online-pay-mana','online-confirm-move','online-condition-update'].includes(action)&&!onlineActionContextMatches(el))return;
 const d=allDecks().find(x=>x.id===id),r=saved.history.find(x=>x.id===id),a=Number(el.dataset.index);
 try{
 if(el.classList?.contains('site-back')&&goOneBack())return;
 if(action==='nav'&&el.dataset.view!=='online'&&leaveOnlineBlocked())return;
 if(action==='nav'&&view==='challenge'&&!legendStages&&el.dataset.view==='challenge'){legendStages=true;render();return;}
 if(action==='quick-play'){if(showGuestDuel(accountState))instantMatch();return;}
 if(action==='share-simulation'&&view==='analysis'&&activeRun){
  const fields=simulationFields(activeRun.stats);
  if(fields)shareGraphic(fields,'#start=auto');
  return;
 }
 if(action==='share-legend'){
  if(view==='challenge'&&allLegendsCleared())shareGraphic({label:'レジェンドデュエル',score:'制覇',caption:'全シリーズ・全員撃破'},'#start=legend');
  return;
 }
 if(action==='share-result'||action==='share-best'){shareScore(action==='share-best');return;}
 if(action==='share-player'&&view==='account'){
  const portrait=playerCard(career,honorFacts(),currentNickname());
  const source=portrait.profile.creature&&document.querySelector('.lab-id .avatar-crop img');
  if(source){
   const image=new Image();
   image.crossOrigin='anonymous';image.referrerPolicy='no-referrer';
   image.src=source.currentSrc||source.src;
   try{
    await Promise.race([image.decode(),new Promise(resolve=>setTimeout(resolve,1800))]);
    if(image.complete&&image.naturalWidth)portrait.image=image;
   }catch{/* A cross-origin image may not permit canvas export. */}
   if(view!=='account'||!source.isConnected||dialog.open||portrait.fields.score!==(currentNickname()||'プレイヤー'))return;
  }
  shareGraphic(portrait.fields,'#quick-cpu',portrait);return;
 }
 if(action==='nickname-edit'){editNickname();}
 else if(action==='profile-edit'){avatarFilter={};profileDraft=activeProfile();editProfile();}
 else if(action==='profile-reset'&&profileDraft){avatarFilter={};profileDraft=cleanProfile();editProfile();}
 else if(action==='profile-section'&&profileDraft){avatarFilter.section=id;editProfile();}
 else if(action==='profile-page'&&profileDraft){avatarFilter.page=Number(id);refreshAvatarChoices();}
 else if(action==='profile-style'&&profileDraft){
  const kind=el.dataset.kind,progress=frameProgress(career,honorFacts());
  if(kind==='frame'&&progress.unlocked.has(id))profileDraft.frame=id;
  if(kind==='icon')profileDraft=cleanProfile({icon:id,frame:profileDraft.frame});
  if(kind==='creature'&&profileDraft.creature!==id){
   const next=availableProfile({creature:id,frame:profileDraft.frame},progress);
   if(next.creature)profileDraft=next;
  }
  editProfile();
 }
 else if(action==='conquest-page')await showConquest(id,a);
 else if(action==='conquest-play'&&view==='offline'&&dialog.open){
  const row=conquestEntries().find(r=>r.id===id);
  if(row&&characterAvailable(row.deck)){
   if(row.deck.hero){closeDialog();startHeroChallenge(row.deck.id);}
   else libraryUse(row,'offline-play');
  }
 }
 else if(action==='profile-apply'&&profileDraft){keepCareer({...career,profile:availableProfile(profileDraft,frameProgress(career,honorFacts()))});profileDraft=null;closeDialog();renderAccount();}
 else if(action==='honor-sync'&&view==='account')confirmHonorSync();
 else if(action==='honor-transfer')await transferHonors(id);
 else if(['honor-equip','honor-filter','honor-page'].includes(action))refreshHonors(el.closest('[data-honor-panel]'),action,id,a);
 else if(action==='lab-rank')rankMenu();
 else if(action==='lab-rank-start')startRanked();
 else if(action==='lab-organize')organizeDecks();
 else if(action==='lab-file'&&d)fileDeck(d);
 else if(action==='lab-move')reorderLocal(id,el.dataset.to);
 else if(action==='lab-pick-folder')$('#lab-folder-name').value=el.dataset.folder;
 else if(action==='lab-save-folder'&&d){
  const folders={...career.folders,[id]:$('#lab-folder-name').value.trim().slice(0,24)};
  if(!folders[id])delete folders[id];
  keepCareer({...career,folders});folderFilter='';renderDecks();organizeDecks();
 }
 else if(action==='recent-battle')recentBattle(id);
 else if(action==='lab-again')labAgain();
 else if(action==='library-history')showDialog('更新履歴',libraryHistory());
 else if(action.startsWith('library-'))await libraryAction(action,id);
 else if(action.startsWith('offline-')||action.startsWith('endurance-'))await offlineAction(action,id);
 else if(action.startsWith('arena-'))await arenaAction(action.slice(6),el.dataset.arg||'',el.dataset.id||'');
 else if(action==='close-dialog')closeDialog();
 else if(action==='install-help')showDialog('ホーム画面に追加',homeInstall.guide());
 else if(action==='install-start'){
  const result=await homeInstall.start();
  if(result==='guide'&&el.isConnected)showDialog('ホーム画面に追加',homeInstall.guide());
  if(result==='accepted'&&dialog.open&&dialog.contains(el))closeDialog();
 }
 else if(action==='install-hide'||action==='install-show'){
  const hide=action==='install-hide',persisted=homeInstall.setHidden(hide);
  if(dialog.open)closeDialog();
  toast((hide?'案内を非表示にしました。メニューから確認できます。':'トップの案内を再表示しました。')+(persisted?'':'この画面でのみ有効です。'));
 }
 else if(action==='deck-backup')backupDecks();
 else if(action==='deck-restore')$('#deck-restore-file').click();
 else if(action==='lab-target'&&!edit){
  const selected=saved.decks.find(x=>x.id===el.dataset.deck);
  if(el.dataset.deck&&!selected)return;
  closeDialog();startEdit(selected,{tab:'deck'});if(edit)guideCandidate(registry.get(id),el.dataset.print);
 }
 else if(action==='lab-apply'&&edit){
  const c=registry.get(id),out=$('#lab-out')?.value;
  if(!c||c.id!==id||c.deckSelectionError||extraDeckZone(c)||c.ritual||(edit.cards.find(x=>x.id===id)?.count||0)>=maxCopies(c))return;
  if(!out&&sum(edit)>=requiredMainDeckSize(edit,card)){toast('抜くカードを選んでください');return}
  const rows=changedRows(edit.cards,id,out);
  const next={...edit,cards:rows};
  if(sum(next)>requiredMainDeckSize(next,card)){toast('デッキの枚数を調整してください');return}
  const added=setDeckArt(next,id,rows.find(r=>r.id===id).count-1,cardPrinting(id,el.dataset.print)?.id||id);
  rememberEdit();edit=added;editTab='deck';closeDialog();refreshEditor();flushEditorDraft();toast(c.name+'を追加しました');
 }
 else if(action==='lab-run'){
  const target=edit||saved.decks.find(x=>x.id===id);
  if(target)await compareMeta(target,edit?saved.decks.find(x=>x.id===edit.id):deckRevisions(saved,'mine',id)[0]?.deck);
 }
 else if(action==='deck-diagnosis'||action==='run-diagnosis'){
  const target=action==='deck-diagnosis'?d:activeRun?.deck;
  if(!target)return;
  showDialog('デッキ診断',`<h2>${esc(target.name)}</h2>`+riskHTML(target,card)+pairHTML(target,saved,registry,esc),saved.decks.includes(target)?`<button class="btn" data-action="lab-run" data-id="${esc(target.id)}">環境別CPUテスト</button>`:'');
 }
 else if(action==='deck-png'&&d){
  if(view!=='deck'||deckViewId!==d.id)return;
  shareDeck(d,true);
 }
 else if(action==='weekly-cpu'){try{await weeklyCPU(id)}catch{toast('環境デッキを読み込めません。通信を確認してもう一度お試しください')}}
 else if(action==='app-menu')showAppMenu();
 else if(action==='release-notes')showReleaseNotes();
 else if(action==='release-notes-seen'){saved.seenRelease=APP_VERSION;persist();closeDialog();render();}
 else if(action==='release-notes-dismiss'){saved.seenRelease=APP_VERSION;persist();render();}
 else if(action==='last-match')showLastMatch();
 else if(action==='delete-last-match'){delete saved.lastMatch;persist();render();if(storageOK)toast('前回の対戦条件を削除しました');}
 else if(action==='strongest-build'){stopStrongestWorker();const d=myDeck();if(d){saved.strongestCPUBuilds=(saved.strongestCPUBuilds||[]).filter(x=>x.key!==strongestDeckKey(d));strongestJob=null;}render();}
 else if(action==='strongest-cancel'){stopStrongestWorker();if(strongestJob)strongestJob.status='cancelled';render();}
 else if(action==='cpu-level'&&view==='strongest'){expertMode=id==='expert';try{appLocalStorage()?.setItem('lab.cpuLevel',id);}catch{}renderStrongestCPU();}
 else if(action==='strongest-start')startStrongestBattle();
 else if(action==='strongest-deck')showStrongestDeck();
 else if(action==='strongest-rematch')rematchStrongestBattle();
 else if(action==='strongest-setup'){closeDialog();view='strongest';render();}
 else if(action==='prepare-last-match')prepareLastMatch();
 else if(action==='filter-deck-tag'){homeTag=el.dataset.tag||'';homeQuery='';view='decks';render();}
 else if(action==='manual-log-card')openLogCard(id,Number(el.dataset.logIndex));
 else if(action==='manual-log-return')returnToManualLog();
 else if(action==='deck-playmat-settings')await showDeckPlaymatSettings();
 else if(action==='display-settings')showDisplaySettings();
 else if(action==='display-settings-done'){closeDialog();render();}
 else if(action==='details-retry'){detailsError=null;render();}
 else if(action==='set-deck-format')selectFormatOption('deck-format',el.dataset.format);
 else if(action==='set-match-format')selectFormatOption('match-format',el.dataset.format);
 else if(action==='resume-editor-draft')resumeEditorDraft();
 else if(action==='draft-start-new'){const next=pendingEditorStart;if(next&&clearEditorDraft(appLocalStorage())){pendingEditorStart=null;closeDialog();startEdit(next.d,next.options);}else toast('下書きを削除できませんでした');}
 else if(action==='leave-edit-draft'){if(!flushEditorDraft())return;edit=null;editRole='mine';view=el.dataset.view;closeDialog();render();if(view==='account')void initAccount();}
 else if(action==='battle-report-card'){reportCardId=id;showBattleReport(el.dataset.artId);}
 else if(action==='prepare-match')prepareMatch(el.dataset.mode);
 else if(action==='opponent-saved')showSavedOpponentPicker();
 else if(action==='tournament-open')await openLocalTournament();
 else if(action==='tournament-new')await showTournamentSetup();
 else if(action==='tournament-delete')showTournamentDelete(id);
 else if(action==='tournament-confirm-delete')deleteLocalTournament(id);
 else if(action==='tournament-create')createTournamentFromForm();
 else if(action==='tournament-pick-slot')showTournamentDeckPicker(Number(el.dataset.slot));
 else if(action==='tournament-pick-deck')selectTournamentSlot(el.dataset.key);
 else if(action==='tournament-slot-random')selectTournamentSlot(null);
 else if(action==='tournament-picker-back'){tournamentPickerSlot=null;renderTournamentSetup();}
 else if(action==='tournament-all-random')randomizeAllTournamentSlots();
 else if(action==='tournament-manual-slots')showManualTournamentSlots();
 else if(action==='tournament-random-slots')resetTournamentSlots();
 else if(action==='tournament-next')advanceLocalTournament();
 else if(action==='tournament-stop')stopTournamentWorker();
 else if(action==='tournament-watch')startTournamentSpectatorMatch(el.dataset.id,el.dataset.match);
 else if(action==='tournament-watch-next')watchNextTournamentMatch();
 else if(action==='tournament-auto-watch')toggleTournamentAutoWatch();
 else if(action==='tournament-return')returnToTournament();
 else if(action==='manual-random-opponent')await randomBattleAfterResult();
 else if(action==='hero-start'||action==='hero-expert')startHeroChallenge(id,action==='hero-expert');
 else if(action==='legend-exhibition'&&view==='challenge'){
  const pool=legendRematchPool();
  if(!myDeck()||!pool.length)return toast('使用するデッキとクリア状況を確認してください');
  const choice=pool[randomSeed()%pool.length];
  startHeroChallenge(choice.id,true);
 }
 else if(action==='challenge-tab'){if(CHARACTER_ERAS.some(e=>e.id===el.dataset.group)){challengeGroup=el.dataset.group;legendStages=false;render();window.scrollTo(0,0);}}
 else if(action==='hero-deck')showLegendDeck(id);
 else if(action==='nav'){
  if(el.dataset.view==='analysis')readingRun=false;
  if(view==='editor'&&edit){showDialog('編集を終了しますか？','<p class="small">保存していない変更は、下書きをこの端末に残して移動できます。保存済みのデッキは変更しません。</p>',`<button class="btn" data-action="close-dialog">編集を続ける</button><button class="btn primary" data-action="leave-edit-draft" data-view="${el.dataset.view}">下書きを残して移動</button><button class="btn" data-action="discard-edit" data-view="${el.dataset.view}">破棄して移動</button>`);return;}
  closeDialog();view=el.dataset.view;if(view==='challenge'){
   const next=unfinishedEra();
   legendStages=!next||el.dataset.era!==next.era.id;
   if(!legendStages)challengeGroup=next.era.id;
   try{await loadChallengeDecks();}catch(e){toast(e.message);view='battle';}}onlineClient?.setActive(view==='online'&&!arena?.state.open);if(view==='online')void initOnline();if(view==='account')void initAccount();clearInterval(replayTimer);replayTimer=null;clearTimeout(battleTimer);aiPlayback?.suspend();render();if(view==='manual')scheduleAI();window.scrollTo(0,0);
 }
 else if(action==='discard-edit'){clearTimeout(draftTimer);clearEditorDraft(appLocalStorage());draftBaseline='';edit=null;editRole='mine';photo=null;comparisonId=null;view=el.dataset.view;if(view==='account')void initAccount();closeDialog();render();}
 else if(action==='online-rematch'){
  const r=onlineState.room,d=onlineDeck();
  if(r?.phase!=='finished'||r.arena||!onlineState.connected||onlineState.busy)return;
  if(r.privateRematch){await arenaAction('rematch',r.code);return;}
  if(!d){toast('対戦できるデッキを選び直してください');return}
  await createOnlineRoom(d.id);
 }
 else if(action==='online-random'){
  if(!onlineClient||onlineState.busy||onlineState.room?.game||onlineState.room?.phase==='waiting'||arena?.state.open||!onlineDeck())return;
  await arenaAction('random','');
 }
 else if(action==='online-create'){await createOnlineRoom(el.dataset.rematch);}
 else if(action==='online-join'){
  const code=inviteRoom($('#online-code')?.value??onlineCode,location.origin,location.pathname);
  if(!code){toast('16文字のルームコードか、このサイトの招待リンクを入力してください');return;}
  onlineCode=code;const d=onlineDeck(),who=accountState.user?.uid;if(d){const room=await onlineClient?.join(onlineCode,d);await rememberOnlinePlaymat(room,d,who);}}
 else if(action==='online-refresh'){
  if(arena?.state.open)await arena.update();
  else await onlineClient?.refresh();
 }
 else if(action==='online-cancel'){await onlineClient?.cancel();}
 else if(action==='online-qr'){
  const r=onlineState.room;
  if(!onlineActionContextMatches(el)||r?.phase!=='waiting'||r.seat!==0)return;
  const link=location.origin+location.pathname+'?view=online&room='+encodeURIComponent(r.code);
  const svg=await (await import('./deck-qr.js?v=0.722.141')).roomQR(link);
  if(onlineActionContextMatches(el)&&onlineState.room?.phase==='waiting')
   showDialog('QRコードで参加',`<div class="deck-qr-box" data-room-qr>${svg}</div><p>友達のスマホのカメラで読み取ってください。参加にはGoogleログインが必要です。</p>`);
 }
 else if(action==='online-line'||action==='online-share'){
  if(onlineState.busy||!onlineActionContextMatches(el))return;
  const room=onlineState.room;
  if(!room||room.phase!=='waiting'||room.seat!==0)return;
  if(!/^[A-F0-9]{16}$/.test(room.code))return;
  const url=location.origin+location.pathname+'?view=online&room='+encodeURIComponent(room.code);
  if(action==='online-line'){
   const invite=lineIntent('デュエマデッキラボで対戦しよう！このリンクを開き、Googleでログインして「このデッキで参加」を押してね。',url);
   window.open(invite,'_blank','noopener,noreferrer');
   return;
  }
  if(navigator.share){
   try{await navigator.share({title:'デュエマデッキラボ',text:'このルームで対戦しよう！',url});return}
   catch(e){if(e.name==='AbortError')return}
  }
  try{await navigator.clipboard.writeText(url);toast('招待リンクをコピーしました')}
  catch{showDialog('招待リンク',`<div class="link-box">${esc(url)}</div>`)}
 }
 else if(action==='online-copy-code'||action==='online-copy-link'){if(!onlineActionContextMatches(el)||onlineState.room?.phase!=='waiting'||onlineState.room.seat!==0)return;const code=onlineState.room.code;if(code){const text=action==='online-copy-code'?code:location.origin+location.pathname+'?view=online&room='+code;try{await navigator.clipboard.writeText(text);toast('コピーしました');}catch{showDialog('招待コード',`<div class="link-box">${esc(text)}</div><p class="small">長押ししてコピーしてください。</p>`);}}}
 else if(action==='manual-next-step'||action==='manual-next-attacker'){
  if(!manualNextPromptMatches(el)||!manualUI.nextActionMenu||battle.state.decision)return;
  const s=battle.state,actions=getLegalActions(s);
  if(action==='manual-next-step'){const kind=s.phase==='charge'?'skipCharge':s.phase==='main'?'toAttack':'endTurn',move=actions.find(x=>x.id===a&&x.player===0&&x.kind===kind);if(move)await humanAction(move.id);}
  else if(actions.some(a=>a.kind==='attack'&&a.player===0&&a.uid===el.dataset.uid)){const only=singleAttack(actions,el.dataset.uid);if(only){await humanAction(only.id);return;}manualUI.attacker=el.dataset.uid;manualUI.nextActionMenu=false;manualUI.attackChoice=null;manualUI.confirm=null;manualUI.panelMinimized=false;manualUI.mobilePanel='closed';selectedHand=null;render();}
 }
 else if(action==='manual-next-all'){if(!battle||view!=='manual'||el.dataset.context!==manualModel(battle.state,manualUI).context)return;manualUI.nextActionMenu=false;manualUI.mobilePanel='actions';manualUI.panelMinimized=false;render();}
 else if(action==='manual-next-restore'){
  if(!nextPromptEnabled||!manualNextPromptMatches(el))return;
  manualNextActionPrompt={...manualNextActionPrompt,open:true,token:uid()};
  if(boardOverviewState?.active)boardOverviewState={...boardOverviewState,active:false,token:uid()};
  render();document.querySelector('.battle-next-action .primary')?.focus({preventScroll:true});
 }
 else if(action==='online-next-restore'){
  if(!nextPromptEnabled||!onlineNextPromptMatches(el)||!onlineActionContextMatches(el)||onlineState.busy||!onlineState.connected)return;
  onlineNextActionPrompt={...onlineNextActionPrompt,open:true,token:uid()};
  if(boardOverviewState?.active)boardOverviewState={...boardOverviewState,active:false,token:uid()};
  render();document.querySelector('.battle-next-action .primary')?.focus({preventScroll:true});
 }
 else if(action==='manual-quick-hand'||action==='manual-next-phase'){
  if(!manualNextPromptMatches(el)||battle.spectator||manualUI.choiceReview||manualUI.confirm!=null||manualUI.attackChoice)return;
  const s=battle.state,actions=getLegalActions(s);
  if(gameFinished(s)||s.decision||actions[0]?.player!==0)return;
  if(action==='manual-next-phase'){
   if(!nextPromptEnabled||!manualNextActionPrompt.open||manualUI.nextPromptHidden||((manualNextActionPrompt.model.stepIndex!==a||solePhaseMove(s.phase,actions)?.id!==a)&&(manualNextActionPrompt.model.skipIndex!==a||(optionalChargePass(s.phase,actions)??mainPass(s.phase,actions))?.id!==a)))return;
  }else{
   const x=s.players[0].hand.find(c=>c.uid===el.dataset.uid);
   if(!x||beginnerModel(battle)||quickHandMove(s.phase,actions,x.uid,battleCard(x))?.id!==a)return;
  }
  await humanAction(a);
 }
 else if(action==='online-quick-hand'||action==='online-next-phase'){
  if(!onlineNextPromptMatches(el)||!onlineActionContextMatches(el)||onlinePending)return;
  const room=onlineState.room,g=room.game;
  if(!g||g.decision||g.waitingForChoice||g.manaPayment||g.selectionProgress||g.numberChoice)return;
  if(action==='online-next-phase'){
   if(!nextPromptEnabled||!onlineNextActionPrompt.open||onlineActionsOpen||onlineSelected||((onlineNextActionPrompt.model.stepIndex!==a||solePhaseMove(g.phase,g.actions)?.id!==a)&&(onlineNextActionPrompt.model.skipIndex!==a||(optionalChargePass(g.phase,g.actions)??mainPass(g.phase,g.actions))?.id!==a)))return;
  }else{
   const x=g.players[room.seat].hand.find(c=>c.uid===el.dataset.uid);
   if(!x||quickHandMove(g.phase,g.actions,x.uid,battleCard(x.id))?.id!==a)return;
  }
  await onlineMove(a);
 }
 else if(action==='manual-next-pass'){
  if(!nextPromptEnabled||!manualNextPromptMatches(el)||!manualNextActionPrompt.open||manualUI.nextPromptHidden||manualNextActionPrompt.model?.passIndex!==a)return;
  const s=battle.state;
  if(battle.spectator||s.phase!=='attack'||!s.decision||beginnerModel(battle)?.complete)return;
  const pass=soleDefensePass(getLegalActions(s));
  if(pass?.player===0&&pass.id===a)await humanAction(a);
 }
 else if(action==='online-next-pass'){
  if(!nextPromptEnabled||!onlineNextPromptMatches(el)||!onlineActionContextMatches(el)||!onlineNextActionPrompt.open||onlineNextActionPrompt.model?.passIndex!==a||onlinePending||onlineActionsOpen)return;
  const g=onlineState.room.game;
  if(g?.phase!=='attack'||!g.waitingForChoice||g.manaPayment||g.selectionProgress||g.numberChoice||soleDefensePass(g.actions)?.id!==a)return;
  await onlineMove(a);
 }
 else if(action==='manual-next-end'){
  if(!nextPromptEnabled||!manualNextPromptMatches(el)||!manualNextActionPrompt.open||manualNextActionPrompt.model.endIndex!==a)return;
  const s=battle.state;
  if(s.phase!=='attack'||s.decision||battle.spectator||soleTurnEnd(getLegalActions(s))!==a)return;
  await humanAction(a);
 }
 else if(action==='online-next-end'){
  if(!nextPromptEnabled||!onlineNextPromptMatches(el)||!onlineActionContextMatches(el)||!onlineNextActionPrompt.open||onlineNextActionPrompt.model.endIndex!==a)return;
  const g=onlineState.room.game;
  if(g?.phase!=='attack'||g.decision||g.waitingForChoice||g.manaPayment||g.selectionProgress||soleTurnEnd(g.actions)!==a)return;
  await onlineMove(a);
 }
 else if(action==='manual-next-open'||action==='manual-next-board'){
  if(!nextPromptEnabled||!manualNextPromptMatches(el))return;
  manualNextActionPrompt=consumeNextActionPrompt(manualNextActionPrompt);
  manualUI.panelMinimized=false;manualUI.mobilePanel=action==='manual-next-open'?'actions':'closed';manualUI.nextActionMenu=action==='manual-next-open'&&!battle.state.decision;
  render();if(el.hasAttribute?.('data-next-header'))document.querySelector('.battle-next-action [data-next-compact-button]')?.focus({preventScroll:true});
 }
 else if(action==='online-next-open'||action==='online-next-board'){
  if(!nextPromptEnabled||!onlineNextPromptMatches(el)||!onlineActionContextMatches(el)||action==='online-next-open'&&(onlineState.busy||!onlineState.connected))return;
  onlineNextActionPrompt=consumeNextActionPrompt(onlineNextActionPrompt);onlineActionsOpen=action==='online-next-open';onlineSelected=null;onlinePending=null;onlinePage=0;render();if(el.hasAttribute?.('data-next-header'))document.querySelector('.battle-next-action [data-next-compact-button]')?.focus({preventScroll:true});
 }
 else if(action==='online-card'){const r=onlineState.room,target=onlineBoardAttack(r,onlineSelected,el.dataset.uid);if(target){await onlineMove(target.id);}else{onlinePending=null;onlineSelected=onlineSelected===el.dataset.uid?null:el.dataset.uid;const g=r?.game,attacker=r?.phase==='playing'&&g?.actor===r.seat&&!g.waitingForChoice&&!g.decision&&g.phase==='attack'&&g.players[r.seat].battle.some(x=>x.uid===onlineSelected)&&g.actions.some(a=>a.kind==='attack'&&a.uid===onlineSelected);const only=attacker&&singleAttack(g.actions,onlineSelected);onlineActionsOpen=!attacker;onlinePage=0;if(only&&!onlineState.busy&&onlineState.connected)await onlineMove(only.id);else render();}}
 else if(action==='online-actions-close'){
  const game=onlineState.room?.game;
  if(onlineActionsOpen&&game&&!game.decision&&!game.waitingForChoice&&!game.manaPayment&&!game.selectionProgress){onlineSelected=null;onlinePending=null;onlinePage=0;}
  onlineActionsOpen=false;render();
 }
 else if(action==='online-pick-card'&&['mana','grave','extra','abyss'].includes(el.dataset.zone)&&!onlineState.room?.game?.waitingForChoice){if(showOnlineDialog('use',{player:Number(el.dataset.player),zone:el.dataset.zone,cardUid:el.dataset.uid}))return;}
 else if(action==='online-pick-card'){closeDialog();onlinePending=null;onlineSelected=el.dataset.uid;onlineActionsOpen=true;onlinePage=0;render();}
 else if(action==='online-field')showOnlineDialog('field',{player:Number(el.dataset.player)});
 else if(action==='online-actions-toggle'){onlineActionsOpen=!onlineActionsOpen;render();}
 else if(action==='online-all-actions'){closeDialog();onlinePending=null;onlineActionsOpen=true;onlineSelected=null;onlinePage=0;render();}
 else if(action==='online-page'){onlinePage=Math.max(0,Number(el.dataset.page)||0);render();}
 else if(action==='online-move'){const room=onlineState.room;if(room&&String(room.revision)===el.dataset.revision){closeDialog();await onlineMove(a);}}
 else if(action==='online-number-submit'){
  const room=onlineState.room,g=room?.game;
  if(!g?.numberChoice||String(room.revision)!==el.dataset.revision||g.actor!==room.seat||onlineState.busy||!onlineState.connected)return;
  const raw=String($('#online-number')?.value??onlineNumberDraft.value).normalize('NFKC').trim(),min=g.numberMinimum??0;
  const number=raw==='∞'?'∞':/^\d+$/.test(raw)&&Number.isSafeInteger(Number(raw))?Number(raw):null;
  if(number===null||number!=='∞'&&number<min){toast(`${min}以上の整数、または∞を入力してください`);return;}
  await onlineMove(a,false,number);
 }
 else if(action==='online-pay-mana'){
  const room=onlineState.room;
  if(room?.game?.manaPayment&&String(room.revision)===el.dataset.revision&&
   room.game.actions.some(move=>move.id===a&&['selectMana','confirmMana','cancelMana'].includes(move.kind)))await onlineMove(a);
 }
 else if(action==='online-primary'){
  const room=onlineState.room;if(!room||String(room.revision)!==el.dataset.revision)return;
  const primary=onlinePrimaryAction(room,onlineSelected,onlinePending);if(primary.disabled||primary.command!=='result'&&(onlineState.busy||!onlineState.connected))return;
  if(el.dataset.headerPrimary==='true'&&primary.command!=='result'){onlineActionsOpen=true;render();}
  else if(primary.command==='move')await onlineMove(primary.move.id);
  else if(['confirmAttack','confirmMove'].includes(primary.command)){const pending=onlinePendingMove(room,onlinePending);if(pending)await onlineMove(pending.id,true);}
  else{onlineActionsOpen=true;render();}
 }
 else if(action==='online-clear-selection'){onlinePending=null;onlineSelected=null;onlineActionsOpen=false;render();}
 else if(action==='online-cancel-move'){onlinePending=null;onlineActionsOpen=true;render();}
 else if(action==='online-confirm-move'){const room=onlineState.room,pending=onlinePendingMove(room,onlinePending);if(pending&&String(room.revision)===el.dataset.revision&&pending.id===a)await onlineMove(a,true);}
 else if(action==='online-feedback-prev'||action==='online-feedback-next')onlineClient?.reviewFeedback(action==='online-feedback-prev'?-1:1);
 else if(action==='online-menu')onlineMenu();
 else if(action==='online-account'||action==='online-leave'){closeDialog();onlineClient?.setActive(false);view=action==='online-account'?'account':'battle';render();if(view==='account')void initAccount();}
 else if(['online-draw-offer','online-draw-accept','online-draw-decline','online-draw-withdraw'].includes(action)){
  const room=onlineState.room,op={'online-draw-offer':'offerDraw','online-draw-accept':'acceptDraw','online-draw-decline':'declineDraw','online-draw-withdraw':'withdrawDraw'}[action];
  if(view==='online'&&room?.phase==='playing'&&onlineState.connected&&!onlineState.busy&&(op==='offerDraw'?!room.drawOffer&&el.dataset.code===room.code:el.dataset.offer===room.drawOffer?.id)){closeDialog();await onlineClient?.draw(op);}
 }
 else if(action==='online-confirm-resign')showOnlineResignConfirmation();
 else if(action==='online-resign'){const scope=onlineResignConfirmation;if(scope&&el.dataset.confirmation===scope.token&&onlineResignContextMatches(scope)){closeDialog();await onlineClient?.resign();}}
 else if(action==='online-back'){closeDialog();onlineCode='';onlineClient?.clear();onlineSelected=null;render();void onlineClient?.refresh();}
 else if(action==='online-log')showOnlineDialog('log');
 else if(action==='online-event-report')previewOnlineReport(el);
 else if(action==='online-hand-toggle'){onlineHandCollapsed=!onlineHandCollapsed;render();}
 else if(action==='online-zone-view'){const scope=onlineDialog;if(scope&&['cards','list'].includes(el.dataset.mode))showOnlineDialog(scope.kind,{player:scope.player,zone:scope.zone,displayMode:el.dataset.mode});}
 else if(action==='online-zone')showOnlineDialog('zone',{player:Number(el.dataset.player),zone:el.dataset.zone});
 else if(action==='account-login')await accountClient?.signIn();
 else if(action==='account-check-login')await accountClient?.resumeSignIn();
 else if(action==='account-cancel-login')accountClient?.cancelSignIn();
 else if(action==='account-logout'){playtime?.flush();await playtimeSync?.sync({force:true});await accountClient?.signOut();}
 else if(action==='account-sync-playtime'){playtime?.flush();await playtimeSync?.sync({force:true});}
 else if(action==='account-refresh')await accountClient?.refresh();
 else if(action==='account-reload-page')location.reload();
 else if(action==='account-save')confirmAccountSave();
 else if(action==='account-import')previewAccountImport();
 else if(action==='account-confirm-save'){if(accountDialog?.kind!=='save'||accountDialog.uid!==accountState.user?.uid)throw Error('現在のアカウントで保存内容を確認してください');closeDialog();if(await accountClient.save())toast('アカウントにデッキを保存しました');}
 else if(action==='account-confirm-import'){
  const preview=accountImportPreview,remote=accountClient.getSnapshot();
  if(accountDialog?.kind!=='import'||!preview||preview.uid!==remote.uid||preview.revision!==remote.revision||preview.localDecks!==accountImportBase()){
   previewAccountImport();
   toast('内容が変わりました。取り込むデッキをもう一度確認してください');
   return;
  }
  const result=mergeAccountSnapshot(saved,preview.snapshot,registry);
  if(!commitDeckSnapshot(result.saved,'取り込みを保存できませんでした。この端末のデッキは残っています'))return;
  comparisonId=null;
  closeDialog();
  render();
  toast('保存したデッキを取り込みました');
 }
 else if(action==='about')showAbout();
 else if(action==='new-deck')startEdit();
 else if(action==='new-opponent'){closeDialog();startEdit(null,{target:'opponent'});}
 else if(action==='choose-opponent')showOpponentPicker();
 else if(action==='random-opponent'){const origin=view,request=++libraryRequest;await loadTournamentSources();if(view===origin&&request===libraryRequest)chooseRandomOpponent();}
 else if(action==='pick-opponent'){if(!opponentDecks().some(x=>x.id===id))throw Error('相手デッキを選択してください');selectedOpp=id;opponentQuery='';allOpp=false;comparisonId=null;closeDialog();view='battle';render();}
 else if(action==='mine-as-opponent'){const source=saved.decks.find(x=>x.id===id);if(!source)throw Error('デッキを選択してください');saveCopiedDeck(source,'opponent');}
 else if(action==='edit-opponent'){const source=opponentDecks().find(x=>x.id===id);if(source){closeDialog();startEdit(source,{target:'opponent'});}}
 else if(action==='choose-starter25')showStarter25Picker(el.dataset.role);
 else if(action==='pick-starter25'){const role=el.dataset.role,source=starterDecks.find(x=>x.id===id);if(!source||!['mine','opponent'].includes(role))throw Error('25の王道デッキと保存先を選択してください');saveCopiedDeck(source,role,{nextView:role==='mine'?'decks':'battle'});}
 else if(action==='starter25-filter'){starterPlayableOnly=el.dataset.kind==='playable';refreshStarter25();}
 else if(action==='view-deck')openSavedDeck(saved.decks.find(x=>x.id===id));
 else if(action==='edit'){closeDialog();startEdit(d);}
 else if(action==='deck-display'){if(['grid','list'].includes(el.dataset.display)){deckDisplay=el.dataset.display;render();}}
 else if(action==='edit-card-art')showCardPrintings(id);
 else if(action==='art-copy'){if(!artworkPicker||!edit)return;const count=artworkCount(edit,artworkPicker.id),index=Number(el.dataset.index);if(Number.isInteger(index)&&index>=-1&&index<count)showCardPrintings(artworkPicker.id,index);}
 else if(action==='choose-art'){if(!artworkPicker||!edit||el.disabled)return;const {id:cardId,index}=artworkPicker;rememberEdit();edit=setDeckArt(edit,cardId,index,el.dataset.print);refreshEditor();showCardPrintings(cardId,index);}
 else if(action==='remove-editor-card'){if(edit?.cards.some(r=>r.id===id)){rememberEdit();edit.cards=edit.cards.filter(r=>r.id!==id);refreshEditor();}}
 else if(action==='undo-deck-edit'){if(edit&&editHistory.length){Object.assign(edit,editHistory.pop());refreshEditor();}}
 else if(action==='toggle-deck-favorite'){const deck=saved.decks.find(x=>x.id===id);if(!deck)return;deck.favorite=deck.favorite!==true;persist();render();[...document.querySelectorAll('[data-action="toggle-deck-favorite"]')].find(x=>x.dataset.id===id)?.focus({preventScroll:true});if(storageOK)toast(deck.favorite?'お気に入りに登録しました':'お気に入りを解除しました');}
 else if(action==='deck-menu')showDeckMenu(d);
 else if(action==='extra-quantity'){updateExtraQuantity(id,Number(el.dataset.delta));[...document.querySelectorAll('[data-action=extra-quantity]')].find(x=>x.dataset.id===id&&x.dataset.delta===el.dataset.delta&&!x.disabled)?.focus({preventScroll:true});}
 else if(action==='quantity'){
  const row=el.closest?.('.editor-summary')?'.editor-summary ':el.closest?.('.deck-content-edit')?'.deck-content-edit ':'';
  updateQuantity(id,Number(el.dataset.delta));
  const controls=[...document.querySelectorAll(row+'[data-action="quantity"]')].filter(x=>x.dataset.id===id&&!x.disabled);
  (controls.find(x=>x.dataset.delta===el.dataset.delta)||controls[0])?.focus({preventScroll:true});
 }
 else if(action==='finder-scope'){if(view!=='editor'||!edit||!['all','recent','favorites'].includes(el.dataset.scope))return;finderScope=el.dataset.scope;page=0;refreshEditor();}
 else if(action==='finder-reset'){if(view!=='editor'||!edit)return;query='';civ='';costFilter='';typeFilter='';page=0;refreshEditor();}
 else if(action==='finder-favorite'){if(view!=='editor'||!edit)return;const c=card(id);if(!c||c.deckSelectionError||extraDeckZone(c)||c.ritual)return;const result=cardFinder.toggleFavorite(c.id);if(result.limit){toast('お気に入りは300種類まで保存できます');return;}finderStorageOK=result.saved;refreshEditor();toast(result.saved?(result.active?'お気に入りに登録しました':'お気に入りから外しました'):'この端末に保存できません。この画面内だけで利用できます');}
 else if(action==='finder-save'){if(view!=='editor'||!edit)return;const result=cardFinder.saveFilter({query,civ,cost:costFilter,type:typeFilter,sort:catalogueSort,scope:finderScope});finderStorageOK=result.saved;refreshEditor();toast(result.saved?'検索条件を保存しました':'この端末に保存できません。この画面内だけで利用できます');}
 else if(action==='finder-load'){if(view!=='editor'||!edit)return;const f=cardFinder.snapshot().filters.find(x=>x.id===el.dataset.key);if(!f)return;query=f.query;civ=f.civ;costFilter=f.cost;typeFilter=f.type;catalogueSort=CARD_SORT_OPTIONS.some(([v])=>v===f.sort)?f.sort:'name-asc';finderScope=f.scope;page=0;refreshEditor();}
 else if(action==='finder-remove'){if(view!=='editor'||!edit||!cardFinder.snapshot().filters.some(f=>f.id===el.dataset.key))return;finderStorageOK=cardFinder.removeFilter(el.dataset.key);refreshEditor();}
 else if(action==='civ'){civ=el.dataset.civ;page=0;render();}
 else if(action==='page'){page+=Number(el.dataset.delta);render();}
 else if(action==='editor-tab'){editTab=el.dataset.tab;render();}
 else if(action==='save-deck')saveDeck();
 else if(action==='deck-history')showDeckHistory(el.dataset.role||'mine',id);
 else if(action==='deck-history-back'){if(deckHistoryContext)showDeckHistory(deckHistoryContext.role,deckHistoryContext.id);}
 else if(action==='deck-revision-battle'){
  const c=deckRevisionContext(el.dataset.revision),opponent=revisionMatch(c);
  if(!dialog.open||!opponent){toast('対戦中の試合やデッキの構成を確認してください');return;}
  closeDialog();beginManualBattle(clone(c.current),opponent);
 }
 else if(action==='deck-revision-preview')showDeckRevision(el.dataset.revision);
 else if(action==='deck-revision-apply')applyDeckRevision(el.dataset.revision);
 else if(action==='use-deck'){saved.selected=id;selectedFormat=deckFormat(d);comparisonId=null;persist();view='duel';render();window.scrollTo(0,0);}
 else if(action==='select-my-deck')selectDeckDialog();
 else if(action==='environment-year'){const year=el.dataset.year;if(year!=='all'&&!groupEnvironmentDecks(deckGroups().environment).some(g=>String(g.year??'unknown')===year))return;environmentYearFilter=year;refreshEnvironmentYears();}
 else if(action==='choose-champions'){championYear='all';championSeries='all';championAvailability='all';await openChampions(el.dataset.role);}
 else if(action==='champion-year'){championYear=el.dataset.year;await openChampions();}
 else if(action==='champion-availability'){championAvailability=el.dataset.availability==='ready'?'ready':'all';await openChampions();}
 else if(action==='champion-series'){championSeries=el.dataset.series;await openChampions();}
 else if(action==='pick-champion'){const recipe=champions?.records.find(r=>r.id===id),role=el.dataset.role;if(!recipe?.deck||!isOriginalChampion(recipe)||!['mine','opponent'].includes(role))throw Error('公式構成を確認してください');saveCopiedDeck(recipe.deck,role,{nextView:'battle'});}
 else if(action==='export-champion'){const recipe=champions?.records.find(r=>r.id===id);if(!recipe)throw Error('公式リストを選択してください');const {deck,playable,unsupportedCopies,...original}=recipe;download(recipe.id+'.json',JSON.stringify({schemaVersion:1,kind:'official-tournament-recipe',recipe:original},null,2));toast('追加カードを含む公式構成を保存しました');}
 else if(action==='choose-environment')showEnvironmentPicker(el.dataset.role);
 else if(action==='pick-environment'){const role=el.dataset.role,source=deckGroups().environment.find(x=>x.id===id);if(!source||!['mine','opponent'].includes(role))throw Error('環境デッキと保存先を選択してください');saveCopiedDeck(source,role,{nextView:'battle'});}
 else if(action==='pick-my-deck'){saved.selected=id;if(view==='battle')selectedFormat=deckFormat(d);persist();closeDialog();render();}
 else if(action==='deck-detail')showDeck(d);
 else if(action==='card-detail')showCard(id,{returnToLog:logCardReturnActive,artId:el.dataset.artId});
 else if(action==='manual-choice-detail'){
  if(!battle?.state.decision)return;
  const model=manualModel(battle.state,manualUI);if(!model.human||el.dataset.context!==model.context)return;
  const candidate=model.actions.find(a=>a.id===Number(el.dataset.index)),detail=candidate&&choiceDetailCard(battle.state,candidate);
  if(detail)showCard(detail.id,{choice:candidate.label});
 }
 else if(action==='copy-to-mine'||action==='clone-deck'){closeDialog();startEdit({...clone(d),id:uid(),name:d.name+' コピー',category:'自分'});}
 else if(action==='export-deck'){download((d?.name||'deck')+'.json',JSON.stringify({version:1,deck:d},null,2));toast('デッキを書き出しました');}
 else if(action==='share-deck')shareDeck(d);
 else if(action==='copy-share'){try{await navigator.clipboard.writeText(document.getElementById('shared-link')?.textContent||sharedURL(d));toast('共有リンクをコピーしました');}catch{const link=document.getElementById('deck-link');if(link)link.open=true;toast('リンクを選択してコピーしてください');}}
 else if(action==='confirm-delete')showDialog('デッキを削除しますか？',`<p class="small">「${esc(d.name)}」をこの端末から削除します。対戦履歴は残ります。</p>`,`<button class="btn" data-action="close-dialog">キャンセル</button><button class="btn danger" data-action="delete-deck" data-id="${id}">削除する</button>`);
 else if(action==='delete-deck')deleteLocalDecks(new Set([id]));
 else if(action==='manage-deck-deletion')showDeckDeletion();
 else if(action==='review-deck-deletion')reviewDeckDeletion();
 else if(action==='confirm-deck-deletion'&&deckDeletion?.confirmed)deleteLocalDecks(deckDeletion.confirmed);
 else if(action==='choose-support')$('#support-file').click();
 else if(action==='read-support')await readSupportPhoto();
 else if(action==='support-layout'){if(ocrBusy||!photo?.prepared)return;try{const bounds=Object.fromEntries(['left','top','right','bottom'].map(k=>[k,Number($('#support-'+k).value)/100]));photo.prepared.grid=makeSupportGrid(photo.prepared.canvas.width,photo.prepared.canvas.height,{columns:Number($('#support-columns').value),bounds});await readSupportPhoto();}catch(e){toast(e.message);}}
 else if(action==='support-zoom'){const row=photo?.rows?.[a];if(row?.thumbnail)showDialog('元のカード画像',`<img class="support-zoom-image" src="${esc(row.thumbnail)}" alt="読み取り元のカード画像"><p class="small mt8">${esc(card(row.id)?.name||'カード名を確認してください')}</p>`,`<button class="btn primary" data-action="close-dialog">確認画面に戻る</button>`);}
 else if(action==='support-candidate'){const row=photo?.rows?.[a];if(!row||!card(id))return;row.id=id;row.confirmed=true;row.method='manual';render();}
 else if(action==='support-remove'){photo.rows.splice(a,1);render();}
 else if(action==='support-add-row'){photo.rows.push({id:'',count:1,confirmed:false,slots:[]});const index=photo.rows.length-1;render();showOCRPicker(index);}
 else if(action==='support-register')registerSupportDeck();
 else if(action==='support-register-confirm')registerSupportDeck(true);
 else if(action==='take-photo')$('#camera-file').click();
 else if(action==='choose-photo')$('#photo-file').click();
 else if(action==='photo-source'){photo||={};photo.source=el.dataset.source;render();}
 else if(action==='read-photo')await readPhoto();
 else if(action==='ocr-pick')showOCRPicker(a);
 else if(action==='ocr-pick-apply'){if(card(id)?.deckSelectionError){toast(card(id).deckSelectionError);return;}photo.rows[a].id=id;if(photo.source!=='support')photo.rows[a].count=Math.min(photo.rows[a].count,maxCopies(card(id)));photo.rows[a].confirmed=photo.source==='support';photo.rows[a].method='manual';closeDialog();render();}
 else if(action==='ocr-count'){const row=photo.rows[a];row.count=Math.min(photo.source==='support'?40:row.id?maxCopies(card(row.id)):40,Math.max(1,row.count+Number(el.dataset.delta)));row.confirmed=false;render();}
 else if(action==='reparse-photo'){photo.text=$('#ocr-text').value;photo.rows=parseOCR(photo.text);photo.error=photo.rows.length?null:'対応カード名が見つかりませんでした。';render();}
 else if(action==='ocr-add'){
  const merged=clone(edit.cards);for(const row of photo.rows){if(!row.confirmed||!card(row.id))throw Error('すべての候補を確認してください');const old=merged.find(r=>r.id===row.id);if(old)old.count+=row.count;else merged.push({id:row.id,count:row.count});}
  const bad=merged.find(r=>r.count>maxCopies(card(r.id)));if(bad){toast(`${card(bad.id).name}が上限を超えます。既存の枚数と候補を確認してください`);return;}if(sum({cards:merged})>requiredMainDeckSize(edit,card)){toast(`合計が${requiredMainDeckSize(edit,card)}枚を超えます。追加枚数を修正してください`);return;}edit.cards=merged;clearPhoto();editTab='cards';render();toast('確認したカードを追加しました');
 }
 else if(action==='select-opponent'){selectedOpp=id;selectedFormat=deckFormat(d);allOpp=false;comparisonId=null;render();}
 else if(action==='match-settings'){$('.setup-card').open=true;$('.setup-card').scrollIntoView({block:'start',behavior:'smooth'});$('#match-count')?.focus({preventScroll:true});}
 else if(action==='mode'){const quick=el.closest('.match-mode-switch');mode=el.dataset.mode;render();if(quick)$(`.match-mode-switch [data-mode="${mode}"]`)?.focus({preventScroll:true});}
 else if(action==='start-match'){if(mode==='auto')startSimulation(matchDeck());else startBattle();}
 else if(action==='resume-run'&&running?.paused)runSimulationWorker();
 else if(action==='pause-run'&&worker)pauseSimulation();
 else if(action==='cancel-run'&&running){
  showDialog('自動対戦を中止しますか？','今回の途中記録を破棄します。保存済みの対戦履歴は残ります。',`<button class="btn" data-action="close-dialog">戻る</button><button class="btn" data-action="discard-run" data-id="${esc(running.id)}">中止して破棄</button>`);
 }
 else if(action==='discard-run'&&id===running?.id)discardSimulation();
 else if(action==='dismiss-run'){simulationResult=null;refreshSimulationUI();}
 else if(action==='open-run'){readingRun=true;activeRun=r;view='analysis';render();window.scrollTo(0,0);}
 else if(action==='run-export')download('対戦結果-'+date(r.created).replace(/[\/: ]/g,'-')+'.json',JSON.stringify(r,null,2));
 else if(action==='trial-next'){
  if(view!=='manual'||!guestTrialUI()||!gameFinished(battle.state)||battle.spectator)return;
  const pick=deckSignature(battle.decks[0])===deckSignature(BEGINNER_DECKS[0])?1:0;
  const d=BEGINNER_DECKS[pick],o=BEGINNER_DECKS[1-pick];
  const reason=matchBlockReason(d,[o]);if(reason){toast(reason);return;}
  recordManualOutcome();closeDialog();beginManualBattle(clone(d),clone(o),{trial:true,firstPlayer:0});
 }
 else if(action==='practice-weak'){
  if(!['records','deck'].includes(view)||battle||edit||updateResumeRecovery)return;
  const d=view==='records'?myDeck():saved.decks.find(x=>x.id===deckViewId),target=practiceRival(d,deckGroups());
  if(!target||target.opponent.id!==el.dataset.id)return;
  closeDialog();beginManualBattle(clone(d),clone(target.opponent),{select:true});
 }
 else if(action==='trial-edit'){
  if(view!=='manual'||!guestTrialUI()||!gameFinished(battle.state))return;
  const copy=parseDeckText(JSON.stringify(sharedRecipe(battle.decks[0])));
  copy.name=('マイ・'+copy.name).slice(0,50);
  clearTimeout(battleTimer);aiPlayback?.dispose();aiPlayback=null;aiPlaybackBattle=null;
  battle=null;closeDialog();view='decks';render();startEdit(copy,{tab:'deck'});
 }
 else if(action==='postgame-review'){
  const run=manualReview();
  if(run&&gameFinished(battle.state))showDialog('対戦を振り返る',adviceHTML(run,{registry,art,esc,hostname:location.hostname,canCompare:false,busy:!!running}));
 }
 else if(action==='review-save'){
  const run=manualReview();
  if(run&&run.id===id)saveAdvice(run,a);
 }
 else if(action==='advice-select'){
  const panel=el.closest('.deck-advice');
  for(const option of panel.querySelectorAll('[data-action="advice-select"]'))option.setAttribute('aria-pressed',String(option===el));
  for(const choice of panel.querySelectorAll('.advice-choice'))choice.hidden=choice.id!==el.getAttribute('aria-controls');
 }
 else if(action==='advice-save')saveAdvice(r,a);
 else if(action==='improve'){if(r.version!==ENGINE_VERSION){toast('現在のエンジンで対戦し直してください');return;}comparisonId=r.id;selectedFormat=deckFormat(r.deck);mode='auto';count=simulationPlan(r.count,r.results.length).count;first=r.first;allOpp=r.results.length>1;selectedOpp=r.results[0].opponent.id;startEdit({...clone(r.deck),id:uid(),name:deckTitle(r.deck)+' 改良版',category:'自分'});toast(canCompareRun(r)?'カードを入れ替えて保存すると、同じ条件で比較できます':'カードを入れ替えて保存すると、同じ相手で対戦できます');}
 else if(action==='compare-detail'){
  const before=saved.history.find(x=>x.id===r.baseline);const ids=[...new Set([...before.deck.cards,...r.deck.cards].map(x=>x.id))];showDialog('カードの変更内容',ids.map(id=>({id,b:before.deck.cards.find(x=>x.id===id)?.count||0,a:r.deck.cards.find(x=>x.id===id)?.count||0})).filter(x=>x.a!==x.b).map(x=>`<div class="deck-list-row"><span class="grow">${esc(card(x.id).name)}${cardGuide(x.id,deckCardArt(x.a?r.deck:before.deck,x.id))}</span><span>${x.b} → ${x.a}枚</span></div>`).join('')||'<p class="small">カードの構成は同じです。</p>');
 }
 else if(action==='result-detail')showResultDetail(saved.history.find(x=>x.id===el.dataset.run),a);
 else if(action==='sample-replay'){const run=saved.history.find(x=>x.id===el.dataset.run),winner=el.dataset.outcome==='win'?0:1;const result=run.results.find(x=>x.samples.some(s=>s.winner===winner));if(!result){toast('該当する対戦記録がありません');return;}openReplay(run,result,result.samples.find(s=>s.winner===winner));}
 else if(action==='open-sample'){const run=saved.history.find(x=>x.id===el.dataset.run),result=run.results[Number(el.dataset.result)];closeDialog();openReplay(run,result,result.samples[Number(el.dataset.sample)]);}
 else if(action==='hand-card'){if(battle?.spectator)return;if(!battle?.state.players[0].hand.some(x=>x.uid===el.dataset.uid))return;if(selectedHand!==el.dataset.uid)manualUI.handFace=preferredHandFace(battle.state,el.dataset.uid);selectedHand=el.dataset.uid;manualUI.attacker=null;manualUI.attackChoice=null;manualUI.confirm=null;manualUI.panelMinimized=false;manualUI.mobilePanel=manualUI.mobile?'card':'actions';render();}
 else if(action==='manual-hand-face'){manualUI.handFace=Number(el.dataset.face)||0;render();}
 else if(action==='manual-clear-hand'){selectedHand=null;manualUI.handFace=0;manualUI.mobilePanel='closed';render();}
 else if(action==='manual-creature'){
  if(!battle)return;if(battle.spectator){showManualStatus(Number(el.dataset.player),el.dataset.uid);return;}closeDialog();const s=battle.state,who=Number(el.dataset.player),uid=el.dataset.uid,choice=boardChoice(s,manualUI,who,'battle',uid);
  if(choice)await humanAction(choice.id);
  else if(who===0&&getLegalActions(s).some(a=>a.player===0&&a.kind==='attack'&&a.uid===uid)){const only=manualUI.attacker!==uid&&singleAttack(getLegalActions(s),uid);if(only){await humanAction(only.id);return;}manualUI.attacker=manualUI.attacker===uid?null:uid;manualUI.attackChoice=null;manualUI.confirm=null;manualUI.panelMinimized=false;manualUI.mobilePanel='closed';selectedHand=null;render();}
  else{const c=s.players[who].battle.find(x=>x.uid===uid);if(c)showManualStatus(who,uid);}
 }
 else if(action==='manual-clear-attacker'){manualUI.attacker=null;manualUI.attackChoice=null;manualUI.mobilePanel='closed';render();}
 else if(action==='manual-selection-remove'){if(!battle||view!=='manual')return;if(el.dataset.selectionScope&&el.dataset.selectionScope!==manualSelectionScope(battle.state))return;if(battle?.state.decision&&el.dataset.context===manualModel(battle.state,manualUI).context)await humanAction(a);}
 else if(action==='manual-cancel-payment'){const m=battle&&manualModel(battle.state,manualUI),cancel=m?.actions.find(a=>a.kind==='cancelMana');if(cancel)await humanAction(cancel.id);}
 else if(action==='manual-cancel-choice'){manualUI.choiceReview=null;manualUI.mobilePanel='actions';render();}
 else if(action==='manual-confirm-choice'){const move=battle&&manualChoiceReviewAction(battle.state,manualUI);if(view==='manual'&&move&&move.id===a&&el.dataset.review===manualUI.choiceReview?.token)await humanAction(move.id,true);}
 else if(action==='manual-cancel-attack'){manualUI.attackChoice=null;manualUI.mobilePanel='closed';render();}
 else if(action==='manual-confirm-attack'){if(!battle||view!=='manual')return;const attack=previewAttackAction(battle.state,manualUI);if(attack&&attack.id===a)await humanAction(attack.id,true);else{manualUI.attackChoice=null;render();}}
 else if(action==='manual-cancel-end'){manualUI.confirm=null;manualUI.mobilePanel='closed';render();}
 else if(action==='manual-confirm-end'){if(!battle||view!=='manual'||el.dataset.context!==manualModel(battle.state,manualUI).context)return;if(manualUI.confirm===a&&getLegalActions(battle.state).some(x=>x.id===a&&x.kind==='endTurn'))await humanAction(a,true);}
 else if(action==='manual-hand-toggle'){manualUI.handOpen=!manualUI.handOpen;manualUI.panelMinimized=false;render();}
 else if(action==='manual-panel-toggle'){
  if(battle&&!battle.state.decision&&selectedHand&&manualUI.mobilePanel!=='closed'&&!manualUI.panelMinimized){selectedHand=null;manualUI.handFace=0;}
  manualUI.panelMinimized=!manualUI.panelMinimized;manualUI.mobilePanel='closed';render();
 }
 else if(action==='manual-primary'){
  if(!battle)return;const m=manualModel(battle.state,manualUI);if(el.dataset.context!==m.context)return;const primary=manualPrimaryAction(battle.state,manualUI,m);if(primary.disabled)return;
  if(el.dataset.headerPrimary==='true'&&!gameFinished(battle.state)){manualUI.mobilePanel=m.hand?'card':'actions';manualUI.panelMinimized=false;render();}
  else if(primary.command==='move')await humanAction(primary.move.id);
  else if(primary.command==='confirmAttack'){const attack=previewAttackAction(battle.state,manualUI);if(attack)await humanAction(attack.id,true);}
  else if(primary.command==='targets')showManualMethods('attack');
  else{manualUI.mobilePanel=primary.command==='card'?'card':'actions';manualUI.panelMinimized=false;render();}
 }
 else if(action==='manual-open-actions'){manualUI.mobilePanel='actions';manualUI.panelMinimized=false;render();}
 else if(action==='manual-hand-page'){manualUI.handPage=Math.max(0,Number(el.dataset.page)||0);render();}
 else if(action==='manual-choice-origin'){const model=choiceSelectionModel(battle.state,manualUI);if(el.dataset.origin==='all'||model.origins.some(z=>z.id===el.dataset.origin)){manualUI.choiceOrigin=el.dataset.origin;manualUI.choicePage=0;render();}}
 else if(action==='manual-choice-page'){manualUI.choicePage=Math.max(0,Number(el.dataset.page)||0);render();}
 else if(action==='manual-shields')showManualShields(Number(el.dataset.player),Number(el.dataset.page)||0);
 else if(action==='manual-field')showManualField(Number(el.dataset.player),Number(el.dataset.page)||0);
 else if(action==='manual-peek-top')showManualTop();
 else if(action==='manual-hyper-methods')showManualMethods('hyper',Number(el.dataset.page)||0);
 else if(action==='manual-extra-methods')showManualMethods('extra',Number(el.dataset.page)||0);
 else if(action==='manual-target-list')showManualMethods('attack',Number(el.dataset.page)||0);
 else if(action==='manual-status')showManualStatus(Number(el.dataset.player),el.dataset.uid);
 else if(action==='battle-report'){
  reportCardId=publicReportCard(battle);showBattleReport();
 }
 else if(action==='save-battle-report')saveBattleReport();
 else if(action==='save-duel-batch'&&battle&&view==='manual'&&dialog.open)exportSamples(manualSamples(battle,APP_VERSION));
 else if(action==='save-duel-review'&&battle&&view==='manual'&&dialog.open){
  const sample=manualReviewSample(battle,APP_VERSION);
  if(sample)download('duema-review-'+sample.id+'.json',JSON.stringify(sample,null,2));
 }
 else if(action==='save-duel-summary'&&battle&&view==='manual'){
  download('duema-summary.json',JSON.stringify(duelSummary(battle,currentDiagnostic(),APP_VERSION),null,2));
  toast('集計だけを端末に保存しました');
 }
 else if(action==='check-update')await checkAppUpdates();
 else if(action==='apply-update')applyAppUpdate();
 else if(action==='dismiss-update')appUpdates?.dismiss();
 else if(action==='update-recovery')showUpdateRecovery();
 else if(action==='export-update-recovery'){const raw=sessionStorage.getItem(UPDATE_RESUME_KEY);if(raw)download('duema-update-recovery.json',raw);}
 else if(action==='battle-board-view'){
  const owner=view==='manual'?battle:view==='online'&&onlineState.room?.game?onlineNextOwner():null;
  const next=toggleBoardOverview(boardOverviewState,owner,el.dataset.token);if(next===boardOverviewState)return;
  boardOverviewState=next;render();document.querySelector('.tabletop-status [data-action="battle-board-view"],.battle-next-action [data-action="battle-board-view"],.battle-commentary [data-action="battle-board-view"]')?.focus({preventScroll:true});
 }
 else if(action==='battle-mana-orientation'){
  if(!(view==='manual'&&battle||view==='online'&&onlineState.room?.game)||!dialog.open||!dialog.innerHTML.includes('class="battle-mana-orientation"'))return;
  const value=el.dataset.orientation;if(!MANA_ORIENTATIONS.includes(value)||value===manaOrientation)return;
  const top=$('#dialog .dialog-content')?.scrollTop||0;
  manaOrientation=value;applyManaOrientation(document,value);const stored=saveManaOrientation(value,appLocalStorage());
  if(view==='manual')showManualOptions();else onlineMenu();const content=$('#dialog .dialog-content');if(content)content.scrollTop=top;
  document.querySelector(`[data-action="battle-mana-orientation"][data-orientation="${value}"]`)?.focus({preventScroll:true});
  if(!stored)toast('向きを切り替えました。この端末には設定を保存できませんでした。');
 }
 else if(action==='battle-guide-set'){
  if(!(view==='manual'&&battle||view==='online'&&onlineState.room?.game)||!dialog.open||!dialog.innerHTML.includes('class="battle-guide-settings"'))return;
  const guide=el.dataset.guide,value=el.dataset.enabled;if(!['information','operation'].includes(guide)||!['on','off'].includes(value)||guide==='operation'&&view==='manual'&&battle.spectator)return;
  const enabled=value==='on';if(enabled===(guide==='information'?centralCommentary:nextPromptEnabled))return;
  const top=$('#dialog .dialog-content')?.scrollTop||0;let stored;
  if(guide==='information'){centralCommentary=enabled;stored=saveCentralCommentary(enabled,appLocalStorage());}
  else{nextPromptEnabled=enabled;if(manualNextActionPrompt)manualNextActionPrompt={...manualNextActionPrompt,token:uid()};if(onlineNextActionPrompt)onlineNextActionPrompt={...onlineNextActionPrompt,token:uid()};stored=saveNextActionVisibility(enabled,appLocalStorage());}
  if(boardOverviewState?.active)boardOverviewState={...boardOverviewState,active:false,token:uid()};
  render();if(view==='manual')showManualOptions();else onlineMenu();const content=$('#dialog .dialog-content');if(content)content.scrollTop=top;
  document.querySelector(`[data-action="battle-guide-set"][data-guide="${guide}"][data-enabled="${value}"]`)?.focus({preventScroll:true});
  if(!stored)toast('表示を切り替えました。この端末には設定を保存できませんでした。');
 }
 else if(action==='battle-commentary-toggle'){
  if(!(view==='manual'&&battle||view==='online'&&onlineState.room?.game))return;
  const covered=boardOverviewState?.active||(view==='manual'?manualUI.logOpen||manualUI.zoomOpen||manualUI.mobilePanel!=='closed'&&!manualUI.panelMinimized:onlineActionsOpen);
  centralCommentary=covered||!centralCommentary;
  if(centralCommentary){
   if(boardOverviewState?.active)boardOverviewState={...boardOverviewState,active:false,token:uid()};
   if(view==='manual'){manualUI.logOpen=false;manualUI.zoomOpen=false;manualUI.mobilePanel='closed';manualUI.panelMinimized=true;}
   else onlineActionsOpen=false;
  }
  const stored=saveCentralCommentary(centralCommentary,appLocalStorage());closeDialog();render();
  document.querySelector('.tabletop-status-copy[data-action="battle-commentary-toggle"]')?.focus({preventScroll:true});
  if(!stored)toast('中央実況を切り替えました。この端末には設定を保存できませんでした。');
 }
 else if(action==='battle-layout-picker'){showDialog('対戦画面のレイアウト',battleLayoutPickerHTML(battleLayoutMode));}
 else if(action==='battle-view-toggle'||action==='battle-layout-select'){const mode=action==='battle-view-toggle'?nextBattleLayoutMode(battleLayoutMode):el.dataset.mode;if(!['normal','tabletop','guide'].includes(mode))return;battleLayoutMode=saveBattleLayoutMode(mode);tabletopView=battleLayoutMode!=='normal';guideView=battleLayoutMode==='guide';closeDialog();render();document.querySelector('.tabletop-status .battle-view-toggle,.manual-top-tools .battle-view-toggle,.online-match-head .battle-view-toggle')?.focus({preventScroll:true});}
 else if(action==='battle-guide-dismiss'){guideHelpVisible=saveGuideIntro(false);render();}
 else if(action==='battle-guide-help'){guideHelpVisible=saveGuideIntro(true);battleLayoutMode=saveBattleLayoutMode('guide');tabletopView=true;guideView=true;closeDialog();render();}
 else if(action==='manual-options')showManualOptions();
 else if(action==='manual-conditions'){
  if(!battle)return;const rows=externalConditionStatus2750(battle.state,0);showDialog('場外の状況',externalConditionSettings2750(rows,{action:'manual-condition-update',context:manualModel(battle.state,manualUI).context,labels:battle.spectator?['CPU 1側','CPU 2側']:['自分側','CPU側']}));
 }
 else if(action==='manual-condition-update'){
  if(!battle||view!=='manual'||el.dataset.context!==manualModel(battle.state,manualUI).context)return;
  const row=externalConditionStatus2750(battle.state,0).find(r=>r.owner===Number(el.dataset.player)&&r.key===el.dataset.condition);if(!row?.canUpdate)return;
  const s=battle.state;if(battle.practice){battleUndo.push(clone(s));battleUndo=battleUndo.slice(-20);}clearTimeout(battleTimer);ensureAIPlayback()?.reset();
  recordBattleAction(battle,{kind:'requestExternalCondition2750',owner:row.owner,key:row.key,player:0},{},step);manualUI.mobilePanel='actions';manualUI.panelMinimized=false;closeDialog();render();scheduleAI();
 }
 else if(action==='online-conditions'){
  const r=onlineState.room;if(!r?.game||r.phase!=='playing')return;const labels=r.seat===0?['自分側','相手側']:['相手側','自分側'];showDialog('場外の状況',externalConditionSettings2750(r.game.externalConditions2750||[],{action:'online-condition-update',context:onlineActionContext(),revision:r.revision,labels,disabled:onlineState.busy||!onlineState.connected}));
 }
 else if(action==='online-condition-update'){
  const r=onlineState.room;if(view!=='online'||r?.phase!=='playing'||String(r.revision)!==el.dataset.revision||onlineState.busy||!onlineState.connected)return;
  const row=r.game.externalConditions2750?.find(x=>x.owner===Number(el.dataset.player)&&x.key===el.dataset.condition);if(!row?.canUpdate)return;
  closeDialog();onlineSelected=null;onlinePending=null;onlineActionsOpen=true;onlinePage=0;await onlineClient?.externalCondition2750(row.owner,row.key);
 }

 else if(action==='manual-help'){if(!battle)return;const m=manualModel(battle.state,manualUI);showDialog('今の操作',`<h3>${esc(m.title)}</h3><p class="small mt16">${esc(m.help)}</p><p class="small mt16">手札は左右にスワイプし、カードをタップして拡大できます。下のボタンは「マナを置かずに進む」「攻撃へ進む」「ターン終了」など、状況に合わせて変わります。特殊な使い方・ヒント・ログは右上のメニューから開けます。</p>${$('.play-policies ul')?'<h3 class="mt16">適用中の制限・効果</h3>'+$('.play-policies ul').outerHTML:''}`,`<button class="btn primary" data-action="close-dialog">対戦に戻る</button>`);}
 else if(action==='spectator-hand'){if(!battle?.spectator||!['0','1'].includes(el.dataset.player))return;manualUI.spectatorHand=Number(el.dataset.player);render();}
 else if(action==='watch-copy'){
  if(view!=='manual'||!battle?.spectator||battle.tournamentId||!gameFinished(battle.state)||!['0','1'].includes(id))return;
  const source=battle.decks[Number(id)];
  if(!source||source.deckSelectionError)return;
  const copy={...source,favorite:false};delete copy.hero;
  saveCopiedDeck(copy,'mine');
 }
 else if(action==='spectator-setup'){if(!battle?.spectator)return;aiPlayback?.suspend();mode='spectate';closeDialog();view='battle';render();}
 else if(action==='manual-bug-report')startScreenshotIssue();
 else if(action==='issue-report-preview')showScreenshotIssuePreview();
 else if(action==='issue-open-form')openReportDraft(el.dataset.source,el.dataset.print);
 else if(action==='issue-copy'){
  const preview=$('.screenshot-report-preview');
  if(!preview)return;
  try{await navigator.clipboard.writeText(preview.innerText);toast('報告文をコピーしました');}
  catch{const range=document.createRange();range.selectNodeContents(preview);getSelection().removeAllRanges();getSelection().addRange(range);toast('選択した報告文をコピーしてください');}
 }
 else if(action==='issue-report-edit')showScreenshotIssueForm();
 else if(action==='issue-report-log')showManualLog();
 else if(action==='manual-log'){if(battle&&(manualUI.mobile||battle.practiceScenario?.beginner))showManualLog();else{if(dialog.open)closeDialog();manualUI.logOpen=!manualUI.logOpen;render();syncTournamentAutoAdvance();}}
 else if(action==='manual-log-more'){const top=$('#dialog .dialog-content')?.scrollTop||0;manualUI.logLimit=(manualUI.logLimit||20)+20;refreshManualLog();const content=$('#dialog .dialog-content');if(content)content.scrollTop=top;}

 else if(action==='manual-speed'){const p=ensureAIPlayback();if(p){const order=['normal','slow','fast','fastest'];setPlaybackSpeed(order[(order.indexOf(p.snapshot().speed)+1)%order.length]);closeDialog();}}
 else if(action==='manual-ai-speed'){setPlaybackSpeed(el.dataset.speed);closeDialog();}
 else if(action==='manual-ai-pause'){ensureAIPlayback()?.togglePause();closeDialog();}
 else if(action==='manual-ai-next'){closeDialog();ensureAIPlayback()?.next();}
 else if(action==='manual-ai-detail'){const p=ensureAIPlayback()?.snapshot(),cue=p?.cue;if(cue)showDialog('直前の行動',`<p class="small">T${displayTurn(cue)} · ${esc(cue.label)}${p.total>1?' · '+p.position+'/'+p.total:''}</p><h3 class="mt16">${esc(cue.text)}</h3>${cue.reason?`<p class="notice">${esc(cue.reason)}</p>`:''}${cue.steps?`<ol class="watch-steps">${cue.steps.map((step,i)=>`<li${i+1===p.position?' aria-current="step"':''}>${step.route?`<b>${esc(step.route)}</b>`:''}${esc(step.text)}</li>`).join('')}</ol>`:cue.route?`<p>${esc(cue.route)}</p>`:''}${cue.cardId?`<button class="btn mt16" data-action="card-detail" data-id="${esc(cue.cardId)}">カードの能力を見る</button>`:''}`,`<button class="btn" data-action="manual-log">対戦ログ</button><button class="btn primary" data-action="close-dialog">盤面に戻る</button>`);}

 else if(action==='manual-clear-filter'){manualUI.filter='';manualUI.choicePage=0;render();}
 else if(action==='manual-number-submit'){
  const raw=String($('#manual-number')?.value||'').normalize('NFKC').trim(),min=battle?.state.decision?.task?.minNumber??0;
  if(raw!=='∞'&&(!/^\d+$/.test(raw)||!Number.isSafeInteger(Number(raw))||Number(raw)<min))toast(min+'以上の整数、または∞を入力してください');
  else await humanAction(a,false,raw==='∞'?'∞':Number(raw));
 }
 else if(action==='manual-mana'){if(battle?.state.decision?.type==='manaPayment'&&el.dataset.context===manualModel(battle.state,manualUI).context)await humanAction(a);}
 else if(action==='manual-qr-choose'){const pending=manualQrPending2713,key=el.dataset.qrKey;if(pending&&battle===pending.owner&&battle.state===pending.state&&battle.state.decision===pending.decision&&Object.hasOwn(QR_ABILITIES2713,key)){manualQrPending2713=null;await humanAction(pending.index,true,undefined,qrAbilityReading2713(key,{mode:'manual-page-reading'}));}}
 else if(action==='battle-step')await humanAction(a);
 else if(action==='battle-hint'){if(battle?.spectator)return;const hint=chooseAI(battle.state);if(hint?.player===0)showDialog('次の一手のヒント',`<div class="notice"><span class="insight-icon">${icon('spark',20)}</span><div><strong>${esc(hint.label)}</strong><p class="small mt8">公開情報・自分の手札・自分のデッキ構成から、最大3手の行動を比べた候補です。相手の非公開情報は使わず、最善手を保証するものではありません。</p></div></div>`,`<button class="btn" data-action="close-dialog">自分で選ぶ</button><button class="btn primary" data-action="battle-step" data-index="${hint.id}">この行動を選ぶ</button>`);}
 else if(action==='history-backup-export')exportHistoryBackup();
 else if(action==='history-backup-import'){historyImportPreview=null;const input=$('#history-backup-file');input.value='';input.click();}
 else if(action==='history-backup-confirm')confirmHistoryBackup(el.dataset.context);
 else if(action==='practice-scenarios'){view='practice';render();}
 else if(action==='practice-start'){if(!PRACTICE_SCENARIOS.some(x=>x.id===el.dataset.scenario))return;if(battle&&!gameFinished(battle.state)&&!battle.practiceScenario){showDialog('練習に切り替えますか？','<p>進行中の対戦を終了して、選んだ練習盤面を開きます。</p>',`<button class="btn" data-action="close-dialog">対戦を続ける</button><button class="btn primary" data-action="practice-confirm-start" data-scenario="${el.dataset.scenario}">練習を始める</button>`);pendingPracticeStart={id:el.dataset.scenario,battle};}else startPracticeScenario(el.dataset.scenario);}
 else if(action==='practice-confirm-start'){const pending=pendingPracticeStart;if(dialog.open&&view==='practice'&&pending?.battle===battle&&pending?.id===el.dataset.scenario)startPracticeScenario(pending.id);}
 else if(action==='practice-goal')showPracticeGoal();
 else if(action==='practice-reset'){if(battle?.practiceScenario)startPracticeScenario(battle.practiceScenario.id,battle.practiceScenario.deck||'fire',battle.practiceScenario.cpu||'normal');}
 else if(action==='beginner-start')requestBeginnerStart(el.dataset.lesson,el.dataset.deck||'fire',$('#beginner-cpu')?.value||'easy');
 else if(action==='beginner-confirm-start'){const p=pendingPracticeStart;if(dialog.open&&view==='beginner'&&p?.battle===battle&&p.id===el.dataset.lesson)startPracticeScenario(p.id,p.deck,p.cpu);}
 else if(action==='beginner-menu'){closeDialog();view='beginner';render();}
 else if(action==='beginner-hint'){const m=beginnerModel(battle);if(m&&!m.complete){beginnerHint=beginnerHintState(m,beginnerHint,true);render();}}
 else if(action==='beginner-next'){const m=beginnerModel(battle);if(!m?.complete||m.next!==el.dataset.lesson)return;if(m.next==='beginner-free'){view='beginner';render();document.getElementById('beginner-free')?.scrollIntoView({block:'start'});}else requestBeginnerStart(m.next);}
 else if(action==='duel-rewind'&&view==='manual'){
  const id=Number($('#duel-turn')?.value);
  if(!rewindPractice(battle,id))return;
  clearTimeout(battleTimer);aiPlayback?.dispose();aiPlayback=null;aiPlaybackBattle=null;battleUndo=[];selectedHand=null;
  manualUI=newBattleUI();closeDialog();render();scheduleAI();
 }
 else if(action==='undo-battle'){clearTimeout(battleTimer);if(battleUndo.length){aiPlayback?.reset();battle.state=battleUndo.pop();battle.handSamples=battle.handSamples?.filter(x=>x.at<battle.state.actions);delete battle.actionExplanation;battle.visual=null;selectedHand=null;manualUI={...newBattleUI(),zoom:manualUI.zoom,zoomOpen:manualUI.zoomOpen,zoomScroll:manualUI.zoomScroll,aiSpeed:manualUI.aiSpeed,fast:manualUI.fast,logOpen:manualUI.logOpen,logFilter:manualUI.logFilter,logLimit:manualUI.logLimit};closeDialog();render();scheduleAI();}}
 else if(action==='evolution-stack'){const c=battle.state.players[Number(el.dataset.player)].battle.find(x=>x.uid===el.dataset.uid);if(c)showDialog(c.godLinks?.length?'リンクしているゴッド':'重ねているカード',`<p class="small mb16">${c.godLinks?.length?'リンクして1体になっているゴッドを表示しています。':'下にあるカードを上から順に表示しています。'}</p>${[c,...evolutionLayers(c)].map((x,i)=>`<div class="deck-detail-row">${x.faceDown?'<span class="shield-card">？</span>':art(x.cardId,{artId:x.artId})}<div><strong>${esc(x.faceDown?'裏向きのカード':card(x).name)}</strong><p class="small">${c.godLinks?.length?'ゴッド '+(i+1):i?(isEvolution(c)?'進化元 ':'下のカード ')+i:'一番上のカード'}</p></div></div>`).join('')}`);}
 else if(action==='manual-faceup-shields'){const owner=Number(el.dataset.player),p=battle?.state.players[owner];if(p)showDialog('表向きのシールドカード',p.shields.flatMap((root,i)=>shieldCards(root).filter(x=>x.faceUp).map(x=>`<div class="deck-detail-row">${art(x.cardId,{artId:x.artId})}<div class="grow"><strong>${esc(card(x).name)}</strong><p class="small">シールド${i+1} · ${shieldCards(root).length}枚の束</p></div><button class="btn sm" data-action="card-detail" data-id="${esc(x.cardId)}">能力</button></div>`)).join('')||'<p>表向きのカードはありません。</p>');}
 else if(action==='manual-zone-card'){if(!battle||view!=='manual')return;const owner=Number(el.dataset.player),zone=el.dataset.zone,content=manualZoneCardView(battle.state,owner,zone,el.dataset.uid,{art});if(content)showDialog(content.title,content.html,content.actions);}
 else if(action==='manual-zone-choice'){if(!battle||view!=='manual')return;if(el.dataset.context&&el.dataset.context!==manualModel(battle.state,manualUI).context)return;const a=getLegalActions(battle.state).find(a=>a.id===Number(el.dataset.index));if(a&&a.player===0&&(!el.dataset.sourceUid||a.uid===el.dataset.sourceUid&&a.origin===el.dataset.sourceZone)){closeDialog();await humanAction(a.id);}}
 else if(action==='zone-detail'){if(battle?.spectator){showSpectatorZone(Number(el.dataset.player),el.dataset.zone);return;}const owner=Number(el.dataset.player),p=battle.state.players[owner],zone=el.dataset.zone,d=battle.state.decision;const inspectHand=d?.player===0&&['g13_Murder','g37DarkMasters'].includes(d.task?.op);const shownHand=zone==='hand'&&owner===1?(inspectHand?p.hand:visibleOpponentHand(battle.state,0)):[];if(!['mana','grave','extra','seals','abyss'].includes(zone)&&!shownHand.length)return;const labels={hand:'確認中の相手の手札',mana:'マナゾーン',grave:'墓地',extra:'超次元ゾーン',seals:'封印',abyss:'深淵ゾーン'};if(zone==='grave'&&!battle.state.decision){showDialog((owner?'相手':'自分')+'の墓地',graveZoneHTML(battle.state,owner,{art}));return;}if(zone==='mana'&&!p.mana.some(c=>boardChoice(battle.state,manualUI,owner,zone,c.uid))){const rows=p.mana,ready=rows.filter(x=>!x.tapped).reduce((n,x)=>n+manaValueAt(battle.state,owner,x),0),total=rows.reduce((n,x)=>n+manaValue(battleCard(x)),0);showDialog((owner?'相手':'自分')+'のマナゾーン',`<p class="mana-zone-summary">使用可能 <strong>${ready}</strong> / 合計 ${total}マナ · ${rows.length}枚</p><p class="small">未使用は縦向き、使用済みは横向きで表示します。</p>${manaSummonHTML(battle.state,owner,{art})}${rows.length?manaZoneHTML(rows,{art,owner,state:battle.state}):'<p>カードはありません。</p>'}`);return;}const rows=zone==='hand'?shownHand:p[zone]||[];showDialog(labels[zone],rows.map(c=>{const a=boardChoice(battle.state,manualUI,owner,zone,c.uid),hidden=zone==='seals'||c.faceDown&&owner===1;return `<div class="deck-detail-row">${hidden?'':art(c.cardId,{artId:c.artId})}<div class="grow"><strong>${esc(hidden?(zone==='seals'?'裏向きの封印':'裏向きのマナ'):c.faceDown?'裏向き：'+battleCard(c.cardId).name:card(c).name)}</strong><div class="small">${hidden?'中身は非公開です':card(c).civ}${zone==='mana'?' / '+(c.tapped?'使用済み':'使用可能'):''}</div></div>${a?`<button class="btn primary sm" data-action="manual-zone-choice" data-index="${a.id}">選ぶ</button>`:''}</div>`;}).join('')||'<p class="small">カードはありません。</p>');}
 else if(action==='leave-battle')askToLeaveBattle();
 else if(action==='end-battle'){const returnView=battle?.ranked?'duel':battle?.endurance?'endurance':battle?.offline?'offline':battle?.strongestCPU?'strongest':battle?.tournamentId?'tournament':battle?.challengeId?'challenge':'battle';clearTimeout(battleTimer);aiPlayback?.dispose();aiPlayback=null;aiPlaybackBattle=null;battle=null;closeDialog();view=returnView;render();}
 else if(action==='battle-rematch')rematchManualBattle();
 else if(action==='battle-again')retryManualBattle(battle?.decks[0]);
 else if(action==='manual-change-deck')showRetryDecks();
 else if(action==='manual-retry-deck')retryManualBattle(saved.decks.find(d=>d.id===id));
 else if(action==='manual-replay'){replayData={state:clone(battle.state),spectator:!!battle.spectator,title:battle.decks.map(deckTitle).join(' vs ')};replayIndex=0;view='replay';render();}
 }catch(e){if(view==='manual')insightCount?.('error','manual');toast(e.message||'操作を完了できませんでした');console.error(e);}
});
const searchInputIds=new Set(['offline-query','library-query','tournament-deck-search','home-deck-search','deck-card-search','starter25-search','manual-choice-search','ocr-card-search','card-search','opponent-search']);
const composingSearchInputs=new WeakSet(),appliedSearchValues=new WeakMap();
function applySearchInput(e){
 if(e.isConnected===false||composingSearchInputs.has(e)||appliedSearchValues.get(e)===e.value)return;
 const value=e.value,start=e.selectionStart,end=e.selectionEnd??start,direction=e.selectionDirection||'none';
 appliedSearchValues.set(e,value);
 if(e.id==='offline-query'||e.id==='library-query'){
  const state=e.id==='offline-query'?pageLibrary:libraryModal;
  if(!state)return;
  state.filters.query=value;
  state.optionsOpen=e.closest?.('.library-controls')?.querySelector('details')?.open||false;
  refreshLibrary(state);
 }else if(e.id==='home-deck-search')homeQuery=value;
 else if(e.id==='deck-card-search')deckQuery=value;
 else if(e.id==='starter25-search')starterQuery=value;
 else if(e.id==='manual-choice-search'){manualUI.filter=value;manualUI.choicePage=0;}
 else if(e.id==='card-search'){query=value;page=0;}
 else if(e.id==='opponent-search'){opponentQuery=value;const results=$('#saved-opponent-results');if(results){results.innerHTML=savedOpponentListHTML();playmat.mountDeckCards(dialog);return;}}
 else if(e.id==='tournament-deck-search'){tournamentDeckQuery=value;refreshTournamentPicker();return;}
 else if(e.id==='ocr-card-search'){const matches=value.trim()?cards.filter(c=>!c.deckSelectionError&&norm(c.name).includes(norm(value))).slice(0,20):[];$('#ocr-search-results').innerHTML=matches.length?matches.map(c=>`<button class="opponent full" data-action="ocr-pick-apply" data-index="${e.dataset.index}" data-id="${c.id}">${esc(c.name)}</button>`).join(''):'候補がありません。カード名を入力してください。';return;}
 if(e.id==='starter25-search')refreshStarter25();else if(!['offline-query','library-query'].includes(e.id))render();
 const replacement=$('#'+e.id);
 if(replacement){appliedSearchValues.set(replacement,value);replacement.focus({preventScroll:true});if(start!==null)replacement.setSelectionRange(start,end,direction);}
}
document.addEventListener('compositionstart',event=>{if(searchInputIds.has(event.target.id))composingSearchInputs.add(event.target);});
document.addEventListener('compositionend',event=>{const e=event.target;if(!searchInputIds.has(e.id))return;composingSearchInputs.delete(e);
 // Browsers send the final input before or after compositionend. Finish once,
 // after the committed text is available, without removing a live IME field.
 Promise.resolve().then(()=>applySearchInput(e));
});
document.addEventListener('input',event=>{const e=event.target;
 if(e.id==='avatar-query'){avatarFilter.q=e.value;avatarFilter.page=0;refreshAvatarChoices();return;}
 const key=e.dataset?.avatarRange;
 if(profileDraft?.creature&&['x','y','zoom'].includes(key)){
  profileDraft=cleanProfile({...profileDraft,[key]:Number(e.value)});
  $('#dialog .avatar-preview .avatar-crop')?.style.setProperty('--'+key,profileDraft[key]+'%');
  return;
 }
 if(e.id==='online-code'){onlineCode=e.value;updateOnlineQueue();return;}if(e.id==='online-number'){onlineNumberDraft={context:onlineNumberContext(),value:e.value};return;}if(e.dataset?.issueField){updateScreenshotIssueField(e);return;}if(searchInputIds.has(e.id)){if(!event.isComposing&&!composingSearchInputs.has(e))applySearchInput(e);return;}if(e.id==='deck-tags'&&edit){edit.tags=normalizeDeckTags(e.value);clearTimeout(draftTimer);draftTimer=setTimeout(flushEditorDraft,300);return;}if(e.id==='deck-name'&&edit){edit.name=e.value;const label=$('[data-draft-status]');if(label)label.textContent='下書きを保存中…';clearTimeout(draftTimer);draftTimer=setTimeout(flushEditorDraft,300);return;}});
document.addEventListener('keydown',event=>{
 if(event.target?.id==='online-code'&&event.key==='Enter'&&!event.isComposing&&view==='online'){
  event.preventDefault();
  const submit=event.target.closest('.online-join')?.querySelector('[data-action="online-join"]');
  if(!event.repeat&&!submit?.disabled&&event.target.value.trim())submit?.click();
  return;
 }
 if(event.key==='Enter'&&!event.isComposing&&['library-query','offline-query'].includes(event.target.id)){
  event.preventDefault();libraryAction('library-search');
 }
});
document.addEventListener('change',async event=>{const e=event.target;
 if(e.id==='avatar-civ'){avatarFilter.civ=e.value;avatarFilter.page=0;refreshAvatarChoices();return;}
 if(e.dataset?.duelPref){
  const key=e.dataset.duelPref,value=key==='think'?e.value:e.checked;
  if(!storeDuelPref(appLocalStorage(),key,value))toast('設定を保存できませんでした');
  else if(key==='sound'&&value)activateDuelAudio();
  return;
 }
 if(/^(offline|library)-(event|category|level|style|color|year|record|media|layout|sort)$/.test(e.id)){await libraryChange(e);return;}
 if(e.dataset?.deleteDeckId&&deckDeletion&&!deckDeletion.confirmed){
  const id=e.dataset.deleteDeckId;
  if(e.checked)deckDeletion.selected.add(id);
  else deckDeletion.selected.delete(id);
  const button=$('#review-deck-deletion');
  if(button){
   const count=deckDeletion.selected.size;
   button.disabled=!count;
   button.textContent=count?`${count}件の削除を確認`:'0件を選択中';
  }
  return;
 }


if(e.id==='lab-rank-deck'&&saved.decks.some(x=>x.id===e.value)){saved.selected=e.value;persist();rankMenu();return;}if(e.id==='lab-folder'){folderFilter=e.value;render();return;}if(e.id==='deck-tag-filter'){homeTag=e.value;render();return;}if(e.dataset?.issueField){updateScreenshotIssueField(e);return;}if(e.dataset?.preference){updateDisplaySetting(e);return;}if(e.dataset?.control==='manual-log-filter'){manualUI.logFilter=MANUAL_LOG_FILTERS.some(([id])=>id===e.value)?e.value:'all';manualUI.logLimit=20;refreshManualLog();document.querySelector('#dialog [data-control=manual-log-filter]')?.focus?.({preventScroll:true});return;}if(['match-count','match-first','all-opponents','practice-mode'].includes(e.id))matchOptionsOpen=!!$('.match-options')?.open;if(['tournament-mode','tournament-size','tournament-source','tournament-first'].includes(e.id)){updateTournamentSetup(e);return;}if(e.id==='tournament-own-deck'){if(tournamentDraft?.mode!=='human')return;tournamentDraft.expanded=$('.tournament-participants')?.open||false;tournamentDraft.scroll=$('.dialog-content')?.scrollTop||0;tournamentPickerSlot=0;selectTournamentSlot(e.value||null);$('#tournament-own-deck')?.focus({preventScroll:true});return;}if(e.id==='tournament-picker-source'){tournamentPickerSource=e.value;refreshTournamentPicker();return;}if(e.id==='home-deck-sort'){if(['selected','updated','name'].includes(e.value)){homeOrder=e.value;render();$('#home-deck-sort')?.focus({preventScroll:true});}return;}if(e.id==='deck-sort'){if(['cost','count',...CARD_SORT_OPTIONS.map(([value])=>value)].includes(e.value)){deckSort=e.value;render();$('#deck-sort')?.focus({preventScroll:true});}return;}if(e.id==='online-deck'){if(arena?.state.data?.waiting){e.value=onlineDeckId;return;}onlineDeckId=e.value;if(arena?.state.open)renderOnline();else{
  updateOnlineQueue();
  const panel=e.closest?.('.online-deck-setup');
  if(panel){panel.dataset.deckMatId=onlineDeckId;playmat.mountDeckCards(root);}
 }return;}if(e.id==='online-code'){onlineCode=e.value;return;}
   if(e.id==='catalogue-sort'){if(CARD_SORT_OPTIONS.some(([value])=>value===e.value)){catalogueSort=e.value;page=0;render();$('#catalogue-sort')?.focus({preventScroll:true});}return;}
  if(e.id==='cost-filter'){costFilter=e.value;page=0;render();}if(e.id==='type-filter'){typeFilter=e.value;page=0;render();}
 if(e.id==='match-count'){count=Number(e.value);render();$('#match-count')?.focus({preventScroll:true});}if(e.id==='match-first'){first=e.value;render();$('#match-first')?.focus({preventScroll:true});}if(e.id==='all-opponents'){allOpp=e.checked;render();}if(e.id==='practice-mode')practice=e.checked;
 if(e.id==='deck-restore-file'){await restoreDecks(e.files[0]);e.value='';return;}
 if(e.id==='history-backup-file'){await processHistoryBackupFile(e.files[0]);e.value='';return;}
 if(e.id==='support-file')await processSupportPhoto(e.files[0]);
 if(e.id==='photo-file'||e.id==='camera-file')await processPhoto(e.files[0]);
 if(e.matches('.ocr-card')){const r=photo.rows[Number(e.dataset.index)];r.id=e.value;r.confirmed=false;render();}
 if(e.matches('.ocr-confirm')){photo.rows[Number(e.dataset.index)].confirmed=e.checked;render();}
});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[role="button"]')){e.preventDefault();e.target.click();}});
dialog.addEventListener('close',()=>{if(logCardReturnActive){returnToManualLog();return;}if(!dialog.open){libraryModal=null;libraryRequest++;if(onlineDialog||onlineResignConfirmation){onlineDialog=null;onlineResignConfirmation=null;dialog.innerHTML='';}accountDialog=null;accountImportPreview=null;deckDeletion=null;aiPlayback?.start();}});
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
window.addEventListener('pagehide',()=>{saveReturnTrail();flushEditorDraft();});
window.addEventListener('beforeunload',e=>{flushEditorDraft();if(edit&&!draftOK||running?.saveFailed||onlineInProgress()||(battle&&!gameFinished(battle.state))){e.preventDefault();e.returnValue='';}});
async function boot(){try{
 const metrics=measurementGate(appLocalStorage());
 startManagement(metrics);
 const loadCards=async file=>{
  const response=await fetch(file+'?v='+APP_VERSION,{cache:'no-cache'});
  if(!response.ok)throw Error('カード情報を読み込めません');
  return response.json();
 };
 [metadata,nameMetadata]=await Promise.all([loadCards(location.origin==='https://duema-deck-lab.com'?'game-cards.json':'cards.json'),loadCards('catalogue.json')]);
 battleCards=metadata.cards;setAvatarCards(battleCards,cardArt);registry=createCatalogue(nameMetadata,battleCards,detailsMetadata);cards=registry.cards;if(cards.length!==nameMetadata.registeredNameCount)throw Error('カード名データの件数が一致しません');detailsLoader=createCardDetailsLoader({expectedCount:nameMetadata.cards.length,onLoad:data=>{registry.hydrate(data);detailsMetadata=data;cards.forEach(invalidateCardSearch);cardTypes=[];cardCosts=[];}});setCards(battleCards);environmentDecks=resolveEnvironmentDecks(registry);starterDecks=resolveStarter25Decks(registry);for(const d of [...saved.decks,...saved.friends]){try{d.cards=registry.resolveRows(d.cards);}catch{}}const params=new URLSearchParams(location.search);if(['home','decks','duel','records','battle','analysis','history','account','challenge','strongest','offline','endurance'].includes(params.get('view')))view=params.get('view');if(params.get('view')==='online'||params.get('room')||pendingFriendCode){view='online';onlineCode=params.get('room')||'';}restoreMatchOptions();const resumed=restoreUpdatedSession();restoreSimulation();initPlaytime();
 const returned=!resumed&&await restoreReturnTrail();
 if(!returned){
  if(view==='challenge'||battle?.challengeId)await loadChallengeDecks();
  render();
 }
 if(resumed){sessionStorage.removeItem(UPDATE_RESUME_KEY);if(battle&&view==='manual'&&!ensureAIPlayback().snapshot().paused)ensureAIPlayback().togglePause();toast(battle?'更新しました。対戦は一時停止した状態で再開できます':edit?'更新しました。編集中の内容を復元しました':'更新しました。保存済みのデッキはそのまま使えます');}if(updateResumeRecovery)showUpdateRecovery();initAppUpdates();if(view==='online')void initOnline();else void initAccount();
 if(/^#start=(manual|auto|legend|endurance|online)$/.test(location.hash)){
  const route=location.hash.slice(7);
  history.replaceState(history.state??null,'',location.pathname+location.search);
  if(resumed||returned||battle||edit||view!=='home'||dialog.open||updateResumeRecovery){toast('再開中のデータを優先しました');return;}
  if(route==='auto'||route==='manual')prepareMatch(route);
  else if(route==='endurance'){view='endurance';render();}
  else if(route==='online'){view='online';render();void initOnline();}
  else {
   await loadChallengeDecks();
   if(view==='home'&&!edit&&!battle&&!dialog.open){view='challenge';legendStages=true;render();}
  }
  return;
 }
 if(location.hash==='#quick-cpu'){
  history.replaceState(history.state??null,'',location.pathname+location.search);
  if(resumed||battle||edit||updateResumeRecovery||view==='online'){toast('再開中のデータを優先しました');return;}
  instantMatch();return;
 }
 if(location.hash.startsWith('#add=')){
  const params=new URLSearchParams(location.hash.slice(1).replaceAll('+','%2B'));
  const key=params.get('add');
  history.replaceState(history.state??null,'',location.pathname+location.search);
  if(resumed||battle||edit||updateResumeRecovery||view==='online'){toast('再開中のデータを優先しました');return}
  try{await detailsLoader.load()}catch{toast('カード情報を取得できません。再度お試しください');return}
  if(!battle&&!edit&&view==='home'&&!dialog.open)guideCandidate(registry.get(key),params.get('print'));
 }
 if(/^#(trial|versus)=/.test(location.hash)){
  const hash=location.hash;
  history.replaceState(history.state??null,'',location.pathname+location.search);
  if(resumed||returned||battle||edit||updateResumeRecovery||view!=='home'||dialog.open){toast('再開中のデータを優先しました');return;}
  try{
   const versus=hash.startsWith('#versus=');
   const deck=versus?guideRecipe('#try='+hash.slice(8),registry):
    (await import('./card-trial.js')).trialBuilder(registry)(decodeURIComponent(hash.slice(7)))?.deck;
   if(!deck)throw Error('unavailable');
   const picked=parseDeckText(JSON.stringify(deck));
   if(view!=='home'||battle||edit||dialog.open)return;
   if(versus){
    const mine=myDeck();
    instantMatch(mine&&!matchBlockReason(mine,[picked])?mine:BEGINNER_DECKS[0],picked);
   }else instantMatch(picked,BEGINNER_DECKS[1]);
  }catch{toast('この構成では対戦できません。カードと使用制限をご確認ください');}
  return;
 }
 if(location.hash.startsWith('#play=')){
  const hash=location.hash;
  history.replaceState(history.state??null,'',location.pathname+location.search);
  if(resumed||returned||battle||edit||updateResumeRecovery||view!=='home'||dialog.open){toast('再開中のデータを優先しました');return;}
  try{
   const deck=guideRecipe('#try='+hash.slice(6),registry);
   const picked=parseDeckText(JSON.stringify(deck));
   let rival=BEGINNER_DECKS.find(d=>d.cards.some(r=>!picked.cards.some(x=>x.id===r.id)))||BEGINNER_DECKS[1];
   // A current tournament list can be tried against another featured deck.
   try{
    const {opponents}=await import('./weekly-practice.js?v=0.722.104');
    if(opponents.some(x=>x.name===picked.name)){
     const row=opponents.find(x=>x.name!==picked.name);
     if(row)rival=parseDeckText(JSON.stringify(guideRecipe('#try='+encodeURIComponent(JSON.stringify(row)),registry)));
    }
   }catch{/* The starter remains available if weekly lists cannot load. */}
   if(view==='home'&&!battle)instantMatch(picked,rival);
  }catch{toast('デッキの内容を確認できません。紹介ページで構成をご確認ください')}
  return;
 }
 if(location.hash.startsWith('#cpu=')){
  const slug=location.hash.slice(5);
  history.replaceState(history.state??null,'',location.pathname+location.search);
  if(resumed||battle||edit||updateResumeRecovery||view==='online'){toast('再開中のデータを優先しました。終了後に相手を選んでください');return;}
  try{await weeklyCPU(slug,true)}catch{toast('環境デッキを読み込めません。対戦準備から選び直してください');}
 }
 if(location.hash.startsWith('#try=')){
  const hash=location.hash;
  history.replaceState(history.state??null,'',location.pathname+location.search);
  if(resumed||battle||edit||updateResumeRecovery||view==='online'){toast('再開中のデータを優先しました。終了後に構築例を開いてください');return;}
  try{
   const deck=guideRecipe(hash,registry);
   startEdit(parseDeckText(JSON.stringify(deck)),{tab:'deck'});
  }catch{toast('この構築例を読み込めませんでした。カードの対応状況や枚数を確認してください');}
 }
 if(/^#deckz?=/.test(location.hash)){try{const source=location.hash;
 if(resumed||battle||edit||updateResumeRecovery||view==='online'){toast('再開中のデータを優先しました。終了後に共有リンクを開いてください');return;}
 const data=await (await import('./deck-qr.js')).decodeDeck(source);
 if(location.hash!==source||battle||edit||view==='online')return;
 const incoming=parseDeckText(JSON.stringify(data));
 const existing=findMatchingDeck(saved.friends,incoming,registry,{shared:true}),d=existing||incoming;
 if(!existing){
  d.category='友達';d.description='共有リンクから読み込んだデッキです。';
  saved.friends.push(d);persist();
  if(!storageOK){saved.friends.pop();return;}
 }
 history.replaceState(history.state??null,'',location.pathname);view='battle';mode='manual';selectedOpp=d.id;selectedFormat=deckFormat(d);render();
 if(!matchBlockReason(d,[BEGINNER_DECKS[1]])){
  showDialog('共有されたデッキ',`<p>${esc(d.name)}（${sum(d)}枚）</p><p class="small">自分で試すか、相手のデッキとして対戦できます。編集用のコピーは保存するまでマイデッキに追加されません。</p>
   <div class="stack"><button type="button" class="btn primary" id="play-incoming">このデッキで遊ぶ</button><button type="button" class="btn" id="fight-incoming">このデッキに挑戦</button><button type="button" class="btn" id="copy-incoming">コピーして編集</button></div>`);
  document.getElementById('play-incoming').onclick=()=>{
   if(view!=='battle'||battle||edit||updateResumeRecovery)return;
   closeDialog();beginManualBattle(clone(d),clone(BEGINNER_DECKS[1]),{firstPlayer:0,trial:true});
  };
  const ready=()=>view==='battle'&&!battle&&!edit&&!updateResumeRecovery;
  document.getElementById('fight-incoming').onclick=()=>{
   if(!ready())return;
   const mine=myDeck();
   closeDialog();
   if(mine&&!matchBlockReason(mine,[d]))beginManualBattle(clone(mine),clone(d),{select:true});
   else prepareMatch('manual');
  };
  document.getElementById('copy-incoming').onclick=()=>{
   if(!ready())return;
   const copy=parseDeckText(JSON.stringify(sharedRecipe(d)));
   copy.name=('マイ・'+copy.name).slice(0,50);
   closeDialog();view='decks';render();startEdit(copy,{tab:'deck'});
  };
 }else toast(existing?'登録済みのデッキを相手に選びました':'共有されたデッキを相手一覧に追加しました');
 }catch{toast('共有リンクの形式が正しくないか、未対応のカードが含まれています');}}
 }catch(e){root.innerHTML=`<div class="boot"><h2>読み込みできませんでした</h2><p>${esc(e.message)}</p><button class="btn primary" onclick="location.reload()">再読み込み</button></div>`;}}
const manualBreakpoint=window.matchMedia?.('(max-width: 850px)');
manualBreakpoint?.addEventListener?.('change',()=>{if(view==='manual')render();});
window.matchMedia?.(PHONE_LANDSCAPE_QUERY)?.addEventListener?.('change',()=>{if(view==='manual')render();});
// Connection recovery has one owner. setActive refreshes the board once.
function syncMatchConnection(){
 arena?.visibility();
 onlineClient?.setActive(view==='online'&&!document.hidden&&navigator.onLine!==false&&!arena?.state.open);
}
window.addEventListener('online',syncMatchConnection);
window.addEventListener('offline',syncMatchConnection);
window.addEventListener('pageshow',event=>{if(event.persisted)syncMatchConnection();});
document.addEventListener('visibilitychange',()=>{syncMatchConnection();cancelTournamentAutoAdvance();if(document.hidden){flushEditorDraft();aiPlayback?.suspend();}else{if(view==='manual')scheduleAI();syncTournamentAutoAdvance();void appUpdates?.check();}});
boot();

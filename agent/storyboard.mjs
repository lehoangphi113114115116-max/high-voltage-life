import {chooseSceneRenderer, planSceneDetail} from './visual-director.mjs';
import {alignMotion} from './motion-plan.mjs';

function connectPictureToSpeech(scenes, fps, durationInFrames) {
  const overlap = Math.max(1, Math.round(.16 * fps));
  for (const [index, scene] of scenes.entries()) {
    const previous = scenes[index - 1];
    const shot = scene.visualDirection?.shot;
    let cut = scene.startFrame;
    let audioEdit = 'aligned';
    if (!previous) {
      cut = 0;
    } else if (shot?.transition === 'match-cut') {
      audioEdit = 'motion-continuity';
    } else if (scene.scriptBeat.phase === 'result' && previous.endFrame - overlap > previous.pictureStartFrame) {
      cut = previous.endFrame - overlap;
      audioEdit = 'l-cut';
    } else {
      const lead = Math.min(scene.startFrame + overlap, shot?.actionFrame ?? Infinity, scene.endFrame - 1);
      if (lead > cut) {
        cut = lead;
        audioEdit = 'j-cut';
      }
    }
    scene.pictureStartFrame = Math.max(cut, previous ? previous.pictureStartFrame + 1 : 0);
    scene.audioEdit = audioEdit;
    if (previous) previous.pictureEndFrame = scene.pictureStartFrame;
  }
  const last = scenes.at(-1);
  if (last) last.pictureEndFrame = durationInFrames ?? last.endFrame;
  return scenes;
}

// New episodes follow the approved beats. Legacy callers still segment their timed narration.
export const buildStoryboard = (words, fps = 30, visualDefaults = null, context = {}) => {
  const groups = [];
  if (context.beats) {
    let offset = 0;
    for (const beat of context.beats) {
      const expected = beat.narration.trim().split(/\s+/u);
      const group = words.slice(offset, offset + expected.length);
      if (group.map(word => word.text).join(' ') !== expected.join(' ')) {
        throw new Error('Timestamp lời thoại không khớp kịch bản đã duyệt.');
      }
      groups.push(group);
      offset += expected.length;
    }
    if (offset !== words.length) throw new Error('Timestamp chứa lời thoại ngoài kịch bản đã duyệt.');
  } else {
    let sentence = [];
    for (const word of words) {
      sentence.push(word);
      const elapsed = word.endMs - sentence[0].startMs;
      if (/[.!?]$/u.test(word.text) || (elapsed >= 3200 && /[,;:]$/u.test(word.text)) || elapsed >= 6200) {
        groups.push(sentence); sentence = [];
      }
    }
    if (sentence.length) groups.push(sentence);
  }
  const claimSpans = [];
  const claims = context.research?.claims ?? [];
  const claimWords = claims.map(claim => claim.narration.trim().replace(/(?<![.!?])$/u, '.').split(/\s+/u));
  const evidenceOffset = context.hook?.trim().split(/\s+/u).length ?? 0;
  if (claimWords.flat().join(' ') === words.slice(evidenceOffset).map(word => word.text).join(' ')) {
    let offset = evidenceOffset;
    for (const [index, tokens] of claimWords.entries()) {
      claimSpans.push({claim: claims[index], index, from: offset, to: offset + tokens.length});
      offset += tokens.length;
    }
  }
  let wordOffset = 0;
  let previousShot;
  const scenes = groups.map((group, index) => {
    const beat = context.beats?.[index];
    const text = group.map((word) => word.text).join(' ');
    const mode = /nguy hiểm|khác điện thế|nối đất/iu.test(text) ? 'danger'
      : /điện trở|sụt áp/iu.test(text) ? 'wire-detail'
      : /chênh lệch|dòng điện|cực thấp/iu.test(text) ? 'principle' : 'depth';
    const bird = context.category === 'electricity-in-life' && /chim.*dây điện|dây điện.*chim/iu.test(context.topic ?? '');
    const comparison = /chênh lệch|điện thế|sụt áp/iu.test(text);
    const breaker = /máy cắt|sf6/iu.test(context.topic ?? '') && /mở tiếp điểm|tiếp điểm tách|tách tiếp điểm/iu.test(text)
      && !/không (?:được |thể )?(?:mở tiếp điểm|để tiếp điểm tách|tách tiếp điểm)/iu.test(text);
    const relay = /\b87l\b|so lệch đường dây/iu.test(context.topic ?? '') && /rơ le|tín hiệu|so lệch/iu.test(text);
    const candidate = bird ? 'bird' : breaker ? 'breaker' : relay ? 'relay' : 'conductor';
    const legacySupport = claimSpans.find(span => span.from <= wordOffset && wordOffset + group.length <= span.to);
    wordOffset += group.length;
    const claimIndexes = beat?.claims ?? (legacySupport ? [legacySupport.index] : []);
    const supportedIndex = claimIndexes.find(claim => claims[claim]?.visual === candidate);
    const subject = context.research && supportedIndex == null ? 'abstract' : candidate;
    const action = subject === 'abstract' ? 'illustrate' : bird ? (mode === 'danger' ? 'compare-paths' : index === 0 ? 'land' : 'perch')
      : breaker ? 'open-contacts' : relay ? 'relay-signal' : 'trace-energy';
    const phase = comparison && !breaker && !relay ? 'diagram' : previousShot?.framing === 'wide' || breaker ? 'detail' : 'wide';
    const framing = beat?.framing ?? (bird && index === 0 ? 'wide'
      : phase === 'diagram' && previousShot?.framing === 'diagram' ? 'detail' : phase);
    const shotLayout = {subject, action, framing};
    const rendererPolicy = beat && beat.renderer !== '3D' ? {breakerContact3D: false} : visualDefaults?.sceneRenderers;
    const renderer = beat?.renderer === '2D' ? 'svg' : subject === 'abstract' ? 'parallax'
      : chooseSceneRenderer({shot: shotLayout, text: beat ? `${text} ${beat.visual}` : text, policy: rendererPolicy});
    if (context.requireThree && beat?.renderer === '3D' && renderer !== 'breaker-contact-3d') {
      throw new Error(`Cảnh 3D ${index + 1} cần composition Three.js theo kịch bản: ${beat.visual}`);
    }
    const detail = planSceneDetail({text: beat ? context.topic ?? '' : text, renderer, policy: visualDefaults?.sceneDetail});
    const sameView = previousShot?.framing === framing && (!detail ||
      (previousShot.subject === subject && previousShot.setting === detail.setting))
      && (!visualDefaults?.motion?.audioDriven || previousShot.renderer === renderer);
    const transition = !previousShot ? 'none' : sameView ? 'match-cut'
      : framing === 'diagram' && previousShot.framing !== framing ? 'directional-reveal' : 'cross-dissolve';
    const cue = group.find(word => /^(mở|tách)[,.;]?$/iu.test(word.text));
    const shot = {...shotLayout, transition,
      actionFrame: breaker && cue ? Math.round(cue.startMs * fps / 1000) : undefined,
      technicalCue: subject !== 'abstract' && framing === 'diagram' && comparison && !breaker && !relay ? 'potential' : null};
    previousShot = {...shotLayout, renderer, setting: detail?.setting};
    return {id: `sentence-${index}`, text, mode,
      ...(beat ? {scriptBeat: beat} : context.hook && index === 0 ? {purpose: 'Mở bằng câu hỏi chính của video.'} : {}),
      ...(beat?.motion ? {motionCues: alignMotion(beat.motion, group, fps)} : {}),
      startFrame: Math.round(group[0].startMs * fps / 1000),
      endFrame: Math.ceil(group.at(-1).endMs * fps / 1000),
      transition: index % 2 ? 'cross-dissolve' : 'directional-reveal',
      camera: mode === 'depth' ? 'parallax-dolly' : mode === 'wire-detail' ? 'macro-track' : 'diagram-push',
      ...(visualDefaults ? {visualDirection: {
        ...(visualDefaults.storytelling === 'visual-first-scientific-explainer' ? {shot: {...shot, renderer}} : {}),
        ...(context.research ? {technicalEvidence: {
          claimIndex: supportedIndex ?? claimIndexes[0] ?? null,
          sourceIds: [...new Set(claimIndexes.flatMap(claim => claims[claim]?.citations.map(cite => cite.sourceId) ?? []))],
          depiction: 'principle-illustration',
        }} : {}),
        style: visualDefaults.style,
        styleName: visualDefaults.styleName,
        illustrationSystem: visualDefaults.illustrationSystem,
        footageDirector: visualDefaults.footageDirector,
        primaryVisuals: visualDefaults.primaryVisuals,
        componentArchitecture: visualDefaults.componentArchitecture,
        actionDirection: visualDefaults.actionDirection,
        depthDirection: visualDefaults.depthDirection,
        ...(detail ? {detail} : {}),
        electricalAnimation: visualDefaults.electricalAnimation,
        palette: visualDefaults.palette.scene,
        brandScope: visualDefaults.palette.brandScope,
        lighting: visualDefaults.lighting,
        objectAnimationRequired: visualDefaults.motion.objectAnimationRequired,
        cameraPacing: visualDefaults.motion.cameraPacing,
        onScreenText: ['essential-keywords','question-stickers','essential-technical-labels'],
        representation: renderer === 'breaker-contact-3d' ? 'schematic-3D' : renderer === 'svg' ? 'animated-2D' : 'depth-illustration',
        formulaPolicy: mode === 'principle' || mode === 'wire-detail' ? 'only-if-needed-for-this-sentence' : 'omit',
        footage: {status: 'optional-only-if-topic-requires', policy: visualDefaults.footage.selection, assets: [], requireVerifiedRights: true, fallback: 'original-animation'},
        synchronizeTo: 'scene-narration-timestamps',
      }} : {}),
    };
  });
  return context.beats && visualDefaults?.motion?.audioDriven
    ? connectPictureToSpeech(scenes, fps, context.durationInFrames) : scenes;
};

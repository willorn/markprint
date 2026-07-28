<template>
  <div class="study-shell" :data-view="activeView">
    <section class="hero container-wide">
      <div class="hero-copy">
        <p class="eyebrow">俞自萍第六版 · 色觉练习台</p>
        <h1>把每一张图，练成考试时的确定答案。</h1>
        <p class="hero-lead">
          48 张检查图，五选一作答，选中后自动进入下一题。失败次数达到上限，本次考试立即结束。
        </p>
        <div class="hero-actions">
          <button class="primary-button" type="button" @click="activeView = 'practice'">
            {{ examEnded ? '查看结果' : hasStarted ? '继续考试' : '开始考试' }}
          </button>
          <button class="quiet-button" type="button" @click="activeView = 'mistakes'">
            查看错题本 <span>{{ mistakes.length }}</span>
          </button>
        </div>
      </div>
      <div class="hero-plate" aria-label="第六版色盲检查图预览">
        <img :src="imageUrl(1)" alt="俞自萍第六版第 1 题检查图预览" />
        <div class="hero-plate-note">
          <span>第六版</span>
          <strong>48</strong>
          <small>张检查图</small>
        </div>
      </div>
    </section>

    <main class="container-wide workspace">
      <section
        v-if="activeView === 'practice'"
        class="practice-view"
        aria-labelledby="practice-title"
      >
        <div class="section-heading">
          <div>
            <p class="eyebrow">考试模式</p>
            <h2 id="practice-title">五选一作答</h2>
          </div>
          <div class="heading-actions">
            <button class="outline-button" type="button" @click="restartPractice">重新开始</button>
            <button class="theme-button" type="button" @click="toggleTheme">
              {{ isDark ? '浅色模式' : '深色模式' }}
            </button>
          </div>
        </div>

        <div class="practice-grid">
          <article v-if="!examEnded" class="question-card">
            <div class="question-topline">
              <div>
                <span class="question-kicker">第 {{ currentPlate.id }} 题</span>
                <span class="question-total">/ {{ totalQuestions }}</span>
              </div>
              <span class="question-type">{{ questionType(currentPlate.id) }}</span>
            </div>

            <div class="progress-track" aria-label="答题进度">
              <span :style="{ width: `${progressPercent}%` }"></span>
            </div>

            <div class="plate-stage">
              <img
                :src="imageUrl(currentPlate.id)"
                :alt="`俞自萍第六版第 ${currentPlate.id} 题色盲检查图`"
              />
            </div>

            <div class="answer-area choice-area">
              <div class="choice-heading">
                <div>
                  <label>请选择你看到的答案</label>
                  <p>共 5 个选项 · 选中后自动进入下一题</p>
                </div>
                <span class="failure-badge">失败 {{ failureCount }} / {{ failureLimit }}</span>
              </div>
              <div class="choice-grid" role="group" aria-label="答案选项">
                <button
                  v-for="(option, optionIndex) in currentOptions"
                  :key="option"
                  class="choice-button"
                  :class="choiceButtonClass(option)"
                  type="button"
                  :disabled="isCurrentSubmitted"
                  @click="selectOption(option)"
                >
                  <span class="choice-key">{{ optionLetter(optionIndex) }}</span>
                  <span class="choice-label">{{ option }}</span>
                </button>
              </div>
              <p v-if="isCurrentSubmitted" class="answer-helper">
                本题已经记录，可从右侧快速跳题查看其他题目。
              </p>
            </div>
          </article>

          <article v-else class="exam-end-card">
            <div
              class="exam-end-mark"
              :class="examEndReason === 'failures' ? 'is-failed' : 'is-complete'"
            >
              {{ examEndReason === 'failures' ? 'END' : 'OK' }}
            </div>
            <p class="eyebrow">本次考试结束</p>
            <h3>
              {{ examEndReason === 'failures' ? '失败次数已达上限' : '48 张检查图已完成' }}
            </h3>
            <p class="exam-end-copy">
              已作答 {{ answeredCount }} 题，正确 {{ correctCount }} 题，失败
              {{ failureCount }} 次。错题已经保存到错题本。
            </p>
            <div class="exam-end-actions">
              <button class="primary-button" type="button" @click="restartPractice">
                重新考试
              </button>
              <button class="quiet-button" type="button" @click="activeView = 'mistakes'">
                查看错题本
              </button>
            </div>
          </article>

          <aside class="status-column" aria-label="考试进度">
            <div class="stat-panel">
              <div class="stat-panel-head">
                <span>本次考试</span>
                <span class="live-label">自动保存</span>
              </div>
              <div class="stat-main">
                <strong>{{ answeredCount }}</strong>
                <span>/ {{ totalQuestions }} 题已作答</span>
              </div>
              <div class="stats-list">
                <div>
                  <span>正确</span>
                  <strong>{{ correctCount }}</strong>
                </div>
                <div>
                  <span>失败</span>
                  <strong>{{ failureCount }}</strong>
                </div>
                <div>
                  <span>正确率</span>
                  <strong>{{ accuracy }}%</strong>
                </div>
              </div>
            </div>

            <div class="settings-panel">
              <div class="stat-panel-head">
                <span>考试设置</span>
                <span class="live-label">自动保存</span>
              </div>
              <label class="setting-label" for="failure-limit">失败上限 N</label>
              <input
                id="failure-limit"
                v-model.number="failureLimit"
                class="failure-limit-input"
                type="number"
                min="1"
                :max="totalQuestions"
                step="1"
                @change="handleFailureLimitChange"
              />
              <p>达到上限后，本次考试会立即结束。</p>
            </div>

            <div class="tip-panel">
              <span class="tip-index">练习提示</span>
              <p>先看整体轮廓，再确认数字细节。检查图不宜盯得太久。</p>
            </div>

            <div v-if="!examEnded" class="jump-panel">
              <div class="jump-head">
                <span>快速跳题</span>
                <small>{{ answeredCount }} / {{ totalQuestions }}</small>
              </div>
              <div class="question-index-grid">
                <button
                  v-for="plateId in examQueue"
                  :key="plateId"
                  type="button"
                  :class="questionButtonClass(plateId)"
                  :aria-label="`跳转到第 ${plateId} 题`"
                  @click="goToQuestion(plateId)"
                >
                  {{ plateId }}
                </button>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <section
        v-else-if="activeView === 'mistakes'"
        id="mistakes"
        class="mistakes-view"
        aria-labelledby="mistakes-title"
      >
        <div class="section-heading">
          <div>
            <p class="eyebrow">复习模式</p>
            <h2 id="mistakes-title">错题本</h2>
          </div>
          <div class="heading-actions">
            <span class="mistake-count">{{ mistakes.length }} 道待复习</span>
            <button
              v-if="mistakes.length"
              class="primary-button compact-button"
              type="button"
              @click="startMistakeTraining"
            >
              专项训练
            </button>
            <button class="theme-button" type="button" @click="toggleTheme">
              {{ isDark ? '浅色模式' : '深色模式' }}
            </button>
          </div>
        </div>

        <div v-if="mistakes.length" class="mistake-layout">
          <div class="mistake-list" aria-label="错题列表">
            <div
              v-for="plateId in mistakes"
              :key="plateId"
              class="mistake-item"
              :class="{ selected: reviewPlateId === plateId }"
            >
              <button
                class="mistake-item-main"
                type="button"
                :data-mistake-id="plateId"
                @click="reviewPlateId = plateId"
                @keydown="handleMistakeKeydown($event, plateId)"
              >
                <img :src="imageUrl(plateId)" :alt="`第 ${plateId} 题缩略图`" />
                <span>
                  <strong>第 {{ plateId }} 题</strong>
                  <small>
                    错误 {{ mistakeErrorCount(plateId) }} 次 · 标准答案
                    {{ plateById(plateId).answer }}
                  </small>
                </span>
                <span class="mistake-chevron">查看</span>
              </button>
              <button
                class="mistake-remove"
                type="button"
                :aria-label="`从错题本移除第 ${plateId} 题`"
                title="从错题本移除"
                @click="removeMistake(plateId)"
              >
                <span aria-hidden="true">×</span>
              </button>
            </div>
          </div>

          <article class="review-card">
            <div class="review-card-topline">
              <span>第 {{ reviewPlate.id }} 题</span>
              <span>来自俞自萍第六版</span>
            </div>
            <div class="review-plate-stage">
              <img :src="imageUrl(reviewPlate.id)" :alt="`第 ${reviewPlate.id} 题检查图复习`" />
            </div>
            <div class="review-answer">
              <span>错误 {{ mistakeErrorCount(reviewPlate.id) }} 次 · 标准答案</span>
              <strong>{{ reviewPlate.answer }}</strong>
            </div>
            <button
              class="primary-button review-button"
              type="button"
              @click="practiceMistake(reviewPlate.id)"
            >
              回到练习
            </button>
          </article>
        </div>

        <div v-else class="empty-state">
          <div class="empty-mark">OK</div>
          <h3>错题本还是空的</h3>
          <p>完成几道题后，答错的检查图会自动出现在这里。</p>
          <button class="primary-button" type="button" @click="activeView = 'practice'">
            去做题
          </button>
        </div>
      </section>

      <section v-else class="mistake-training-view" aria-labelledby="mistake-training-title">
        <div class="section-heading">
          <div>
            <p class="eyebrow">错题本专项训练</p>
            <h2 id="mistake-training-title">把错题再做一遍</h2>
          </div>
          <div class="heading-actions">
            <span class="mistake-count">
              {{ trainingIndex }} / {{ trainingQueue.length }} 已完成
            </span>
            <button class="theme-button" type="button" @click="toggleTheme">
              {{ isDark ? '浅色模式' : '深色模式' }}
            </button>
          </div>
        </div>

        <div v-if="trainingCurrentPlate" class="practice-grid">
          <article class="question-card">
            <div class="question-topline">
              <div>
                <span class="question-kicker">第 {{ trainingCurrentPlate.id }} 题</span>
                <span class="question-total">/ {{ trainingQueue.length }}</span>
              </div>
              <span class="question-type">
                累计错误 {{ mistakeErrorCount(trainingCurrentPlate.id) }} 次
              </span>
            </div>

            <div class="progress-track" aria-label="专项训练进度">
              <span :style="{ width: `${trainingProgressPercent}%` }"></span>
            </div>

            <div class="plate-stage">
              <img
                :src="imageUrl(trainingCurrentPlate.id)"
                :alt="`俞自萍第六版第 ${trainingCurrentPlate.id} 题错题训练图`"
              />
            </div>

            <div class="answer-area choice-area">
              <div class="choice-heading">
                <div>
                  <label>请选择你看到的答案</label>
                  <p>专项训练 · 共 5 个选项 · 选中后自动进入下一题</p>
                </div>
                <span class="failure-badge">本轮错误 {{ trainingRoundWrongCount }} 次</span>
              </div>
              <div class="choice-grid" role="group" aria-label="错题训练答案选项">
                <button
                  v-for="(option, optionIndex) in trainingCurrentOptions"
                  :key="option"
                  class="choice-button"
                  type="button"
                  @click="selectTrainingOption(option)"
                >
                  <span class="choice-key">{{ optionLetter(optionIndex) }}</span>
                  <span class="choice-label">{{ option }}</span>
                </button>
              </div>
            </div>
          </article>

          <aside class="status-column" aria-label="专项训练进度">
            <div class="stat-panel">
              <div class="stat-panel-head">
                <span>专项训练</span>
                <span class="live-label">自动保存</span>
              </div>
              <div class="stat-main">
                <strong>{{ trainingIndex }}</strong>
                <span>/ {{ trainingQueue.length }} 道错题</span>
              </div>
              <div class="stats-list">
                <div>
                  <span>本轮错误</span>
                  <strong>{{ trainingRoundWrongCount }}</strong>
                </div>
                <div>
                  <span>累计错误</span>
                  <strong>{{ totalMistakeErrors }}</strong>
                </div>
                <div>
                  <span>待复习</span>
                  <strong>{{ mistakes.length }}</strong>
                </div>
              </div>
            </div>

            <div class="tip-panel">
              <span class="tip-index">训练提示</span>
              <p>专项训练不会影响正式考试的失败上限，答错次数会单独记录。</p>
            </div>

            <div class="training-exit-panel">
              <button class="outline-button" type="button" @click="startMistakeTraining">
                重新开始训练
              </button>
              <button class="outline-button" type="button" @click="exitMistakeTraining">
                返回错题本
              </button>
            </div>
          </aside>
        </div>

        <article v-else-if="trainingFinished" class="exam-end-card training-finished-card">
          <div class="exam-end-mark is-complete">OK</div>
          <p class="eyebrow">专项训练完成</p>
          <h3>这一轮错题已经练完</h3>
          <p class="exam-end-copy">
            完成 {{ trainingQueue.length }} 道错题，本轮答错 {{ trainingRoundWrongCount }} 次。
            每道题的累计错误次数已保存。
          </p>
          <div class="exam-end-actions">
            <button class="primary-button" type="button" @click="startMistakeTraining">
              重新开始训练
            </button>
            <button class="quiet-button" type="button" @click="exitMistakeTraining">
              返回错题本
            </button>
          </div>
        </article>

        <div v-else class="empty-state">
          <div class="empty-mark">OK</div>
          <h3>还没有可训练的错题</h3>
          <p>先在正式考试中答错几道题，专项训练会自动准备好。</p>
          <button class="primary-button" type="button" @click="activeView = 'practice'">
            去做题
          </button>
        </div>
      </section>

      <section class="source-note">
        <div>
          <span class="source-label">题库来源</span>
          <p>图片与答案参考开源仓库中的“俞自萍第六版”目录，本站仅用于个人练习。</p>
        </div>
        <a :href="yuSixthSource" target="_blank" rel="noreferrer">查看原始仓库</a>
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { yuSixthPlates, yuSixthSource, type YuSixthPlate } from '@/data/yuSixth';

type ViewMode = 'practice' | 'mistakes' | 'mistake-practice';
type AnswerResult = { answer: string; correct: boolean };
type ExamEndReason = 'failures' | 'complete' | null;

function resolveView(value: unknown): ViewMode {
  if (value === 'mistakes' || value === 'mistake-practice') return value;
  return 'practice';
}

const STORAGE_KEY = 'yu-sixth-color-quiz-v2';
const LEGACY_STORAGE_KEY = 'yu-sixth-color-quiz';
const THEME_KEY = 'yu-sixth-theme';

const route = useRoute();
const router = useRouter();
const activeView = ref<ViewMode>(resolveView(route.query.view));
const allPlateIds = yuSixthPlates.map((plate) => plate.id);
const initialExamQueue = shuffleIds(allPlateIds);
const examQueue = ref<number[]>(initialExamQueue);
const currentIndex = ref(0);
const submittedAnswers = ref<Record<number, string>>({});
const results = ref<Record<number, AnswerResult>>({});
const mistakes = ref<number[]>([]);
const mistakeErrorCounts = ref<Record<number, number>>({});
const reviewPlateId = ref(1);
const isDark = ref(false);
const selectedOption = ref<string | null>(null);
const failureLimit = ref(2);
const examEnded = ref(false);
const examEndReason = ref<ExamEndReason>(null);
const questionSeeds = ref<Record<number, number>>({
  [initialExamQueue[0]]: createRandomSeed(),
});
const trainingQueue = ref<number[]>([]);
const trainingIndex = ref(0);
const trainingRoundWrongCount = ref(0);

const totalQuestions = yuSixthPlates.length;
const currentPlate = computed(() =>
  plateById(examQueue.value[currentIndex.value] ?? allPlateIds[0]),
);
const reviewPlate = computed(() => plateById(reviewPlateId.value));
const currentResult = computed(() => results.value[currentPlate.value.id]);
const isCurrentSubmitted = computed(() => Boolean(currentResult.value));
const isLastQuestion = computed(() => currentIndex.value === totalQuestions - 1);
const answeredCount = computed(() => Object.keys(results.value).length);
const correctCount = computed(
  () => Object.values(results.value).filter((result) => result.correct).length,
);
const failureCount = computed(
  () => Object.values(results.value).filter((result) => !result.correct).length,
);
const accuracy = computed(() =>
  answeredCount.value ? Math.round((correctCount.value / answeredCount.value) * 100) : 0,
);
const progressPercent = computed(() =>
  Math.round(((currentIndex.value + 1) / totalQuestions) * 100),
);
const hasStarted = computed(
  () => answeredCount.value > 0 || currentIndex.value > 0 || examEnded.value,
);
const currentOptions = computed(() =>
  choiceOptionsFor(currentPlate.value.id, questionSeeds.value[currentPlate.value.id] ?? 0),
);
const trainingCurrentId = computed(() => trainingQueue.value[trainingIndex.value] ?? null);
const trainingCurrentPlate = computed(() =>
  trainingCurrentId.value === null ? null : plateById(trainingCurrentId.value),
);
const trainingCurrentOptions = computed(() =>
  trainingCurrentPlate.value
    ? choiceOptionsFor(
        trainingCurrentPlate.value.id,
        questionSeeds.value[trainingCurrentPlate.value.id] ?? 0,
      )
    : [],
);
const trainingFinished = computed(
  () => trainingQueue.value.length > 0 && trainingIndex.value >= trainingQueue.value.length,
);
const trainingProgressPercent = computed(() =>
  trainingQueue.value.length
    ? Math.round((trainingIndex.value / trainingQueue.value.length) * 100)
    : 0,
);
const totalMistakeErrors = computed(() =>
  Object.values(mistakeErrorCounts.value).reduce((total, count) => total + count, 0),
);

function plateById(id: number): YuSixthPlate {
  return yuSixthPlates.find((plate) => plate.id === id) ?? yuSixthPlates[0];
}

function imageUrl(id: number): string {
  return `/plates/yu-sixth/${plateById(id).filename}`;
}

function questionType(id: number): string {
  if (id <= 17 || id >= 37) return '数字图';
  if (id <= 30) return '形状图';
  return '辨色图';
}

function optionLetter(index: number): string {
  return String.fromCharCode(65 + index);
}

function stableOptionScore(value: string, seed: number): number {
  let hash = seed;
  for (const character of value) hash = (hash * 31 + character.charCodeAt(0)) | 0;
  return Math.abs(hash);
}

function createRandomSeed(): number {
  return Math.floor(Math.random() * 2_147_483_647);
}

function setQuestionSeed(id: number): void {
  questionSeeds.value[id] = createRandomSeed();
}

function answerGroup(answer: string): string {
  if (/^\d+(?:\/\d+)?$/.test(answer)) return 'numeric';
  if (answer.startsWith('单色图-')) return 'color';
  if (/[△○□剪刀]/.test(answer)) return 'shape';
  return 'figure';
}

function choiceOptionsFor(id: number, seed: number): string[] {
  const plate = plateById(id);
  const group = answerGroup(plate.answer);
  const pool = Array.from(
    new Set(
      yuSixthPlates
        .filter((candidate) => answerGroup(candidate.answer) === group)
        .map((candidate) => candidate.answer),
    ),
  );
  const fallbackPool = Array.from(new Set(yuSixthPlates.map((candidate) => candidate.answer)));
  const distractors = [...pool, ...fallbackPool]
    .filter(
      (answer, index, answers) => answer !== plate.answer && answers.indexOf(answer) === index,
    )
    .sort((a, b) => stableOptionScore(a, id * 97 + seed) - stableOptionScore(b, id * 97 + seed))
    .slice(0, 4);

  return [plate.answer, ...distractors].sort(
    (a, b) => stableOptionScore(a, id * 131 + seed) - stableOptionScore(b, id * 131 + seed),
  );
}

function normalizeAnswer(value: string): string {
  return value.toLowerCase().replace(/[\s，。,.、]/g, '');
}

function isChoiceCorrect(input: string, standard: string): boolean {
  return normalizeAnswer(input) === normalizeAnswer(standard);
}

function choiceButtonClass(option: string): Record<string, boolean> {
  const selected = selectedOption.value === option;
  const correct = isCurrentSubmitted.value && isChoiceCorrect(option, currentPlate.value.answer);
  return {
    selected,
    correct,
    wrong: selected && isCurrentSubmitted.value && !correct,
  };
}

function mistakeErrorCount(id: number): number {
  return mistakeErrorCounts.value[id] ?? 0;
}

function shuffleIds(ids: number[], previousOrder: number[] = []): number[] {
  const shuffled = [...ids];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }

  const repeatedOrder =
    previousOrder.length === shuffled.length &&
    shuffled.every((id, index) => id === previousOrder[index]);
  if (repeatedOrder && shuffled.length > 1) {
    [shuffled[0], shuffled[1]] = [shuffled[1], shuffled[0]];
  }

  return shuffled;
}

function normalizeExamQueue(order?: number[]): number[] {
  if (
    order?.length === allPlateIds.length &&
    new Set(order).size === allPlateIds.length &&
    order.every((id) => allPlateIds.includes(id))
  ) {
    return [...order];
  }

  return shuffleIds(allPlateIds, examQueue.value);
}

function startMistakeTraining(): void {
  if (!mistakes.value.length) return;

  trainingQueue.value = shuffleIds(mistakes.value, trainingQueue.value);
  trainingIndex.value = 0;
  trainingRoundWrongCount.value = 0;
  trainingQueue.value.forEach((id) => setQuestionSeed(id));
  activeView.value = 'mistake-practice';
  persistState();
}

function selectTrainingOption(option: string): void {
  const plate = trainingCurrentPlate.value;
  if (!plate || trainingFinished.value) return;

  const correct = isChoiceCorrect(option, plate.answer);
  if (!correct) {
    mistakeErrorCounts.value = {
      ...mistakeErrorCounts.value,
      [plate.id]: mistakeErrorCount(plate.id) + 1,
    };
    trainingRoundWrongCount.value += 1;
  }

  trainingIndex.value += 1;
  const nextId = trainingQueue.value[trainingIndex.value];
  if (nextId) setQuestionSeed(nextId);
  persistState();
}

function exitMistakeTraining(): void {
  activeView.value = 'mistakes';
}

function selectOption(option: string): void {
  if (examEnded.value || isCurrentSubmitted.value) return;

  const plateId = currentPlate.value.id;
  const correct = isChoiceCorrect(option, currentPlate.value.answer);
  selectedOption.value = option;
  submittedAnswers.value[plateId] = option;
  results.value[plateId] = { answer: option, correct };

  if (!correct) {
    mistakeErrorCounts.value = {
      ...mistakeErrorCounts.value,
      [plateId]: mistakeErrorCount(plateId) + 1,
    };
  }

  if (!correct && !mistakes.value.includes(plateId)) {
    mistakes.value = [...mistakes.value, plateId].sort((a, b) => a - b);
  }

  if (!correct && failureCount.value >= failureLimit.value) {
    endExam('failures');
    return;
  }

  if (isLastQuestion.value) {
    endExam('complete');
    return;
  }

  currentIndex.value += 1;
  setQuestionSeed(currentPlate.value.id);
  selectedOption.value = null;
  persistState();
}

function endExam(reason: Exclude<ExamEndReason, null>): void {
  examEnded.value = true;
  examEndReason.value = reason;
  persistState();
}

function handleFailureLimitChange(): void {
  const nextLimit = Number(failureLimit.value);
  failureLimit.value = Number.isFinite(nextLimit)
    ? Math.min(totalQuestions, Math.max(1, Math.round(nextLimit)))
    : 2;

  if (!examEnded.value && failureCount.value >= failureLimit.value) endExam('failures');
  persistState();
}

function goToQuestion(id: number): void {
  if (examEnded.value) return;
  const nextIndex = examQueue.value.indexOf(id);
  if (nextIndex < 0) return;
  currentIndex.value = nextIndex;
  setQuestionSeed(id);
  selectedOption.value = submittedAnswers.value[id] ?? null;
}

function restartPractice(): void {
  examQueue.value = shuffleIds(allPlateIds, examQueue.value);
  currentIndex.value = 0;
  selectedOption.value = null;
  submittedAnswers.value = {};
  results.value = {};
  questionSeeds.value = {};
  examQueue.value.forEach((id) => setQuestionSeed(id));
  examEnded.value = false;
  examEndReason.value = null;
  activeView.value = 'practice';
  persistState();
}

function practiceMistake(id: number): void {
  if (examEnded.value) restartPractice();
  else activeView.value = 'practice';
  goToQuestion(id);
}

async function handleMistakeKeydown(event: KeyboardEvent, id: number): Promise<void> {
  const direction = event.key === 'ArrowUp' ? -1 : event.key === 'ArrowDown' ? 1 : 0;
  if (!direction) return;

  event.preventDefault();
  const currentIndex = mistakes.value.indexOf(id);
  if (currentIndex < 0) return;

  const nextIndex = Math.min(Math.max(currentIndex + direction, 0), mistakes.value.length - 1);
  const nextId = mistakes.value[nextIndex];
  if (nextId === undefined || nextId === id) return;

  reviewPlateId.value = nextId;
  await nextTick();
  document.querySelector<HTMLButtonElement>(`[data-mistake-id="${nextId}"]`)?.focus();
}

function removeMistake(id: number): void {
  mistakes.value = mistakes.value.filter((mistakeId) => mistakeId !== id);
  const nextCounts = { ...mistakeErrorCounts.value };
  delete nextCounts[id];
  mistakeErrorCounts.value = nextCounts;
  if (reviewPlateId.value === id) reviewPlateId.value = mistakes.value[0] ?? 1;
  persistState();
}

function questionButtonClass(id: number): Record<string, boolean> {
  return {
    current: currentPlate.value.id === id,
    answered: Boolean(results.value[id]),
    wrong: mistakes.value.includes(id),
  };
}

function persistState(): void {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      examQueue: examQueue.value,
      currentIndex: currentIndex.value,
      submittedAnswers: submittedAnswers.value,
      results: results.value,
      mistakes: mistakes.value,
      mistakeErrorCounts: mistakeErrorCounts.value,
      failureLimit: failureLimit.value,
      examEnded: examEnded.value,
      examEndReason: examEndReason.value,
      trainingQueue: trainingQueue.value,
      trainingIndex: trainingIndex.value,
      trainingRoundWrongCount: trainingRoundWrongCount.value,
    }),
  );
}

function restoreState(): void {
  const stored = localStorage.getItem(STORAGE_KEY);
  const legacyStored = stored ? null : localStorage.getItem(LEGACY_STORAGE_KEY);
  const source = stored ?? legacyStored;
  if (!source) return;

  try {
    const parsed = JSON.parse(source) as {
      examQueue?: number[];
      currentIndex?: number;
      submittedAnswers?: Record<number, string>;
      results?: Record<number, AnswerResult>;
      mistakes?: number[];
      mistakeErrorCounts?: Record<number, number>;
      failureLimit?: number;
      examEnded?: boolean;
      examEndReason?: ExamEndReason;
      trainingQueue?: number[];
      trainingIndex?: number;
      trainingRoundWrongCount?: number;
    };

    if (legacyStored) {
      mistakes.value = parsed.mistakes ?? [];
      mistakeErrorCounts.value = Object.fromEntries(mistakes.value.map((id) => [id, 1])) as Record<
        number,
        number
      >;
      examQueue.value = shuffleIds(allPlateIds, examQueue.value);
      questionSeeds.value = {};
      examQueue.value.forEach((id) => setQuestionSeed(id));
      reviewPlateId.value = mistakes.value[0] ?? 1;
      persistState();
      return;
    }

    examQueue.value = normalizeExamQueue(parsed.examQueue);
    currentIndex.value = Math.min(Math.max(parsed.currentIndex ?? 0, 0), totalQuestions - 1);
    submittedAnswers.value = parsed.submittedAnswers ?? {};
    results.value = parsed.results ?? {};
    mistakes.value = parsed.mistakes ?? [];
    const restoredCounts = parsed.mistakeErrorCounts ?? {};
    mistakeErrorCounts.value = Object.fromEntries(
      mistakes.value.map((id) => {
        const count = Number(restoredCounts[id]);
        return [id, Number.isFinite(count) && count > 0 ? Math.floor(count) : 1];
      }),
    ) as Record<number, number>;
    const restoredLimit = Number(parsed.failureLimit);
    failureLimit.value = Number.isFinite(restoredLimit)
      ? Math.min(totalQuestions, Math.max(1, Math.round(restoredLimit)))
      : 2;
    questionSeeds.value = {};
    setQuestionSeed(currentPlate.value.id);
    selectedOption.value = submittedAnswers.value[currentPlate.value.id] ?? null;
    examEnded.value = parsed.examEnded ?? false;
    examEndReason.value =
      parsed.examEndReason === 'failures' || parsed.examEndReason === 'complete'
        ? parsed.examEndReason
        : null;
    if (!examEnded.value && failureCount.value >= failureLimit.value) {
      examEnded.value = true;
      examEndReason.value = 'failures';
    } else if (!examEnded.value && answeredCount.value >= totalQuestions) {
      examEnded.value = true;
      examEndReason.value = 'complete';
    }
    reviewPlateId.value = mistakes.value[0] ?? 1;
    trainingQueue.value = (parsed.trainingQueue ?? []).filter((id) => mistakes.value.includes(id));
    trainingIndex.value = Math.min(
      Math.max(Number(parsed.trainingIndex) || 0, 0),
      trainingQueue.value.length,
    );
    trainingRoundWrongCount.value = Math.max(Number(parsed.trainingRoundWrongCount) || 0, 0);
    if (trainingQueue.value.length && trainingIndex.value < trainingQueue.value.length) {
      setQuestionSeed(trainingQueue.value[trainingIndex.value]);
    }
    persistState();
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(LEGACY_STORAGE_KEY);
  }
}

function toggleTheme(): void {
  isDark.value = !isDark.value;
  localStorage.setItem(THEME_KEY, isDark.value ? 'dark' : 'light');
  document.documentElement.dataset.theme = isDark.value ? 'dark' : 'light';
}

function restoreTheme(): void {
  const storedTheme = localStorage.getItem(THEME_KEY);
  isDark.value = storedTheme === 'dark';
  document.documentElement.dataset.theme = isDark.value ? 'dark' : 'light';
}

watch(activeView, (view) => {
  const query =
    view === 'mistakes'
      ? { view: 'mistakes' }
      : view === 'mistake-practice'
        ? { view: 'mistake-practice' }
        : {};
  router.replace({ query });
  if (view === 'mistakes' && mistakes.value.length) reviewPlateId.value = mistakes.value[0];
});

watch(
  () => route.query.view,
  (view) => {
    activeView.value = resolveView(view);
  },
);

onMounted(() => {
  restoreState();
  restoreTheme();
});
</script>

<style scoped>
.study-shell {
  min-height: calc(100dvh - var(--header-h));
  padding: 28px 0 56px;
}

.container-wide {
  width: min(1180px, calc(100% - 48px));
  margin: 0 auto;
}

.hero {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(300px, 0.8fr);
  gap: 72px;
  align-items: center;
  padding: 34px 0 56px;
}

.hero-copy {
  max-width: 650px;
}

.eyebrow,
.source-label,
.question-kicker,
.tip-index,
.stat-panel-head,
.jump-head,
.review-card-topline {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.eyebrow {
  margin: 0 0 16px;
  color: var(--accent);
}

.hero h1 {
  max-width: 640px;
  margin: 0;
  color: var(--ink);
  font-size: clamp(38px, 5vw, 64px);
  line-height: 1.02;
  letter-spacing: -0.045em;
}

.hero-lead {
  max-width: 540px;
  margin: 22px 0 0;
  color: var(--muted);
  font-size: 17px;
  line-height: 1.7;
}

.hero-actions,
.heading-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.hero-actions {
  margin-top: 28px;
}

button,
a {
  -webkit-tap-highlight-color: transparent;
}

button {
  font: inherit;
}

.primary-button,
.quiet-button,
.outline-button,
.theme-button {
  border: 0;
  border-radius: 8px;
  cursor: pointer;
  transition:
    transform 180ms ease,
    background 180ms ease,
    color 180ms ease,
    border-color 180ms ease;
}

.primary-button {
  padding: 12px 18px;
  background: var(--accent);
  color: #fffaf3;
  font-weight: 700;
  box-shadow: 0 10px 22px rgb(188 77 60 / 0.18);
}

.primary-button:hover:not(:disabled),
.quiet-button:hover,
.outline-button:hover,
.theme-button:hover {
  transform: translateY(-1px);
}

.primary-button:active,
.quiet-button:active,
.outline-button:active,
.theme-button:active {
  transform: scale(0.98);
}

.primary-button:disabled {
  cursor: not-allowed;
  opacity: 0.45;
}

.compact-button {
  padding: 9px 12px;
  font-size: 12px;
}

.quiet-button,
.outline-button,
.theme-button {
  padding: 11px 14px;
  background: transparent;
  color: var(--ink);
  font-weight: 700;
}

.quiet-button {
  color: var(--muted);
}

.quiet-button span {
  display: inline-grid;
  min-width: 22px;
  height: 22px;
  margin-left: 5px;
  padding: 0 5px;
  place-items: center;
  border-radius: 999px;
  background: var(--soft-accent);
  color: var(--accent);
  font-size: 12px;
}

.outline-button,
.theme-button {
  border: 1px solid var(--line);
}

.theme-button {
  color: var(--muted);
}

.hero-plate {
  position: relative;
  display: grid;
  place-items: center;
  min-height: 340px;
  padding: 18px;
  border: 1px solid var(--line);
  border-radius: 18px;
  background: var(--panel);
  box-shadow: 0 24px 70px rgb(47 47 44 / 0.08);
  transform: rotate(2.4deg);
}

.hero-plate::before {
  position: absolute;
  inset: 10px;
  border: 1px solid var(--line-soft);
  border-radius: 12px;
  content: '';
}

.hero-plate img {
  display: block;
  width: min(100%, 380px);
  aspect-ratio: 562 / 440;
  border-radius: 10px;
  object-fit: cover;
  box-shadow: 0 14px 30px rgb(47 47 44 / 0.12);
}

.hero-plate-note {
  position: absolute;
  right: 14px;
  bottom: 14px;
  display: grid;
  min-width: 96px;
  padding: 10px 12px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--paper);
  color: var(--ink);
  box-shadow: 0 10px 26px rgb(47 47 44 / 0.12);
  transform: rotate(-2.4deg);
}

.hero-plate-note span,
.hero-plate-note small {
  color: var(--muted);
  font-size: 10px;
}

.hero-plate-note strong {
  margin: 1px 0 -2px;
  font-size: 24px;
  line-height: 1;
}

.workspace {
  padding-top: 12px;
}

.section-heading {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 20px;
}

.section-heading .eyebrow {
  margin-bottom: 8px;
}

.section-heading h2 {
  margin: 0;
  color: var(--ink);
  font-size: 34px;
  line-height: 1.1;
  letter-spacing: -0.035em;
}

.practice-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 310px;
  gap: 18px;
  align-items: start;
}

.question-card,
.exam-end-card,
.stat-panel,
.settings-panel,
.tip-panel,
.jump-panel,
.review-card,
.mistake-list,
.empty-state {
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--panel);
  box-shadow: 0 16px 50px rgb(47 47 44 / 0.05);
}

.question-card {
  padding: clamp(20px, 4vw, 38px);
}

.exam-end-card {
  display: flex;
  min-height: 560px;
  padding: clamp(26px, 5vw, 58px);
  flex-direction: column;
  justify-content: center;
}

.question-topline,
.stat-panel-head,
.jump-head,
.review-card-topline {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.question-kicker {
  color: var(--accent);
}

.question-total {
  color: var(--muted);
  font-size: 13px;
}

.question-type,
.mistake-count {
  color: var(--muted);
  font-size: 12px;
}

.progress-track {
  height: 5px;
  margin: 16px 0 24px;
  overflow: hidden;
  border-radius: 999px;
  background: var(--line-soft);
}

.progress-track span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--accent);
  transition: width 240ms ease;
}

.plate-stage {
  display: grid;
  place-items: center;
  min-height: 420px;
  padding: 20px;
  border: 1px solid var(--line-soft);
  border-radius: 10px;
  background: var(--paper);
}

.plate-stage img {
  display: block;
  width: min(100%, 560px);
  aspect-ratio: 562 / 440;
  border-radius: 8px;
  object-fit: contain;
}

.answer-area {
  margin-top: 24px;
}

.choice-heading {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 16px;
}

.choice-heading p {
  margin: 4px 0 0;
  color: var(--muted);
  font-size: 12px;
}

.failure-badge {
  flex: 0 0 auto;
  padding: 6px 9px;
  border: 1px solid var(--line);
  border-radius: 999px;
  color: var(--muted);
  font-size: 11px;
  font-weight: 700;
}

.choice-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin-top: 16px;
}

.choice-button {
  display: grid;
  min-height: 58px;
  grid-template-columns: 30px minmax(0, 1fr);
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--paper);
  color: var(--ink);
  cursor: pointer;
  text-align: left;
  transition:
    border-color 180ms ease,
    background 180ms ease,
    color 180ms ease,
    transform 180ms ease;
}

.choice-button:hover:not(:disabled) {
  border-color: var(--accent);
  transform: translateY(-1px);
}

.choice-button:last-child {
  grid-column: 1 / -1;
}

.choice-button:disabled {
  cursor: default;
}

.choice-button.selected {
  border-color: var(--accent);
  background: var(--soft-accent);
}

.choice-button.correct {
  border-color: var(--success);
  background: var(--success-soft);
  color: var(--success);
}

.choice-button.wrong {
  border-color: var(--wrong);
  background: var(--wrong-soft);
  color: var(--wrong);
}

.choice-key {
  display: grid;
  width: 28px;
  height: 28px;
  place-items: center;
  border: 1px solid currentColor;
  border-radius: 50%;
  font-size: 11px;
  font-weight: 800;
}

.choice-label {
  min-width: 0;
  overflow-wrap: anywhere;
  font-size: 15px;
  font-weight: 700;
}

.exam-end-mark {
  display: grid;
  width: 58px;
  height: 58px;
  margin-bottom: 22px;
  place-items: center;
  border-radius: 50%;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.08em;
}

.exam-end-mark.is-failed {
  background: var(--wrong-soft);
  color: var(--wrong);
}

.exam-end-mark.is-complete {
  background: var(--success-soft);
  color: var(--success);
}

.exam-end-card .eyebrow {
  margin-bottom: 10px;
}

.exam-end-card h3 {
  max-width: 520px;
  margin: 0;
  color: var(--ink);
  font-size: clamp(30px, 4vw, 48px);
  line-height: 1.08;
  letter-spacing: -0.04em;
}

.exam-end-copy {
  max-width: 520px;
  margin: 16px 0 0;
  color: var(--muted);
  font-size: 15px;
  line-height: 1.7;
}

.exam-end-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 28px;
}

.answer-area label {
  display: block;
  margin-bottom: 8px;
  color: var(--ink);
  font-size: 13px;
  font-weight: 700;
}

.answer-helper {
  margin: 8px 0 0;
  color: var(--muted);
  font-size: 12px;
}

.settings-panel {
  padding: 20px;
}

.setting-label {
  display: block;
  margin-top: 18px;
  color: var(--ink);
  font-size: 12px;
  font-weight: 700;
}

.failure-limit-input {
  width: 100%;
  height: 42px;
  margin-top: 8px;
  padding: 0 10px;
  border: 1px solid var(--line);
  border-radius: 8px;
  outline: none;
  background: var(--paper);
  color: var(--ink);
  cursor: pointer;
}

.failure-limit-input:focus {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--soft-accent);
}

.settings-panel p {
  margin: 8px 0 0;
  color: var(--muted);
  font-size: 11px;
  line-height: 1.5;
}

.result-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 18px;
  padding: 14px 16px;
  border-radius: 8px;
}

.result-banner.is-correct {
  background: var(--success-soft);
  color: var(--success);
}

.result-banner.is-wrong {
  background: var(--wrong-soft);
  color: var(--wrong);
}

.result-banner strong,
.result-banner span {
  display: block;
}

.result-banner strong {
  font-size: 14px;
}

.result-banner span {
  margin-top: 3px;
  font-size: 12px;
}

.result-mark {
  margin-top: 0 !important;
  font-size: 11px !important;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.status-column {
  display: grid;
  gap: 12px;
}

.stat-panel,
.tip-panel,
.jump-panel {
  padding: 20px;
}

.stat-panel-head {
  color: var(--muted);
}

.live-label {
  color: var(--accent);
  font-size: 10px;
  letter-spacing: 0.08em;
}

.stat-main {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin: 22px 0 18px;
}

.stat-main strong {
  color: var(--ink);
  font-size: 46px;
  line-height: 0.9;
  letter-spacing: -0.05em;
}

.stat-main span {
  color: var(--muted);
  font-size: 12px;
}

.stats-list {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.stats-list div {
  padding-top: 12px;
  border-top: 1px solid var(--line-soft);
}

.stats-list span,
.stats-list strong {
  display: block;
}

.stats-list span {
  color: var(--muted);
  font-size: 11px;
}

.stats-list strong {
  margin-top: 3px;
  color: var(--ink);
  font-size: 18px;
}

.tip-panel {
  background: var(--soft-accent);
}

.tip-index {
  color: var(--accent);
}

.tip-panel p {
  margin: 12px 0 0;
  color: var(--ink);
  font-size: 14px;
  line-height: 1.65;
}

.jump-head {
  color: var(--ink);
}

.jump-head small {
  color: var(--muted);
  font-size: 11px;
  font-weight: 400;
  letter-spacing: 0;
  text-transform: none;
}

.question-index-grid {
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  gap: 6px;
  margin-top: 16px;
}

.question-index-grid button {
  display: grid;
  min-width: 0;
  aspect-ratio: 1;
  place-items: center;
  border: 1px solid var(--line);
  border-radius: 6px;
  background: transparent;
  color: var(--muted);
  cursor: pointer;
  font-size: 11px;
  transition:
    background 180ms ease,
    border-color 180ms ease,
    color 180ms ease;
}

.question-index-grid button:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.question-index-grid button.answered {
  border-color: var(--line);
  background: var(--line-soft);
  color: var(--ink);
}

.question-index-grid button.wrong {
  border-color: var(--wrong);
  background: var(--wrong-soft);
  color: var(--wrong);
}

.question-index-grid button.current {
  border-color: var(--accent);
  background: var(--accent);
  color: #fffaf3;
  font-weight: 700;
}

.mistake-layout {
  display: grid;
  grid-template-columns: minmax(280px, 0.85fr) minmax(0, 1.15fr);
  gap: 18px;
  align-items: start;
}

.mistake-list {
  display: grid;
  gap: 0;
  overflow: hidden;
}

.mistake-item {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 42px;
  align-items: stretch;
  width: 100%;
  border: 0;
  border-bottom: 1px solid var(--line-soft);
  background: transparent;
  color: var(--ink);
  transition: background 180ms ease;
}

.mistake-item:last-child {
  border-bottom: 0;
}

.mistake-item:hover,
.mistake-item.selected {
  background: var(--soft-accent);
}

.mistake-item-main {
  display: grid;
  min-width: 0;
  grid-template-columns: 62px minmax(0, 1fr) auto;
  align-items: center;
  gap: 12px;
  padding: 12px 8px 12px 14px;
  border: 0;
  background: transparent;
  color: var(--ink);
  cursor: pointer;
  text-align: left;
}

.mistake-item-main:focus-visible,
.mistake-remove:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: -2px;
}

.mistake-remove {
  display: grid;
  width: 32px;
  height: 32px;
  margin: auto 8px auto 0;
  place-items: center;
  border: 1px solid transparent;
  border-radius: 50%;
  background: transparent;
  color: var(--muted);
  cursor: pointer;
  font-size: 22px;
  line-height: 1;
  transition:
    background 180ms ease,
    border-color 180ms ease,
    color 180ms ease;
}

.mistake-remove:hover {
  border-color: var(--wrong);
  background: var(--wrong-soft);
  color: var(--wrong);
}

.mistake-item img {
  width: 62px;
  aspect-ratio: 1.25;
  border-radius: 6px;
  object-fit: cover;
}

.mistake-item strong,
.mistake-item small {
  display: block;
}

.mistake-item strong {
  font-size: 14px;
}

.mistake-item small {
  margin-top: 3px;
  color: var(--muted);
  font-size: 11px;
}

.mistake-chevron {
  color: var(--accent);
  font-size: 12px;
  font-weight: 700;
}

.review-card {
  padding: clamp(20px, 4vw, 34px);
}

.review-card-topline {
  color: var(--muted);
}

.review-plate-stage {
  display: grid;
  min-height: 380px;
  margin-top: 18px;
  padding: 18px;
  place-items: center;
  border: 1px solid var(--line-soft);
  border-radius: 10px;
  background: var(--paper);
}

.review-plate-stage img {
  display: block;
  width: min(100%, 520px);
  aspect-ratio: 562 / 440;
  object-fit: contain;
}

.review-answer {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  padding: 18px 0 16px;
}

.review-answer span {
  color: var(--muted);
  font-size: 12px;
}

.review-answer strong {
  color: var(--accent);
  font-size: 28px;
  letter-spacing: -0.03em;
}

.review-button {
  width: 100%;
}

.training-exit-panel {
  display: grid;
  gap: 8px;
  padding: 16px;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--panel);
  box-shadow: 0 16px 50px rgb(47 47 44 / 0.05);
}

.training-exit-panel .outline-button {
  width: 100%;
}

.training-finished-card {
  min-height: 440px;
}

.empty-state {
  display: grid;
  min-height: 360px;
  padding: 42px 24px;
  place-items: center;
  text-align: center;
}

.empty-mark {
  display: grid;
  width: 54px;
  height: 54px;
  place-items: center;
  border-radius: 50%;
  background: var(--success-soft);
  color: var(--success);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.08em;
}

.empty-state h3 {
  margin: 16px 0 0;
  color: var(--ink);
  font-size: 24px;
}

.empty-state p {
  max-width: 300px;
  margin: 8px 0 20px;
  color: var(--muted);
  font-size: 14px;
}

.source-note {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  margin-top: 56px;
  padding-top: 18px;
  border-top: 1px solid var(--line);
}

.source-label {
  color: var(--muted);
}

.source-note p {
  margin: 6px 0 0;
  color: var(--muted);
  font-size: 12px;
}

.source-note a {
  flex: 0 0 auto;
  color: var(--accent);
  font-size: 12px;
  font-weight: 700;
}

@media (max-width: 900px) {
  .hero {
    grid-template-columns: 1fr;
    gap: 30px;
    padding-top: 18px;
  }

  .hero-plate {
    max-width: 460px;
    justify-self: start;
  }

  .practice-grid,
  .mistake-layout {
    grid-template-columns: 1fr;
  }

  .status-column {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .jump-panel {
    grid-column: span 2;
  }
}

@media (max-width: 640px) {
  .container-wide {
    width: min(100% - 28px, 560px);
  }

  .study-shell {
    padding-top: 10px;
  }

  .hero {
    padding-bottom: 34px;
  }

  .hero h1 {
    font-size: 42px;
  }

  .hero-lead {
    font-size: 15px;
  }

  .hero-actions,
  .section-heading,
  .source-note {
    align-items: stretch;
    flex-direction: column;
  }

  .hero-actions .primary-button,
  .hero-actions .quiet-button {
    width: 100%;
    text-align: center;
  }

  .hero-plate {
    min-height: 260px;
  }

  .section-heading h2 {
    font-size: 30px;
  }

  .heading-actions {
    align-items: stretch;
  }

  .heading-actions > * {
    flex: 1;
    text-align: center;
  }

  .question-card {
    padding: 16px;
  }

  .exam-end-card {
    min-height: 420px;
    padding: 28px 20px;
  }

  .plate-stage,
  .review-plate-stage {
    min-height: 0;
    padding: 10px;
  }

  .choice-heading {
    align-items: flex-start;
    flex-direction: column;
  }

  .choice-grid {
    grid-template-columns: 1fr;
  }

  .exam-end-actions {
    align-items: stretch;
    flex-direction: column;
  }

  .exam-end-actions > * {
    width: 100%;
  }

  .status-column {
    display: grid;
    grid-template-columns: 1fr;
  }

  .jump-panel {
    grid-column: auto;
  }

  .question-index-grid {
    grid-template-columns: repeat(8, 1fr);
  }

  .source-note a {
    align-self: flex-start;
  }
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    scroll-behavior: auto !important;
    transition-duration: 0.01ms !important;
  }
}
</style>

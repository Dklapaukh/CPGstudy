/*
 * The "End now?" question shown in place of a round's End button once End has been pressed on a
 * round with answers (plan section 14 item 7, NV-M; see endCheck.js). Shared by the Guideline
 * quiz, Medicine test and "Pick the guideline" screens. No dependencies.
 */

/**
 * The question: `noun` names what is lost ("quiz", "test", "round"), `keepAction` is the
 * data-action of Keep going, and `endHtml` is the End button or link that ends it.
 */
export const endQuestionHtml = (noun, keepAction, endHtml) =>
  `<div class="end-question" role="group" aria-labelledby="end-question-text">
    <p class="end-question__text" id="end-question-text" role="status">End now? This ${noun}
      won't be saved.</p>
    <div class="end-question__buttons">
      <button class="quiz-end-button end-question__keep" type="button"
        data-action="${keepAction}">Keep going</button>${endHtml}</div></div>`;

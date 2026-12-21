// Complete the three screen changes, using the actual app controls.
module.exports = async function warmup(page) {
  await page.locator('#screenLesson[data-stage="0"] #screenAction').click();
  for (const stage of [1, 2, 3])
    await page
      .locator('#screenLesson[data-stage="' + stage + '"] #screenAction')
      .click();
};

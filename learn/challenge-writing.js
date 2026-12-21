// Check the evidence in short school messages. The teacher can judge the
// strength of a proposal or the quality of an oral explanation separately.
window.ChallengeWriting = (() => {
  const clean = value => String(value ?? "").toLowerCase().replace(/’/g, "'").trim().replace(/\s+/g, " ");
  const negation = /\b(?:not|never|avoid|reject|against|[a-z]+n't|dont|wont|shouldnt|wouldnt)\b/;
  // Case names are single words from the fictional source sheet.
  const names = (c, text) => (text.match(/[a-z]+/g) || [])
    .filter(word => c.rows.some(row => word === clean(row[0])));
  const allVotes = text => [...text.matchAll(/([+\-−]?\d+(?:[.,/]\d+)?)\s+(?:student )?votes?\b/g)];
  const counted = (c, text) => {
    const counts = allVotes(text);
    return counts.length > 0 && counts.every(m => m[1] === String(c.total));
  };

  function proposal(c, text) {
    if (negation.test(text)) return false;
    if (c.winners.length > 1) {
      const mentioned = new Set(names(c, text));
      const tied = /\b(?:tie|tied|draw|equal|level|same number|same total|joint winners)\b/;
      const fair = /\b(?:run[ -]?off|re[ -]?vote|vote again|another vote|second vote|tie[ -]?break(?:er)?|draw lots|toss (?:a )?coin|flip a coin|coin toss|share|split|alternate|rotate|take turns|(?:run|running|do|doing|offer|offering|choose|try|hold|have|pick|recommend) both)\b/;
      return mentioned.size === c.winners.length && c.winners.every(w => mentioned.has(clean(w))) &&
        counted(c, text) && tied.test(text) && fair.test(text);
    }
    // Use the same subject and number checks as the PowerPoint lesson.
    const sentence = text
      .replace(/\b(?:my|our) (?:choice|recommendation|pick|suggestion) (?:would be|is)\b/g, "recommend")
      .replace(/\b(?:chose|recommendation|recommendations|favour|prefer|select)\b/g, "recommend")
      .replace(/\b(?:is|was) (?:my|our|the) (?:best |top )?choice\b/g, "I recommend")
      .replace(/\bvotes? *\((\d+)\)/g, "$1 votes")
      .replace(/\b(?:but|and|however),? (?:i|we) (?:would )?(?=recommend|suggest|pick|choose|propose)/g, ". ");
    return PptTasks.claim(sentence, { winner: c.winners[0], votes: c.total, labels: c.rows.map(row => row[0]) });
  }

  function result(c, text) {
    // Read the announced result first, then the corrected one. If a house
    // kept the lead, a student can refer back to it with "it" or "they".
    const before = clean(c.oldWinner), after = clean(c.winners[0]);
    const houses = names(c, text);
    if (houses[0] !== before || houses.at(-1) !== after ||
      houses.some(h => h !== before && h !== after)) return false;
    const scores = text.match(/[+\-−]?\d+(?:[.,/]\d+)?/g) || [];
    if (scores[0] !== String(c.oldTotal) || scores[1] !== String(c.total)) return false;
    if (before !== after) {
      const boundary = text.search(new RegExp("\\b" + after + "\\b"));
      const firstScore = text.indexOf(scores[0]);
      if (boundary < firstScore || /\b(?:now|currently|actually)\b/.test(text.slice(0, firstScore))) return false;
    }
    const same = /\b(?:unchanged|same (?:house|winner|leader)|is the same|(?:stays?|stayed|remains?|remained) (?:the )?(?:same|first|in first)|kept the lead|no change|(?:not|didn't|didnt|hasn't|hasnt) (?:change|changed)|still (?:won|wins?|leads?|led|first|came first|on top|(?:is )?(?:the )?winner))\b/;
    const changed = /\b(?:(?:winner|leader|winning house|result|outcome) (?:has )?change[ds]|new (?:house|winner|leader)|different (?:house|winner|leader)|overtook|replaced|instead|took (?:the )?lead)\b/;
    if (before === after) {
      const rest = text.replace(same, "");
      return rest !== text && !changed.test(rest) && !negation.test(rest);
    }
    return !same.test(text) && !negation.test(text) && (changed.test(text) ||
      (/\b(?:now|corrected|actually|after)\b/.test(text) && /\b(?:wins?|won|winner|leads?|first)\b/.test(text)));
  }

  function statement(c, text) {
    return c.id === 19 ? result(c, clean(text)) : proposal(c, clean(text));
  }

  function description(c, notes) {
    const text = clean(notes);
    const comparison = /\b(?:most|highest|more|top|led|leads?|leader|first|ahead|winner|won|wins?|largest|longest|tallest)\b/;
    return !negation.test(text) && text.split(/[!?]|\.(?!\d)/).some(line => {
      const listed = names(c, line);
      return listed[0] === clean(c.winners[0]) && counted(c, line) && comparison.test(line) &&
        !/\b(?:least|last|lowest|fewest|fewer)\b/.test(line);
    });
  }

  function mail(c, message) {
    const subject = clean(message?.subject), body = clean(message?.body);
    return /\bwell[ -]?being\b/.test(subject) && /\b(?:day|activities|activity|results|pitch|proposal|recommendation|slides?|presentation)\b/.test(subject) &&
      /^(?:hi|hello|dear|greetings|g'day|good (?:morning|afternoon|evening))\b/.test(body) &&
      (body.match(/[a-z]+/g) || []).length >= 6 && !negation.test(body) &&
      /\b(?:slides?|slide ?show|presentation|power ?point|deck|pptx)\b/.test(body) &&
      /\b(?:review|check|view|read|open|look|see|consider|feedback|propos\w*|recommend\w*|suggest\w*|well[ -]?being|results|vote[sd]?|decision)\b/.test(body);
  }
  return { statement, description, mail };
})();

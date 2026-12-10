class QuizEngine {
  constructor(regions) {
    this.regions = regions;
    this.reset();
  }

  reset() {
    this.queue = this.regions.map((_, index) => index);
    for (let index = this.queue.length - 1; index > 0; index--) {
      const other = Math.floor(Math.random() * (index + 1));
      [this.queue[index], this.queue[other]] = [this.queue[other], this.queue[index]];
    }
    this.index = 0;
    this.score = 0;
    this.tries = 0;
    this.solved = new Set();
  }

  get total() { return this.queue.length; }
  get maxScore() { return this.total * 3; }
  get complete() { return this.index >= this.total; }
  get current() { return this.queue[this.index]; }

  guess(index) {
    if (this.complete || !this.regions[index]) return null;

    this.tries++;
    const answer = this.current;
    const correct = index === answer;
    const exhausted = !correct && this.tries === 3;
    const points = correct ? 4 - this.tries : 0;
    if (correct) this.solved.add(answer);
    if (correct || exhausted) {
      this.score += points;
      this.tries = 0;
      this.index++;
    }
    return { correct, exhausted, answer, points };
  }
}

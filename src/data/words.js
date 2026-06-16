export const COMMON_WORDS = [
  'the', 'and', 'you', 'that', 'was', 'for', 'are', 'with', 'his', 'they',
  'this', 'have', 'from', 'one', 'had', 'but', 'what', 'all', 'were', 'when',
  'your', 'said', 'there', 'each', 'which', 'she', 'how', 'their', 'will', 'other',
  'about', 'out', 'many', 'then', 'them', 'these', 'some', 'her', 'would', 'make',
  'like', 'into', 'time', 'has', 'two', 'more', 'write', 'go', 'see', 'number',
  'way', 'could', 'people', 'my', 'than', 'first', 'water', 'been', 'call', 'who',
  'oil', 'sit', 'now', 'find', 'long', 'down', 'day', 'did', 'get', 'come',
  'made', 'may', 'part', 'over', 'new', 'sound', 'take', 'only', 'little', 'work',
  'know', 'place', 'year', 'live', 'me', 'back', 'give', 'most', 'very', 'after',
  'thing', 'name', 'good', 'sentence', 'man', 'think', 'say', 'great', 'where', 'help',
];

export const THEMATIC_WORDS = {
  animals: ['cat', 'dog', 'bird', 'fish', 'horse', 'rabbit', 'bear', 'lion', 'wolf', 'deer'],
  colors:  ['red', 'blue', 'green', 'yellow', 'orange', 'purple', 'pink', 'brown', 'white', 'black'],
  numbers: ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'],
  nature:  ['sun', 'moon', 'star', 'tree', 'flower', 'river', 'ocean', 'cloud', 'rain', 'wind'],
  family:  ['mom', 'dad', 'sister', 'brother', 'baby', 'family', 'friend', 'child', 'girl', 'boy'],
  food:    ['bread', 'milk', 'apple', 'cake', 'egg', 'soup', 'rice', 'fruit', 'water', 'tea'],
};

export const ALL_WORDS = [
  ...COMMON_WORDS,
  ...Object.values(THEMATIC_WORDS).flat(),
];

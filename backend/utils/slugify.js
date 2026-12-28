function slugify(title) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function randomSuffix(length = 5) {
  return Math.random().toString(36).slice(2, 2 + length);
}

module.exports = { slugify, randomSuffix };